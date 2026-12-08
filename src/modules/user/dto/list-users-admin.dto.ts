import { ApiPropertyOptional } from "@nestjs/swagger";
import { UserRole, UserTier } from "@prisma/generated/enums";
import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from "class-validator";
import { OffsetPaginationParamsDto } from "@/shared/infra/database/dtos/offset-pagination.dto";

export const ADMIN_USER_SORTS = ["lastActive", "createdAt", "logins"] as const;

export type AdminUserSort = (typeof ADMIN_USER_SORTS)[number];

export class ListUsersAdminDto extends OffsetPaginationParamsDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @ApiPropertyOptional()
  readonly q?: string;

  @IsOptional()
  @IsEnum(UserRole)
  @ApiPropertyOptional({ enum: UserRole })
  readonly role?: UserRole;

  @IsOptional()
  @IsEnum(UserTier)
  @ApiPropertyOptional({ enum: UserTier })
  readonly tier?: UserTier;

  @IsOptional()
  @IsIn(ADMIN_USER_SORTS)
  @ApiPropertyOptional({ enum: ADMIN_USER_SORTS })
  readonly sort?: AdminUserSort;
}
