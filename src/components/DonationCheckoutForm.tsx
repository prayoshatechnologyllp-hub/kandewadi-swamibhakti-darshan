import React, { useState } from "react";
import { CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { HalfA4Receipt } from "@/components/HalfA4Receipt";
import { type DonationRecord, useAdminStore } from "@/lib/adminStore";
import { startRazorpayPayment } from "@/lib/razorpay";

const TIER_MAP: Record<string, { amount: number; label: string }[]> = {
  donation: [
    { amount: 501, label: "Daily Aarti & Flowers" },
    { amount: 1100, label: "One Day Annadan Seva" },
    { amount: 2500, label: "Special Mahapooja & Prasad" },
    { amount: 5000, label: "Temple Renovation Fund" },
    { amount: 11000, label: "Permanent Seva Patron" },
  ],
  annadan: [
    { amount: 501, label: "10 Pilgrims Mahaprasad" },
    { amount: 1100, label: "One Session Annadan Seva" },
    { amount: 2500, label: "Full Day Temple Mahaprasad" },
    { amount: 5000, label: "Festival Feast Sponsorship" },
    { amount: 11000, label: "Annual Memorial Annadan" },
  ],
  goshala: [
    { amount: 351, label: "One Day Green Grass (Chara)" },
    { amount: 1001, label: "Monthly Cow Fodder Seva" },
    { amount: 2500, label: "Gau Pooja & Medical Care" },
    { amount: 5000, label: "Goshala Shelter Maintenance" },
    { amount: 11000, label: "Annual Cow Adoption Seva" },
  ],
  jeernodhar: [
    { amount: 1001, label: "Marble Tile Renovation" },
    { amount: 2500, label: "Brass Sanctum Gate Polish" },
    { amount: 5000, label: "Sanctum Pillar Restoration" },
    { amount: 11000, label: "Gold Leafing & Carving" },
    { amount: 25000, label: "Heritage Vastu Patron" },
  ],
};

const FUND_MAP: Record<string, DonationRecord["fund"]> = {
  annadan: "Nitya Annadan",
  jeernodhar: "Math Jeernodhar",
  goshala: "Goshala Seva",
  donation: "General Donation",
};

export function DonationCheckoutForm({ slug }: { slug: string }) {
  const { state, updateState } = useAdminStore();
  const tiers = TIER_MAP[slug] || TIER_MAP.donation;
  const fund = FUND_MAP[slug] || "General Donation";

  const [selectedTier, setSelectedTier] = useState<number>(tiers[1]?.amount || 1100);
  const [donorName, setDonorName] = useState("Shree Devotee");
  const [donorPhone, setDonorPhone] = useState("+91 98765 43210");
  const [donorEmail, setDonorEmail] = useState("devotee@example.com");
  const [pan, setPan] = useState("");
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [receipt, setReceipt] = useState<{
    donation: DonationRecord;
    demoMode: boolean;
  } | null>(null);

  const panThreshold = Number(state.settings.panRequiredThreshold ?? 10000);
  const isPanMandatory = Number.isFinite(panThreshold) && panThreshold > 0 && selectedTier >= panThreshold;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTier || selectedTier < 1) {
      setErrorMsg("Please enter a valid contribution amount.");
      return;
    }

    const cleanPan = pan.trim().toUpperCase();
    if (isPanMandatory) {
      if (!cleanPan) {
        setErrorMsg(
          `PAN Card number is mandatory for donations of ₹${panThreshold.toLocaleString("en-IN")} or above before proceeding to payment.`
        );
        return;
      }
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan)) {
        setErrorMsg("Please enter a valid 10-character PAN number (e.g. ABCDE1234F).");
        return;
      }
    } else if (cleanPan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan)) {
      setErrorMsg("Please enter a valid 10-character PAN number (e.g. ABCDE1234F).");
      return;
    }

    setErrorMsg("");
    setReceipt(null);
    setProcessing(true);

    await startRazorpayPayment({
      amount: selectedTier,
      fund,
      donorName,
      donorPhone,
      donorEmail,
      pan,
      siteName: state.settings.siteName,
      logoUrl: state.settings.logoUrl,
      onSuccess: ({ donation, demoMode }) => {
        updateState((prev) => ({
          ...prev,
          donations: [donation, ...prev.donations],
        }));
        setReceipt({ donation, demoMode });
        setProcessing(false);
      },
      onError: (msg) => {
        setErrorMsg(msg);
        setProcessing(false);
      },
      onDismiss: () => {
        setProcessing(false);
      },
    });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-12">
      {/* Tiers */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {tiers.map((t) => (
          <button
            key={t.amount}
            type="button"
            onClick={() => setSelectedTier(t.amount)}
            className={`rounded-md border p-3 text-center transition ${
              selectedTier === t.amount
                ? "border-gold bg-primary text-primary-foreground shadow-md"
                : "border-border bg-card text-card-foreground hover:bg-secondary"
            }`}
          >
            <div className="font-display text-lg font-bold">₹{t.amount.toLocaleString()}</div>
            <div className="mt-1 text-[11px] leading-tight opacity-90">{t.label}</div>
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-4 rounded-md border-t-4 border-gold bg-card p-6 shadow-temple md:grid-cols-2"
      >
        <label className="text-sm text-maroon">
          Full Name *
          <input
            required
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            className="mt-1 w-full rounded border border-input bg-background px-3 py-2 text-foreground"
          />
        </label>
        <label className="text-sm text-maroon">
          Mobile Number *
          <input
            required
            value={donorPhone}
            onChange={(e) => setDonorPhone(e.target.value)}
            className="mt-1 w-full rounded border border-input bg-background px-3 py-2 text-foreground"
          />
        </label>
        <label className="text-sm text-maroon">
          Email Address
          <input
            type="email"
            value={donorEmail}
            onChange={(e) => setDonorEmail(e.target.value)}
            className="mt-1 w-full rounded border border-input bg-background px-3 py-2 text-foreground"
          />
        </label>
        <label className="text-sm text-maroon">
          Contribution Amount (₹) *
          <input
            required
            type="number"
            min={1}
            value={selectedTier || ""}
            onChange={(e) => setSelectedTier(Number(e.target.value))}
            className="mt-1 w-full rounded border border-input bg-background px-3 py-2 font-bold text-primary"
          />
        </label>
        <label className="text-sm text-maroon md:col-span-2">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span>
              PAN Number {isPanMandatory ? "*" : "(for 80G Tax Exemption Receipt)"}
            </span>
            {isPanMandatory && (
              <span className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                Required for ₹{panThreshold.toLocaleString("en-IN")}+ offering
              </span>
            )}
          </span>
          <input
            required={isPanMandatory}
            maxLength={10}
            value={pan}
            onChange={(e) => setPan(e.target.value.toUpperCase())}
            placeholder="ABCDE1234F"
            className={`mt-1 w-full rounded border bg-background px-3 py-2 text-foreground uppercase ${
              isPanMandatory && !pan.trim() ? "border-amber-500 ring-1 ring-amber-300" : "border-input"
            }`}
          />
        </label>
        <div className="md:col-span-2 flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>
            Secured by Razorpay. All donations are eligible for tax deduction under Section 80G.
          </span>
        </div>
        <button
          type="submit"
          disabled={processing}
          className="btn-saffron md:col-span-2 mt-2 inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {processing && <Loader2 className="h-4 w-4 animate-spin" />}
          {processing
            ? "Opening Razorpay Checkout..."
            : `Proceed to Offer Donation (₹${selectedTier || 0})`}
        </button>
      </form>

      {errorMsg && (
        <div className="mt-4 rounded-md bg-red-50 p-4 text-center text-sm font-semibold text-red-800 border border-red-200">
          {errorMsg}
        </div>
      )}

      {receipt && (
        <div className="mt-6 space-y-4">
          <div className="rounded-md bg-emerald-50 p-4 text-center text-sm font-semibold text-emerald-800 border border-emerald-200 space-y-1">
            <p>
              ✓ Thank you for offering ₹{receipt.donation.amount.toLocaleString("en-IN")} to{" "}
              {receipt.donation.fund}! Receipt No:{" "}
              <span className="font-mono font-bold">{receipt.donation.receiptNo}</span>
            </p>
            {receipt.demoMode && (
              <p className="text-xs font-normal text-emerald-700">
                Recorded in Demo Mode (add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in .env.local to open live Razorpay Checkout).
              </p>
            )}
          </div>
          <HalfA4Receipt receipt={receipt.donation} />
        </div>
      )}

      {/* Bank details */}
      <div className="mt-8 rounded-md bg-secondary/70 p-6 border border-border">
        <h4 className="font-display text-lg text-maroon flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          Direct Bank Transfer / NEFT / RTGS Details
        </h4>
        <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2 text-foreground/85">
          <p>
            <strong>Account Name:</strong> Shree Swami Samarth Maharaj Math Trust
          </p>
          <p>
            <strong>Bank:</strong> State Bank of India, Girgaum Branch
          </p>
          <p>
            <strong>Account Number:</strong> 000000123456789
          </p>
          <p>
            <strong>IFSC Code:</strong> SBIN0000123
          </p>
          <p>
            <strong>UPI ID:</strong> swamibhakti@upi
          </p>
        </div>
      </div>
    </div>
  );
}
