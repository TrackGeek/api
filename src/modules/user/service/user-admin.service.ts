import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/generated/client";
import { UserRole } from "@prisma/generated/enums";
import { ERROR_CODES } from "@/shared/constants/error-codes";
import { AppException } from "@/shared/exceptions/app.exceptions";
import { DatabaseService } from "@/shared/infra/database/database.service";
import { AdminUserSort, ListUsersAdminDto } from "../dto/list-users-admin.dto";
import { ADMIN_STATS_RANGES, AdminStatsRange } from "../dto/user-stats-admin.dto";

const DAY_MS = 24 * 60 * 60 * 1000;
const LOGIN_COUNT_WINDOW_DAYS = 30;
const TOP_USERS_LIMIT = 10;
const LOGIN_HISTORY_LIMIT = 50;

const USER_SORT_ORDER: Record<AdminUserSort, Prisma.UserOrderByWithRelationInput> = {
  lastActive: { lastActiveAt: "desc" },
  createdAt: { createdAt: "desc" },
  logins: { loginEvents: { _count: "desc" } },
};

const userSummarySelect = (loginsSince: Date) =>
  ({
    id: true,
    name: true,
    email: true,
    username: true,
    image: true,
    role: true,
    tier: true,
    lastActiveAt: true,
    createdAt: true,
    profile: { select: { avatarUrl: true } },
    _count: { select: { loginEvents: { where: { createdAt: { gte: loginsSince } } } } },
  }) satisfies Prisma.UserSelect;

type UserSummaryRow = Prisma.UserGetPayload<{ select: ReturnType<typeof userSummarySelect> }>;

type LoginTotalsRow = {
  logins: number;
  uniqueUsers: number;
  previousLogins: number;
  previousUniqueUsers: number;
};

type LoginsPerDayRow = { date: string; logins: number; uniqueUsers: number };

type LoginsByHourRow = { hour: number; logins: number };

function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function utcTimestamp(date: Date) {
  return Prisma.sql`(${date}::timestamptz AT TIME ZONE 'UTC')`;
}

@Injectable()
export class UserAdminService {
  constructor(private readonly databaseService: DatabaseService) {}

