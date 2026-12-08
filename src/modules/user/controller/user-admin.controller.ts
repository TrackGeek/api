import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Query, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { UserRole } from "@prisma/generated/enums";
import { AuthGuard, Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { Roles } from "@/shared/decorators/roles.decorator";
import { RolesGuard } from "@/shared/guards/roles.guard";
import { ListUsersAdminDto } from "../dto/list-users-admin.dto";
import { UpdateUserRoleAdminDto } from "../dto/update-user-role-admin.dto";
import { UserStatsAdminDto } from "../dto/user-stats-admin.dto";
import { UserAdminService } from "../service/user-admin.service";

@ApiTags("User")
@Controller("/admin/users")
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.Administrator)
export class UserAdminController {
  constructor(private readonly userAdminService: UserAdminService) {}

  @Get("/")
  async listUsers(@Query() query: ListUsersAdminDto) {
    const users = await this.userAdminService.listUsers(query);

    return { users };
  }

  @Get("/stats")
  async getStats(@Query() query: UserStatsAdminDto) {
    const stats = await this.userAdminService.getStats(query.range);

    return { stats };
  }

  @Get("/:userId")
  async getUser(@Param("userId", new ParseUUIDPipe()) userId: string) {
    const user = await this.userAdminService.getUser(userId);

    return { user };
  }

  @Patch("/:userId/role")
  async updateUserRole(
    @Session() session: UserSession,
    @Param("userId", new ParseUUIDPipe()) userId: string,
    @Body() body: UpdateUserRoleAdminDto,
  ) {
    const user = await this.userAdminService.updateUserRole(session.user.id, userId, body.role);

    return { user };
  }

  @Delete("/:userId/sessions")
  async revokeUserSessions(@Param("userId", new ParseUUIDPipe()) userId: string) {
    const result = await this.userAdminService.revokeUserSessions(userId);

    return result;
  }
}
