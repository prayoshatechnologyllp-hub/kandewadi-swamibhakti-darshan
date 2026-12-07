import { createFileRoute } from "@tanstack/react-router";
import {
  createRazorpayOrder,
  getRazorpayKeyId,
  isRazorpayConfigured,
} from "@/server/payments/razorpay";

export const Route = createFileRoute("/api/razorpay/create-order")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          if (!isRazorpayConfigured()) {
            return Response.json(
              {
                error:
                  "Razorpay live keys (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured on the server.",
              },
              { status: 503 }
            );
          }

          const body = (await request.json()) as {
            amount?: number;
            fund?: string;
            donorName?: string;
            donorPhone?: string;
            donorEmail?: string;
            pan?: string;
          };

          const amount = Number(body?.amount || 0);
          if (!Number.isFinite(amount) || amount < 1) {
            return Response.json(
              { error: "Donation amount must be at least ₹1." },
              { status: 400 }
            );
          }

          const receipt = `SMM-${Date.now().toString().slice(-8)}`;
          const order = await createRazorpayOrder({
            amountInInr: amount,
            receipt,
            notes: {
              fund: body?.fund || "General Donation",
              donorName: body?.donorName || "Devotee",
              donorPhone: body?.donorPhone || "",
              pan: body?.pan || "",
            },
          });

          return Response.json({
            keyId: getRazorpayKeyId(),
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            receipt: order.receipt,
          });
        } catch (err) {
          return Response.json(
            {
              error:
                err instanceof Error ? err.message : "Failed to create Razorpay order",
            },
            { status: 500 }
          );
        }
      },
    },
  },
});
