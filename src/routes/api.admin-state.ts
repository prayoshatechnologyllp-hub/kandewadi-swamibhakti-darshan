import { createFileRoute } from "@tanstack/react-router";
import { MONGO_COLLECTIONS, getMongoDb, isMongoConfigured } from "@/server/db/mongo";
import type { AdminStoreState } from "@/lib/adminStore";

const STATE_DOC_ID = "primary_store";

export const Route = createFileRoute("/api/admin-state")({
  server: {
    handlers: {
      GET: async () => {
        if (!isMongoConfigured()) {
          return Response.json({
            configured: false,
            data: null,
            message: "MONGODB_URI is not set yet. Using browser localStorage.",
          });
        }

        try {
          const db = await getMongoDb();
          if (!db) {
            return Response.json({ configured: false, data: null });
          }

          const doc = await db
            .collection<{ _id: string; state: AdminStoreState; updatedAt: string }>(
              MONGO_COLLECTIONS.ADMIN_STATE
            )
            .findOne({ _id: STATE_DOC_ID });

          return Response.json({
            configured: true,
            data: doc?.state ?? null,
            updatedAt: doc?.updatedAt ?? null,
          });
        } catch (err) {
          return Response.json(
            {
              configured: true,
              error: err instanceof Error ? err.message : "Failed to load state from MongoDB",
            },
            { status: 500 }
          );
        }
      },

      POST: async ({ request }) => {
        if (!isMongoConfigured()) {
          return Response.json({
            configured: false,
            saved: false,
            message: "MONGODB_URI is not set yet. Saved in localStorage only.",
          });
        }

        try {
          const body = (await request.json()) as { state?: AdminStoreState };
          if (!body?.state) {
            return Response.json({ error: "Missing state payload" }, { status: 400 });
          }

          const db = await getMongoDb();
          if (!db) {
            return Response.json({ configured: false, saved: false });
          }

          const updatedAt = new Date().toISOString();
          await db
            .collection<{ _id: string; state: AdminStoreState; updatedAt: string }>(
              MONGO_COLLECTIONS.ADMIN_STATE
            )
            .updateOne(
              { _id: STATE_DOC_ID },
              { $set: { state: body.state, updatedAt } },
              { upsert: true }
            );

          return Response.json({ configured: true, saved: true, updatedAt });
        } catch (err) {
          return Response.json(
            {
              configured: true,
              saved: false,
              error: err instanceof Error ? err.message : "Failed to save state to MongoDB",
            },
            { status: 500 }
          );
        }
      },
    },
  },
});
