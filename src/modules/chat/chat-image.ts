import sharp from "sharp";
import { ERROR_CODES } from "@/shared/constants/error-codes";
import { AppException } from "@/shared/exceptions/app.exceptions";
import { DEFAULT_WEBP_QUALITY } from "@/shared/infra/upload/image-converter";

export const CHAT_IMAGE_MAX_DIMENSION = 2048;

export interface PreparedChatImage {
  buffer: Buffer;
  width: number;
  height: number;
}

export async function prepareChatImage(input: Buffer | undefined): Promise<PreparedChatImage> {
  if (!input?.length) throw new AppException(ERROR_CODES.IMAGE_TYPE_NOT_SUPPORTED);

  try {
    const { data, info } = await sharp(input, { animated: true })
      .rotate()
      .resize(CHAT_IMAGE_MAX_DIMENSION, CHAT_IMAGE_MAX_DIMENSION, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: DEFAULT_WEBP_QUALITY, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    return { buffer: data, width: info.width, height: info.pageHeight ?? info.height };
  } catch {
    throw new AppException(ERROR_CODES.IMAGE_TYPE_NOT_SUPPORTED);
  }
}
