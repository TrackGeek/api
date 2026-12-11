import { Injectable } from "@nestjs/common";
import { ProgressStatus } from "@prisma/generated/client";
import { AnimeCreateInput, AnimeUpdateInput } from "@prisma/generated/models";
import { type MalPersonSeed, PersonSyncService } from "@/modules/person/service/person-sync.service";
import { ERROR_CODES } from "@/shared/constants/error-codes";
import { REFRESH_INTERVAL_MS } from "@/shared/constants/refresh-interval";
import { AppException } from "@/shared/exceptions/app.exceptions";
import {
  DatabaseService,
  DEFAULT_PAGINATION_ITEMS_PER_PAGE,
  DEFAULT_PAGINATION_PAGE,
} from "@/shared/infra/database/database.service";
import { IntegrationsService } from "@/shared/infra/integrations/integrations.service";
import {
  TenraiAnimeOrderBy,
  TenraiAnimeRatings,
  TenraiAnimeStatus,
  TenraiAnimeType,
  TenraiSort,
} from "@/shared/infra/integrations/tenrai.service";
import { triggerAutoRefresh } from "@/shared/utils/auto-refresh";
import {
  compareBy,
  getTgScoredContent,
  matchesAllNames,
  matchesQuery,
  normalizeToken,
  paginateLocal,
  toNameList,
} from "@/shared/utils/tg-review-search";
import { GetAnimeEpisodesByMalIdDto } from "../dto/get-anime-episodes-by-mal-id.dto";
import type { RefreshAnimeDto } from "../dto/refresh-anime.dto";
import type { SearchAnimeDto } from "../dto/search-anime.dto";
import { TopAnimeDto } from "../dto/top-anime.dto";

const ANIME_STATUS_LABELS: Record<TenraiAnimeStatus, string> = {
  [TenraiAnimeStatus.Airing]: "Currently Airing",
  [TenraiAnimeStatus.Complete]: "Finished Airing",
  [TenraiAnimeStatus.Upcoming]: "Not yet aired",
};

export interface ReviewedAnimeSortable {
  title: string;
  type: string | null;
  airedFrom: string | null;
  airedTo: string | null;
  tgReviewScore: number;
}

const ANIME_ORDER_BY_VALUE: Record<TenraiAnimeOrderBy, (anime: ReviewedAnimeSortable) => number | string | null> = {
  [TenraiAnimeOrderBy.Title]: (anime) => anime.title.toLowerCase(),
  [TenraiAnimeOrderBy.StartDate]: (anime) => (anime.airedFrom ? new Date(anime.airedFrom).getTime() : 0),
  [TenraiAnimeOrderBy.EndDate]: (anime) => (anime.airedTo ? new Date(anime.airedTo).getTime() : 0),
  [TenraiAnimeOrderBy.Score]: (anime) => anime.tgReviewScore,
  [TenraiAnimeOrderBy.Type]: (anime) => (anime.type ?? "").toLowerCase(),
};

