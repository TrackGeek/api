import { HttpService } from "@nestjs/axios";
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { firstValueFrom } from "rxjs";
import { ERROR_CODES } from "@/shared/constants/error-codes";
import { AppException } from "@/shared/exceptions/app.exceptions";

const IMGUR_IMAGE_MAX_BYTES = 10_000_000;

@Injectable()
export class ImgurService {
  private readonly logger = new Logger(ImgurService.name);

  private readonly IMGUR_API_URL = "https://api.imgur.com/3/image";

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  async upload(buffer: Buffer): Promise<string> {
    if (buffer.length >= IMGUR_IMAGE_MAX_BYTES) {
      throw new AppException(ERROR_CODES.FAILED_TO_UPLOAD_IMAGE);
    }

    try {
      const formData = new FormData();

      formData.append("image", buffer.toString("base64"));
      formData.append("type", "base64");

      const response = await firstValueFrom(
        this.httpService.post(this.IMGUR_API_URL, formData, {
          headers: { Authorization: `Client-ID ${this.configService.get<string>("IMGUR_CLIENT_ID")}` },
        }),
      );

      const link = response.data?.data?.link as string | undefined;

      if (!response.data?.success || !link) {
        throw new Error("Imgur response without link");
      }

      return link;
    } catch (error: any) {
      this.logger.error("Failed to upload image to Imgur", error);

      throw new AppException(ERROR_CODES.FAILED_TO_UPLOAD_IMAGE);
    }
  }
}
