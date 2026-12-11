import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { AuthGuard, Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { TopGameDto } from "@/modules/game/dto/top-game.dto";
import { isStaff } from "@/shared/utils/is-staff";
import { RefreshGameDto } from "../dto/refresh-game.dto";
import { SearchGameDto } from "../dto/search-game.dto";
import { GameService } from "../service/game.service";

@ApiTags("Game")
@Controller("/game")
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Get("/search")
  async searchGames(@Query() query: SearchGameDto) {
    const games = await this.gameService.searchGames(query);

    return { games };
  }

  @Get("/filter")
  async gameFilters() {
    const filters = await this.gameService.gameFilters();

    return { filters };
  }

  @Get("/top")
  async topGames(@Query() query: TopGameDto) {
    const topGames = await this.gameService.topGames(query);

    return { topGames };
  }

  @Post("/refresh")
  @UseGuards(AuthGuard)
  async refreshGame(@Body() body: RefreshGameDto, @Session() session: UserSession) {
    await this.gameService.refreshGame(body, isStaff(session.user.role));
  }

  @Get("/detail/:igdbId")
  async getGameByIgdbId(@Param("igdbId", new ParseIntPipe()) igdbId: number) {
    const game = await this.gameService.getGameByIgdbId(igdbId);

    return { game };
  }

  @Get("/detail/:igdbId/how-long-to-beat")
  async getHowLongToBeat(@Param("igdbId", new ParseIntPipe()) igdbId: number) {
    const howLongToBeat = await this.gameService.getHowLongToBeat(igdbId);
    return { howLongToBeat };
  }

  @Get("/franchise/:slug")
  async getGameFranchise(@Param("slug") slug: string) {
    const franchise = await this.gameService.getGameFranchise(slug);

    return { franchise };
  }

  @Delete("/tracking/:gameId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  async resetGameTracking(@Param("gameId", new ParseUUIDPipe()) gameId: string, @Session() session: UserSession) {
    await this.gameService.resetGameTracking({ gameId, userId: session.user.id });
  }
}
