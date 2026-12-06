import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/* Rate limit qua Upstash Redis (REST API) cho các route nhạy cảm —
   chống tạo tài khoản hàng loạt, dò mật khẩu và đốt quota đồng bộ.
   Chưa cấu hình biến môi trường (UPSTASH_REDIS_REST_URL/TOKEN) hoặc
   Upstash gặp lỗi -> cho qua (fail-open): thà tạm thiếu giới hạn còn
   hơn khóa học sinh ngoài ý muốn vì một dịch vụ phụ trợ sập. */

type Window = Parameters<typeof Ratelimit.slidingWindow>[1];

let redis: Redis | null | undefined;

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  /* Tích hợp Upstash trên Vercel đặt tên biến kiểu KV (KV_REST_API_URL /
     KV_REST_API_TOKEN); tên chuẩn UPSTASH_REDIS_REST_* vẫn ưu tiên. */
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  redis = url && token ? new Redis({ url, token }) : null;
  return redis;
}

const limiters = new Map<string, Ratelimit>();

function getLimiter(name: string, limit: number, window: Window): Ratelimit | null {
  const client = getRedis();
  if (!client) return null;
  let limiter = limiters.get(name);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: client,
      limiter: Ratelimit.slidingWindow(limit, window),
      prefix: `ngnl:${name}`,
      analytics: false,
    });
    limiters.set(name, limiter);
  }
  return limiter;
}

/** true = cho phép; false = đã vượt giới hạn, route nên trả 429. */
export async function allowRequest(name: string, key: string, limit: number, window: Window): Promise<boolean> {
  const limiter = getLimiter(name, limit, window);
  if (!limiter) return true;
  try {
    const { success } = await limiter.limit(key);
    return success;
  } catch {
    return true;
  }
}

/** IP của người gọi qua Vercel (x-forwarded-for, phần tử đầu tiên). */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
