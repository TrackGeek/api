import { Global, Module } from "@nestjs/common";
import { CoinModule } from "@/modules/coin/coin.module";
import { MissionModule } from "@/modules/mission/mission.module";
import { XpModule } from "@/modules/xp/xp.module";
import { UserController } from "./controller/user.controller";
import { UserAdminController } from "./controller/user-admin.controller";
import { UserService } from "./service/user.service";
import { UserAdminService } from "./service/user-admin.service";

@Global()
@Module({
  imports: [XpModule, MissionModule, CoinModule],
  controllers: [UserAdminController, UserController],
  providers: [UserService, UserAdminService],
  exports: [UserService],
})
export class UserModule {}
