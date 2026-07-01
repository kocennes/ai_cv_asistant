import { Redis } from "@upstash/redis";
import { getRedisEnv } from "./env";

const globalForRedis = globalThis as typeof globalThis & {
  redis?: Redis;
};

export function getRedis(): Redis {
  if (globalForRedis.redis) {
    return globalForRedis.redis;
  }

  const { url, token } = getRedisEnv();
  const redis = new Redis({ url, token });

  if (process.env.NODE_ENV !== "production") {
    globalForRedis.redis = redis;
  }

  return redis;
}
