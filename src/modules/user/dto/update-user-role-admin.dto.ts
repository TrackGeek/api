import { ApiProperty } from "@nestjs/swagger";
import { UserRole } from "@prisma/generated/enums";
import { IsEnum } from "class-validator";

export class UpdateUserRoleAdminDto {
  @IsEnum(UserRole)
  @ApiProperty({ enum: UserRole })
  readonly role: UserRole;
}
