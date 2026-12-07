import { createFileRoute } from "@tanstack/react-router";
import { MONGO_COLLECTIONS, getMongoDb, isMongoConfigured } from "@/server/db/mongo";
import { isRazorpayConfigured, verifyRazorpaySignature } from "@/server/payments/razorpay";
import type { DonationRecord } from "@/lib/adminStore";

export const Route = createFileRoute("/api/razorpay/verify")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          if (!isRazorpayConfigured()) {
            return Response.json(
              { verified: false, error: "Razorpay gateway is not configured on server." },
              { status: 503 }
            );
          }

          const body = (await request.json()) as {
            razorpay_order_id?: string;
            razorpay_payment_id?: string;
            razorpay_signature?: string;
            amount?: number;
            fund?: DonationRecord["fund"];
            donorName?: string;
            donorPhone?: string;
            pan?: string;
          };

          const orderId = body?.razorpay_order_id || "";
          const paymentId = body?.razorpay_payment_id || "";
          const signature = body?.razorpay_signature || "";

          if (!orderId || !paymentId || !signature) {
            return Response.json(
              { verified: false, error: "Missing Razorpay payment verification fields." },
              { status: 400 }
            );
          }

          const valid = await verifyRazorpaySignature({ orderId, paymentId, signature });
          if (!valid) {
            return Response.json(
              { verified: false, error: "Invalid Razorpay payment signature." },
              { status: 400 }
            );
          }

          const amount = Number(body?.amount || 0);
          const receiptNo = `RCPT-${Date.now().toString().slice(-5)}`;
          const record: DonationRecord = {
            receiptNo,
            donor: (body?.donorName || "Shree Devotee").trim(),
            phone: (body?.donorPhone || "+91 98000 00000").trim(),
            fund: body?.fund || "General Donation",
            mode: "UPI",
            date: new Date().toISOString().slice(0, 10),
            amount,
            tax80G: amount >= 500 || Boolean(body?.pan?.trim()),
            ...(body?.pan?.trim() ? { pan: body.pan.trim().toUpperCase() } : {}),
          };

          if (isMongoConfigured()) {
            const db = await getMongoDb();
            if (db) {
              await db.collection(MONGO_COLLECTIONS.DONATIONS).insertOne({
                ...record,
                razorpayOrderId: orderId,
                razorpayPaymentId: paymentId,
                pan: body?.pan || "",
                verifiedAt: new Date().toISOString(),
              });
            }
          }

          return Response.json({
            verified: true,
            demoMode: false,
            donation: record,
          });
        } catch (err) {
          return Response.json(
            {
              verified: false,
              error: err instanceof Error ? err.message : "Payment verification failed",
            },
            { status: 500 }
          );
        }
      },
    },
  },
});
