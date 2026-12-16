import { of, throwError } from "rxjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppException } from "@/shared/exceptions/app.exceptions";
import { ImgurService } from "@/shared/infra/integrations/imgur.service";

const mockHttpService = {
  post: vi.fn(),
};

const mockConfigService = {
  get: vi.fn().mockReturnValue("fake-client-id"),
};

describe("ImgurService", () => {
  let service: ImgurService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ImgurService(mockConfigService as any, mockHttpService as any);
  });

  describe("upload", () => {
    it("should upload a buffer and return the image URL", async () => {
      const buffer = Buffer.from("fake-image-data");
      const imageUrl = "https://i.imgur.com/abc123.jpg";

      mockHttpService.post.mockReturnValue(of({ data: { success: true, data: { link: imageUrl } } }));

      const result = await service.upload(buffer);

      expect(result).toBe(imageUrl);
      expect(mockHttpService.post).toHaveBeenCalledWith(
        "https://api.imgur.com/3/image",
        expect.any(FormData),
        expect.objectContaining({
          headers: { Authorization: "Client-ID fake-client-id" },
        }),
      );
    });

    it("should throw AppException when the HTTP request fails", async () => {
      mockHttpService.post.mockReturnValue(throwError(() => new Error("Network error")));

      await expect(service.upload(Buffer.from("bad-data"))).rejects.toBeInstanceOf(AppException);
    });

    it("should throw AppException when Imgur returns no link", async () => {
      mockHttpService.post.mockReturnValue(of({ data: { success: false, data: {} } }));

      await expect(service.upload(Buffer.from("data"))).rejects.toBeInstanceOf(AppException);
    });

    it("should throw AppException when the buffer exceeds the size limit", async () => {
      await expect(service.upload(Buffer.alloc(10_000_000))).rejects.toBeInstanceOf(AppException);
      expect(mockHttpService.post).not.toHaveBeenCalled();
    });
  });
});