@Injectable()
export class AnimeService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly integrationsService: IntegrationsService,
    private readonly personSyncService: PersonSyncService,
  ) {}

  async searchAnimes(searchAnimeDto: SearchAnimeDto) {
    if (searchAnimeDto.minTgScore != null) {
      return this.searchReviewedAnimes(searchAnimeDto);
    }

    const tenraiPagination = await this.integrationsService.tenrai.searchAnimes(searchAnimeDto);

    const items = await Promise.all(
      tenraiPagination.items.map(async (item) => {
        const tgReviewScore = await this.databaseService.animeReview
          .aggregate({ where: { anime: { malId: item.malId } }, _avg: { overall: true } })
          .then((result) => (result._avg.overall ? parseFloat(result._avg.overall.toFixed(1)) : 0))
          .catch(() => 0);

        const anime = await this.databaseService.anime.findUnique({
          where: { malId: item.malId },
          select: { lastRefreshedAt: true },
        });

        return {
          ...item,
          tgReviewScore,
          lastRefreshedAt: anime?.lastRefreshedAt ?? null,
        };
      }),
    );

    return {
      ...tenraiPagination,
      items,
    };
  }

  private async searchReviewedAnimes({
    page = DEFAULT_PAGINATION_PAGE,
    query,
    type,
    status,
    genres,
    year,
    orderBy = TenraiAnimeOrderBy.Score,
    sort = TenraiSort.Desc,
    minTgScore = 0,
  }: SearchAnimeDto) {
    const scored = await getTgScoredContent(this.databaseService.animeReview, "animeId", minTgScore);
    const scoreById = new Map(scored.map((entry) => [entry.id, entry.tgReviewScore]));

    const animes = await this.databaseService.anime.findMany({
      where: { id: { in: [...scoreById.keys()] } },
      select: {
        id: true,
        malId: true,
        title: true,
        type: true,
        status: true,
        year: true,
        genres: true,
        imageUrl: true,
        isAdult: true,
        malReviewScore: true,
        synopsis: true,
        aired: true,
        lastRefreshedAt: true,
      },
    });

    const items = animes
      .map((anime) => {
        const aired = anime.aired as { from?: string | null; to?: string | null } | null;

        return {
          malId: anime.malId,
          title: anime.title,
          type: anime.type,
          airedFrom: aired?.from ?? null,
          airedTo: aired?.to ?? null,
          status: anime.status,
          malReviewScore: anime.malReviewScore ?? 0,
          synopsis: anime.synopsis,
          imageUrl: anime.imageUrl,
          genres: toNameList(anime.genres),
          isAdult: anime.isAdult ?? false,
          releaseYear: anime.year ?? (aired?.from ? new Date(aired.from).getFullYear() : null),
          tgReviewScore: scoreById.get(anime.id) ?? 0,
          lastRefreshedAt: anime.lastRefreshedAt,
        };
      })
      .filter((anime) => matchesQuery(anime.title, query))
      .filter((anime) => !type || normalizeToken(anime.type) === normalizeToken(type))
      .filter((anime) => !status || normalizeToken(anime.status) === normalizeToken(ANIME_STATUS_LABELS[status]))
      .filter((anime) => matchesAllNames(anime.genres, genres))
      .filter((anime) => !year || String(anime.releaseYear ?? "") === year);

    const sorted = compareBy(items, ANIME_ORDER_BY_VALUE[orderBy], sort);

    return paginateLocal(sorted, page, DEFAULT_PAGINATION_ITEMS_PER_PAGE);
  }

  async topAnimes(topAnimeDto: TopAnimeDto) {
    const tenraiPagination = await this.integrationsService.tenrai.topAnimes(topAnimeDto);

    const items = await Promise.all(
      tenraiPagination.items.map(async (item) => {
        const tgReviewScore = await this.databaseService.animeReview
          .aggregate({ where: { anime: { malId: item.malId } }, _avg: { overall: true } })
          .then((result) => (result._avg.overall ? parseFloat(result._avg.overall.toFixed(1)) : 0))
          .catch(() => 0);

        const anime = await this.databaseService.anime.findUnique({
          where: { malId: item.malId },
          select: { lastRefreshedAt: true },
        });

        return {
          ...item,
          tgReviewScore,
          lastRefreshedAt: anime?.lastRefreshedAt ?? null,
        };
      }),
    );

    return {
      ...tenraiPagination,
      items,
    };
  }

  async animeFilters() {
    const types = Object.values(TenraiAnimeType);
    const status = Object.values(TenraiAnimeStatus);
    const ratings = Object.values(TenraiAnimeRatings);
    const orderBy = Object.values(TenraiAnimeOrderBy);
    const sort = Object.values(TenraiSort);
    const genres = await this.integrationsService.tenrai.getAnimeGenres();

    return {
      types,
      genres,
      status,
      ratings,
      orderBy,
      sort,
    };
  }

  async getAnimeByMalId(malId: number) {
    let anime = await this.databaseService.anime.findUnique({
      where: { malId },
      omit: {
        episodes: true,
        relations: true,
      },
    });

    if (!anime) {
      const tenraiAnime = await this.integrationsService.tenrai.getAnimeById(malId);

      anime = await this.databaseService.anime.create({
        data: tenraiAnime as unknown as AnimeCreateInput,
      });
    }

    triggerAutoRefresh(`anime:${malId}`, anime.lastRefreshedAt, () => this.refreshAnime({ malId }));

    const tgReviewScore = await this.databaseService.animeReview
      .aggregate({ where: { anime: { malId } }, _avg: { overall: true } })
      .then((result) => (result._avg.overall ? parseFloat(result._avg.overall.toFixed(1)) : 0))
      .catch(() => 0);

    const progressGroups = await this.databaseService.animeProgress.groupBy({
      by: ["status"],
      where: { anime: { malId } },
      _count: { status: true },
    });

    const totalProgress = progressGroups.reduce((sum, g) => sum + g._count.status, 0);

    const getStats = (...statuses: ProgressStatus[]) => {
      const count = progressGroups
        .filter((g) => statuses.includes(g.status))
        .reduce((sum, g) => sum + g._count.status, 0);
      return {
        count,
        percentage: totalProgress > 0 ? parseFloat(((count / totalProgress) * 100).toFixed(1)) : 0,
      };
    };

    const progressStats = {
      watching: getStats(ProgressStatus.Watching, ProgressStatus.Rewatching),
      completed: getStats(ProgressStatus.Completed),
      planToWatch: getStats(ProgressStatus.Planning),
      dropped: getStats(ProgressStatus.Dropped),
    };

    const { cast, characters } = await this.personSyncService.linkAnimeCredits(
      anime.cast as unknown as MalPersonSeed[],
      anime.characters as unknown as { voiceActors?: MalPersonSeed[] }[],
    );

    const animeWithStats = {
      ...anime,
      cast,
      characters,
      tgReviewScore,
      progressStats,
    };

    return animeWithStats;
  }

  async getAnimeRelationsByMalId(malId: number) {
    const anime = await this.databaseService.anime.findUnique({
      where: { malId },
      select: { relations: true },
    });

    if (!anime) {
      throw new AppException(ERROR_CODES.ANIME_NOT_FOUND);
    }

    if (anime.relations) {
      return anime.relations;
    }

    const relations = await this.integrationsService.tenrai.getAnimeRelationsById(malId);

    await this.databaseService.anime.update({
      where: { malId },
      data: { relations },
    });

    return relations;
  }

  async getAnimeEpisodesByMalId(getAnimeEpisodesByMalIdDto: GetAnimeEpisodesByMalIdDto) {
    const { malId, page = DEFAULT_PAGINATION_PAGE } = getAnimeEpisodesByMalIdDto;
    const pageKey = String(page);

    const anime = await this.databaseService.anime.findUnique({
      where: { malId },
      select: { episodes: true },
    });

    if (!anime) {
      throw new AppException(ERROR_CODES.ANIME_NOT_FOUND);
    }

    const storedEpisodes = (anime.episodes ?? {}) as Record<string, unknown>;

    if (storedEpisodes[pageKey]) {
      return storedEpisodes[pageKey];
    }

    const episodes = await this.integrationsService.tenrai.getAnimeEpisodesById(getAnimeEpisodesByMalIdDto);

    await this.databaseService.anime.update({
      where: { malId },
      data: { episodes: { ...storedEpisodes, [pageKey]: episodes } as any },
    });

    return episodes;
  }

  async refreshAnime(refreshAnimeDto: RefreshAnimeDto, force = false) {
    const anime = await this.databaseService.anime.findUnique({
      where: { malId: refreshAnimeDto.malId },
      select: {
        lastRefreshedAt: true,
        episodes: true,
      },
    });

    if (!anime) {
      throw new AppException(ERROR_CODES.ANIME_NOT_FOUND);
    }

    if (!force && Date.now() - anime.lastRefreshedAt.getTime() < REFRESH_INTERVAL_MS) {
      throw new AppException(ERROR_CODES.ANIME_ALREADY_REFRESHED);
    }

    const existingEpisodes = anime.episodes ?? {};
    const episodesPageKeys = Object.keys(existingEpisodes);

    const tenraiEpisodes: Record<string, any> = {};

    for (const pageKey of episodesPageKeys) {
      const getAnimeEpisodesByMalIdDto: GetAnimeEpisodesByMalIdDto = {
        malId: refreshAnimeDto.malId,
        page: Number(pageKey),
      };

      const episodes = await this.integrationsService.tenrai.getAnimeEpisodesById(getAnimeEpisodesByMalIdDto, true);

      tenraiEpisodes[pageKey] = episodes;

      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    const tenraiAnime = await this.integrationsService.tenrai.getAnimeById(refreshAnimeDto.malId, true);
    const tenraiRelations = await this.integrationsService.tenrai.getAnimeRelationsById(refreshAnimeDto.malId);

    await this.databaseService.anime.update({
      where: { malId: refreshAnimeDto.malId },
      data: {
        ...tenraiAnime,
        relations: tenraiRelations,
        episodes: tenraiEpisodes,
        lastRefreshedAt: new Date(),
        nextReleaseCheckAt: null,
      } as unknown as AnimeUpdateInput,
    });
  }
}
