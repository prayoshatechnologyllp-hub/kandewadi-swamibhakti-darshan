import type { DonationRecord } from "@/lib/adminStore";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => {
      open: () => void;
    };
  }
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image?: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface StartRazorpayPaymentParams {
  amount: number;
  fund: DonationRecord["fund"];
  donorName: string;
  donorPhone: string;
  donorEmail?: string;
  pan?: string;
  siteName?: string;
  logoUrl?: string;
  onSuccess: (result: { donation: DonationRecord; demoMode: boolean }) => void;
  onError: (message: string) => void;
  onDismiss?: () => void;
}

export async function startRazorpayPayment(
  params: StartRazorpayPaymentParams
): Promise<void> {
  try {
    const createRes = await fetch("/api/razorpay/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: params.amount,
        fund: params.fund,
        donorName: params.donorName,
        donorPhone: params.donorPhone,
        donorEmail: params.donorEmail,
        pan: params.pan,
      }),
    });

    const orderData = (await createRes.json()) as {
      keyId?: string;
      orderId?: string;
      amount?: number;
      currency?: string;
      error?: string;
    };

    if (!createRes.ok || !orderData.orderId || !orderData.keyId) {
      params.onError(orderData.error || "Unable to initiate Razorpay order.");
      return;
    }

    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded || !window.Razorpay) {
      params.onError("Unable to load Razorpay Checkout SDK. Please check your internet connection.");
      return;
    }

    const options: RazorpayCheckoutOptions = {
      key: orderData.keyId,
      amount: orderData.amount || Math.round(params.amount * 100),
      currency: orderData.currency || "INR",
      name: params.siteName || "Shree Swami Samarth Maharaj Math",
      description: `${params.fund} Offering`,
      order_id: orderData.orderId,
      prefill: {
        name: params.donorName,
        email: params.donorEmail || "",
        contact: params.donorPhone,
      },
      notes: {
        fund: params.fund,
        pan: params.pan || "",
      },
      theme: {
        color: "#6C141D",
      },
      handler: async (response) => {
        try {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              demoMode: false,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              amount: params.amount,
              fund: params.fund,
              donorName: params.donorName,
              donorPhone: params.donorPhone,
              pan: params.pan,
            }),
          });
          const verifyData = (await verifyRes.json()) as {
            verified?: boolean;
            demoMode?: boolean;
            donation?: DonationRecord;
            error?: string;
          };
          if (!verifyRes.ok || !verifyData.verified || !verifyData.donation) {
            params.onError(verifyData.error || "Payment signature verification failed.");
            return;
          }
          params.onSuccess({
            donation: verifyData.donation,
            demoMode: false,
          });
        } catch (err) {
          params.onError(
            err instanceof Error ? err.message : "Failed to verify Razorpay payment."
          );
        }
      },
      modal: {
        ondismiss: () => {
          params.onDismiss?.();
        },
      },
    };

    if (params.logoUrl && !params.logoUrl.startsWith("data:")) {
      options.image = params.logoUrl;
    }

    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch (err) {
    params.onError(
      err instanceof Error ? err.message : "Payment initialization failed."
    );
  }
}
