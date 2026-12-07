import { createFileRoute } from "@tanstack/react-router";
import { getMongoDbName, pingMongo } from "@/server/db/mongo";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () => {
        const status = await pingMongo();
        return Response.json({
          ok: true,
          service: "swami-math-api",
          database: getMongoDbName(),
          storage: status.configured ? "mongodb" : "local-fallback",
          mongo: status,
          timestamp: new Date().toISOString(),
        });
      },
    },
  },
});
