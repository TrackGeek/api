import { Logger } from "@nestjs/common";

export const AUTO_REFRESH_STALE_MS = 90 * 24 * 60 * 60 * 1000;
export const AUTO_REFRESH_RETRY_COOLDOWN_MS = 60 * 60 * 1000;

const logger = new Logger("AutoRefresh");
const inFlight = new Set<string>();
const failedAt = new Map<string, number>();

export function triggerAutoRefresh(key: string, lastRefreshedAt: Date, refresh: () => Promise<unknown>) {
  if (Date.now() - lastRefreshedAt.getTime() < AUTO_REFRESH_STALE_MS) return;
  if (inFlight.has(key)) return;

  const lastFailure = failedAt.get(key);
  if (lastFailure && Date.now() - lastFailure < AUTO_REFRESH_RETRY_COOLDOWN_MS) return;

  inFlight.add(key);

  void refresh()
    .then(() => failedAt.delete(key))
    .catch((error) => {
      failedAt.set(key, Date.now());
      logger.warn(`Auto refresh failed for ${key}: ${error instanceof Error ? error.message : String(error)}`);
    })
    .finally(() => inFlight.delete(key));
}
