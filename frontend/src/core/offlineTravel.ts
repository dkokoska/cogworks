export interface QueuedOfflineReview {
  cardId: string;
  rating: 1 | 2 | 3 | 4;
  queuedAt: string;
}

const PINS_KEY = "cogworks_offline_pins_v1";
const REVIEW_QUEUE_KEY = "cogworks_offline_review_queue_v1";
const DATA_PREFIX = "cogworks_offline_studio_v1:";

function safeStorage(): Storage | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

const memoryFallback = new Map<string, string>();

function readRaw(key: string): string | null {
  const st = safeStorage();
  if (st) return st.getItem(key);
  return memoryFallback.get(key) ?? null;
}

function writeRaw(key: string, val: string): void {
  const st = safeStorage();
  if (st) {
    st.setItem(key, val);
  } else {
    memoryFallback.set(key, val);
  }
}

function removeRaw(key: string): void {
  const st = safeStorage();
  if (st) {
    st.removeItem(key);
  } else {
    memoryFallback.delete(key);
  }
}

export function getPinnedOfflineStudios(): string[] {
  try {
    const parsed = JSON.parse(readRaw(PINS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function pinStudioOffline(
  factoryId: string,
  payload: { curriculum?: unknown; cards?: unknown[] }
): void {
  const pins = Array.from(new Set([...getPinnedOfflineStudios(), factoryId]));
  writeRaw(PINS_KEY, JSON.stringify(pins));
  writeRaw(
    `${DATA_PREFIX}${factoryId}`,
    JSON.stringify({ savedAt: new Date().toISOString(), ...payload })
  );
}

export function unpinStudioOffline(factoryId: string): void {
  const pins = getPinnedOfflineStudios().filter((id) => id !== factoryId);
  writeRaw(PINS_KEY, JSON.stringify(pins));
  removeRaw(`${DATA_PREFIX}${factoryId}`);
}

export function getQueuedOfflineReviews(): QueuedOfflineReview[] {
  try {
    const parsed = JSON.parse(readRaw(REVIEW_QUEUE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineSrsReview(cardId: string, rating: 1 | 2 | 3 | 4): number {
  const queue = getQueuedOfflineReviews();
  queue.push({ cardId, rating, queuedAt: new Date().toISOString() });
  writeRaw(REVIEW_QUEUE_KEY, JSON.stringify(queue));
  return queue.length;
}

export async function flushOfflineReviewQueue(
  submitFn: (cardId: string, rating: 1 | 2 | 3 | 4) => Promise<unknown>
): Promise<{ flushed: number; remaining: number }> {
  const queue = getQueuedOfflineReviews();
  if (queue.length === 0) return { flushed: 0, remaining: 0 };

  const remaining: QueuedOfflineReview[] = [];
  let flushed = 0;
  for (const item of queue) {
    try {
      await submitFn(item.cardId, item.rating);
      flushed += 1;
    } catch {
      remaining.push(item);
    }
  }
  writeRaw(REVIEW_QUEUE_KEY, JSON.stringify(remaining));
  return { flushed, remaining: remaining.length };
}
