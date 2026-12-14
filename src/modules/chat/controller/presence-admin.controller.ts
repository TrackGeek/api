import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { UserRole } from "@prisma/generated/enums";
import { AuthGuard } from "@thallesp/nestjs-better-auth";
import { Roles } from "@/shared/decorators/roles.decorator";
import { RolesGuard } from "@/shared/guards/roles.guard";
import { PresenceService } from "../service/presence.service";

@ApiTags("Chat")
@Controller("/admin/presence")
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.Administrator)
export class PresenceAdminController {
  constructor(private readonly presenceService: PresenceService) {}

  @Get("/")
  async getConnectedUsers() {
    const presence = await this.presenceService.adminGetConnectedUsers();

    return { presence };
  }
}