  async listUsers({ q, role, tier, sort = "lastActive", page, itemsPerPage }: ListUsersAdminDto) {
    const search = q?.trim();
    const loginsSince = new Date(Date.now() - LOGIN_COUNT_WINDOW_DAYS * DAY_MS);

    const result = await this.databaseService.offsetPagination<Prisma.UserFindManyArgs, UserSummaryRow>({
      model: "user",
      page,
      itemsPerPage,
      where: {
        ...(role && { role }),
        ...(tier && { tier }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
            { username: { contains: search, mode: "insensitive" } },
          ],
        }),
      },
      orderBy: [USER_SORT_ORDER[sort], { id: "desc" }],
      select: userSummarySelect(loginsSince),
    });

    return { ...result, items: result.items.map((user) => this.serializeUserSummary(user)) };
  }

  async getUser(userId: string) {
    const now = new Date();

    const user = await this.databaseService.user.findUnique({
      where: { id: userId },
      select: {
        ...userSummarySelect(new Date(now.getTime() - LOGIN_COUNT_WINDOW_DAYS * DAY_MS)),
        emailVerified: true,
        twoFactorEnabled: true,
        tierStartedAt: true,
        accounts: { select: { id: true, providerId: true, createdAt: true }, orderBy: { createdAt: "asc" } },
        sessions: {
          where: { expiresAt: { gt: now } },
          select: { id: true, ipAddress: true, userAgent: true, createdAt: true, expiresAt: true },
          orderBy: { createdAt: "desc" },
        },
        loginEvents: {
          select: { id: true, method: true, ipAddress: true, userAgent: true, createdAt: true },
          orderBy: { createdAt: "desc" },
          take: LOGIN_HISTORY_LIMIT,
        },
      },
    });

    if (!user) {
      throw new AppException(ERROR_CODES.USER_NOT_FOUND);
    }

    const totalLogins = await this.databaseService.loginEvent.count({ where: { userId } });

    const { accounts, sessions, loginEvents, emailVerified, twoFactorEnabled, tierStartedAt } = user;

    return {
      ...this.serializeUserSummary(user),
      emailVerified,
      twoFactorEnabled,
      tierStartedAt,
      totalLogins,
      accounts,
      sessions,
      loginEvents,
    };
  }

  async updateUserRole(adminId: string, userId: string, role: UserRole) {
    if (adminId === userId) {
      throw new AppException(ERROR_CODES.USER_CANNOT_CHANGE_OWN_ROLE);
    }

    const user = await this.databaseService.user.update({
      where: { id: userId },
      data: { role },
      select: { id: true, role: true },
    });

    return user;
  }

  async revokeUserSessions(userId: string) {
    const { count } = await this.databaseService.session.deleteMany({ where: { userId } });

    return { revoked: count };
  }

  async getStats(range: AdminStatsRange = "30d") {
    const days = ADMIN_STATS_RANGES[range];
    const now = new Date();
    const since = startOfUtcDay(new Date(now.getTime() - (days - 1) * DAY_MS));
    const previousSince = new Date(since.getTime() - days * DAY_MS);

    const [[totals], newUsers, previousNewUsers, activeUsers, loginsPerDay, byHour, byMethod, topGroups] =
      await Promise.all([
        this.databaseService.$queryRaw<[LoginTotalsRow]>(Prisma.sql`
          SELECT
            COUNT(*) FILTER (WHERE "createdAt" >= ${utcTimestamp(since)})::int AS "logins",
            COUNT(DISTINCT "userId") FILTER (WHERE "createdAt" >= ${utcTimestamp(since)})::int AS "uniqueUsers",
            COUNT(*) FILTER (WHERE "createdAt" < ${utcTimestamp(since)})::int AS "previousLogins",
            COUNT(DISTINCT "userId") FILTER (WHERE "createdAt" < ${utcTimestamp(since)})::int AS "previousUniqueUsers"
          FROM "LoginEvent"
          WHERE "createdAt" >= ${utcTimestamp(previousSince)}
        `),
        this.databaseService.user.count({ where: { createdAt: { gte: since } } }),
        this.databaseService.user.count({ where: { createdAt: { gte: previousSince, lt: since } } }),
        this.databaseService.user.count({ where: { lastActiveAt: { gte: since } } }),
        this.databaseService.$queryRaw<LoginsPerDayRow[]>(Prisma.sql`
          SELECT
            to_char(d.day, 'YYYY-MM-DD') AS "date",
            COUNT(e."id")::int AS "logins",
            COUNT(DISTINCT e."userId")::int AS "uniqueUsers"
          FROM generate_series(${utcTimestamp(since)}, (now() AT TIME ZONE 'UTC'), interval '1 day') AS d(day)
          LEFT JOIN "LoginEvent" e ON e."createdAt" >= d.day AND e."createdAt" < d.day + interval '1 day'
          GROUP BY d.day
          ORDER BY d.day
        `),
        this.databaseService.$queryRaw<LoginsByHourRow[]>(Prisma.sql`
          SELECT h.hour::int AS "hour", COUNT(e."id")::int AS "logins"
          FROM generate_series(0, 23) AS h(hour)
          LEFT JOIN "LoginEvent" e
            ON EXTRACT(HOUR FROM e."createdAt") = h.hour AND e."createdAt" >= ${utcTimestamp(since)}
          GROUP BY h.hour
          ORDER BY h.hour
        `),
        this.databaseService.loginEvent.groupBy({
          by: ["method"],
          where: { createdAt: { gte: since } },
          _count: { _all: true },
        }),
        this.databaseService.loginEvent.groupBy({
          by: ["userId"],
          where: { createdAt: { gte: since } },
          _count: { userId: true },
          _max: { createdAt: true },
          orderBy: { _count: { userId: "desc" } },
          take: TOP_USERS_LIMIT,
        }),
      ]);

    const topUserRows = await this.databaseService.user.findMany({
      where: { id: { in: topGroups.map((group) => group.userId) } },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        role: true,
        lastActiveAt: true,
        profile: { select: { avatarUrl: true } },
      },
    });

    const usersById = new Map(topUserRows.map((user) => [user.id, user]));

    const topUsers = topGroups.flatMap((group) => {
      const user = usersById.get(group.userId);

      if (!user) return [];

      const { profile, image, ...rest } = user;

      return [
        {
          ...rest,
          avatarUrl: profile?.avatarUrl ?? image,
          logins: group._count.userId,
          lastLoginAt: group._max.createdAt,
        },
      ];
    });

    return {
      range,
      since,
      totals: {
        logins: { value: totals.logins, previous: totals.previousLogins },
        uniqueUsers: { value: totals.uniqueUsers, previous: totals.previousUniqueUsers },
        newUsers: { value: newUsers, previous: previousNewUsers },
        activeUsers: { value: activeUsers, previous: null },
      },
      loginsPerDay,
      byHour,
      byMethod: byMethod
        .map((group) => ({ method: group.method, logins: group._count._all }))
        .sort((a, b) => b.logins - a.logins),
      topUsers,
    };
  }

  private serializeUserSummary({ profile, image, _count, ...user }: UserSummaryRow) {
    return {
      ...user,
      avatarUrl: profile?.avatarUrl ?? image,
      recentLogins: _count.loginEvents,
    };
  }
}
