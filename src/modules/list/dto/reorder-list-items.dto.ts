import { ApiProperty } from "@nestjs/swagger";
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsUUID } from "class-validator";

export class ReorderListItemsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(1000)
  @ArrayUnique()
  @IsUUID("all", { each: true })
  @ApiProperty({ type: "string", format: "uuid", isArray: true })
  readonly listItemIds: string[];

  readonly listId: string;

  readonly userId: string;
}
