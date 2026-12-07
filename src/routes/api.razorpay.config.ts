import { createFileRoute } from "@tanstack/react-router";
import { getRazorpayKeyId, isRazorpayConfigured } from "@/server/payments/razorpay";

export const Route = createFileRoute("/api/razorpay/config")({
  server: {
    handlers: {
      GET: async () => {
        const configured = isRazorpayConfigured();
        const keyId = getRazorpayKeyId();
        return Response.json({
          configured,
          keyId: configured ? keyId : "",
          mode: keyId.startsWith("rzp_live_") ? "live" : configured ? "test" : "demo",
        });
      },
    },
  },
});
