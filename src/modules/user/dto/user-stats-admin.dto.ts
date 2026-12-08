import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsOptional } from "class-validator";

export const ADMIN_STATS_RANGES = { "7d": 7, "30d": 30, "90d": 90 } as const;

export type AdminStatsRange = keyof typeof ADMIN_STATS_RANGES;

export class UserStatsAdminDto {
  @IsOptional()
  @IsIn(Object.keys(ADMIN_STATS_RANGES))
  @ApiPropertyOptional({ enum: Object.keys(ADMIN_STATS_RANGES) })
  readonly range?: AdminStatsRange;
}
