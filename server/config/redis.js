import { Redis } from "@upstash/redis";
import IORedis from "ioredis";

// Use local Redis for development, Upstash for production
let redis = null;

try {
  redis =
    process.env.NODE_ENV === "production"
      ? new Redis({
          url: process.env.UPSTASH_REDIS_REST_URL,
          token: process.env.UPSTASH_REDIS_REST_TOKEN,
        })
      : new IORedis({
          host: process.env.REDIS_HOST || "localhost",
          port: process.env.REDIS_PORT || 6379,
          retryStrategy: () => null, // Don't retry connections
          lazyConnect: true, // Don't connect immediately
        });

  if (process.env.NODE_ENV === "production") {
    console.log("✅ Redis client initialized with Upstash REST API");
  } else {
    redis.on("connect", () => {
      console.log("✅ Connected to local Redis");
    });
    redis.on("error", (err) => {
      console.warn("⚠️  Redis not available:", err.message);
      redis = null; // Disable Redis if connection fails
    });
  }
} catch (err) {
  console.warn("⚠️  Redis initialization failed:", err.message);
  redis = null;
}

export default redis;