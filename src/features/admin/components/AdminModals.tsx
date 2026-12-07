import React, { useEffect, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { HalfA4Receipt } from "@/components/HalfA4Receipt";
import { Button } from "@/components/ui/button";
import { startRazorpayPayment } from "@/lib/razorpay";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  ALL_PERMISSIONS,
  AdminRole,
  DEFAULT_DONATION_FUNDS,
  DEFAULT_SEVA_TYPES,
  DonationRecord,
  Permission,
  RoleDefinition,
  SevaTypeItem,
  UtsavItem,
  readImageFileAsDataUrl,
} from "@/lib/adminStore";

type AdminPaymentMode = DonationRecord["mode"] | "Razorpay";

interface NewEntryModalProps {
  open: boolean;
  initialType: "seva" | "donation";
  initialSevaOrFund: string;
  initialAmount: string;
  sevaTypes?: SevaTypeItem[];
  donationFunds?: SevaTypeItem[];
  panThreshold: number;
  siteName: string;
  logoUrl?: string | undefined;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: {
    entryType: "seva" | "donation";
    name: string;
    phone: string;
    sevaOrFund: string;
    amount: number;
    mode: DonationRecord["mode"];
    pan?: string;
  }) => void;
}

export function NewEntryModal({
  open,
  initialType,
  initialSevaOrFund,
  initialAmount,
  sevaTypes = DEFAULT_SEVA_TYPES,
  donationFunds = DEFAULT_DONATION_FUNDS,
  panThreshold,
  siteName,
  logoUrl,
  onOpenChange,
  onSubmit,
}: NewEntryModalProps) {
  const activeSevaTypes = sevaTypes.filter((s) => s.active);
  const activeDonationFunds = donationFunds.filter((f) => f.active);
  const [entryType, setEntryType] = useState<"seva" | "donation">(initialType);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sevaOrFund, setSevaOrFund] = useState(initialSevaOrFund);
  const [amount, setAmount] = useState(initialAmount);
  const [mode, setMode] = useState<"Cash" | "Razorpay">("Cash");
  const [pan, setPan] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (open) {
      setEntryType(initialType);
      setSevaOrFund(initialSevaOrFund);
      setAmount(initialAmount);
      setErrorMsg("");
      setProcessing(false);
    }
  }, [open, initialType, initialSevaOrFund, initialAmount]);

  const numericAmount = Number(amount) || 0;
  const isPanMandatory =
    Number.isFinite(panThreshold) && panThreshold > 0 && numericAmount >= panThreshold;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (numericAmount < 1) {
      setErrorMsg("Please enter a valid amount (minimum ₹1).");
      return;
    }

    const cleanPan = pan.trim().toUpperCase();
    if (isPanMandatory) {
      if (!cleanPan) {
        setErrorMsg(
          `PAN Card number is required for ₹${panThreshold.toLocaleString("en-IN")}+ offerings.`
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

    if (mode === "Razorpay") {
      setProcessing(true);
      await startRazorpayPayment({
        amount: numericAmount,
        fund: (entryType === "donation"
          ? sevaOrFund
          : "General Donation") as DonationRecord["fund"],
        donorName: name.trim(),
        donorPhone: phone.trim() || "+91 98000 00000",
        pan: cleanPan,
        siteName,
        ...(logoUrl ? { logoUrl } : {}),
        onSuccess: () => {
          onSubmit({
            entryType,
            name: name.trim(),
            phone: phone.trim() || "+91 98000 00000",
            sevaOrFund,
            amount: numericAmount,
            mode: "UPI",
            ...(cleanPan ? { pan: cleanPan } : {}),
          });
          setName("");
          setPhone("");
          setPan("");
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
      return;
    }

    onSubmit({
      entryType,
      name: name.trim(),
      phone: phone.trim() || "+91 98000 00000",
      sevaOrFund,
      amount: numericAmount,
      mode: "Cash",
      ...(cleanPan ? { pan: cleanPan } : {}),
    });
    setName("");
    setPhone("");
    setPan("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-t-4 border-t-gold">
        <DialogHeader>
          <DialogTitle className="font-display text-maroon">Quick Temple Entry</DialogTitle>
          <DialogDescription className="text-xs">
            Record a new seva booking or offline/online donation
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-secondary p-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setEntryType("seva");
                setSevaOrFund("Panchamrut Abhishek");
                setAmount("501");
              }}
              className={`rounded py-1.5 font-semibold transition ${
                entryType === "seva" ? "bg-maroon text-gold-foreground" : "text-maroon"
              }`}
            >
              Seva Booking
            </button>
            <button
              type="button"
              onClick={() => {
                setEntryType("donation");
                setSevaOrFund("Nitya Annadan");
                setAmount("1100");
              }}
              className={`rounded py-1.5 font-semibold transition ${
                entryType === "donation" ? "bg-maroon text-gold-foreground" : "text-maroon"
              }`}
            >
              Trust Donation
            </button>
          </div>
          <label className="block text-xs font-semibold text-maroon">
            Devotee / Donor Name *
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shri Ramesh Kulkarni"
              className="mt-1"
            />
          </label>
          <label className="block text-xs font-semibold text-maroon">
            Mobile Number
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98..."
              className="mt-1"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-maroon">
              {entryType === "seva" ? "Seva Type" : "Trust Fund"}
              <select
                value={sevaOrFund}
                onChange={(e) => {
                  const val = e.target.value;
                  setSevaOrFund(val);
                  const list = entryType === "seva" ? activeSevaTypes : activeDonationFunds;
                  const matched = list.find((s) => s.name === val);
                  if (matched) setAmount(String(matched.amount));
                }}
                className="mt-1 w-full rounded-md border border-input bg-background px-2.5 py-2 text-xs"
              >
                {entryType === "seva" ? (
                  activeSevaTypes.map((st) => (
                    <option key={st.id} value={st.name}>
                      {st.name} (₹{st.amount})
                    </option>
                  ))
                ) : (
                  activeDonationFunds.map((f) => (
                    <option key={f.id} value={f.name}>
                      {f.name} (₹{f.amount})
                    </option>
                  ))
                )}
              </select>
            </label>
            <label className="block text-xs font-semibold text-maroon">
              Amount (₹) *
              <Input
                type="number"
                required
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1"
              />
            </label>
          </div>
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-maroon">Payment Method</span>
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-secondary p-1 text-xs">
              <button
                type="button"
                onClick={() => setMode("Cash")}
                className={`rounded py-1.5 font-semibold transition ${
                  mode === "Cash" ? "bg-maroon text-gold-foreground" : "text-maroon"
                }`}
              >
                Cash (Counter)
              </button>
              <button
                type="button"
                onClick={() => setMode("Razorpay")}
                className={`rounded py-1.5 font-semibold transition ${
                  mode === "Razorpay" ? "bg-maroon text-gold-foreground" : "text-maroon"
                }`}
              >
                Razorpay (UPI / Card)
              </button>
            </div>
          </div>
          <label className="block text-xs font-semibold text-maroon">
            <span className="flex items-center justify-between gap-2">
              <span>PAN Card {isPanMandatory ? "*" : "(Optional / 80G)"}</span>
              {isPanMandatory && (
                <span className="rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                  Required ₹{panThreshold.toLocaleString("en-IN")}+
                </span>
              )}
            </span>
            <Input
              required={isPanMandatory}
              maxLength={10}
              value={pan}
              onChange={(e) => setPan(e.target.value.toUpperCase())}
              placeholder="ABCDE1234F"
              className="mt-1 uppercase"
            />
          </label>
          {errorMsg && (
            <p className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-medium text-red-700">
              {errorMsg}
            </p>
          )}
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={processing}
              className="bg-gradient-saffron text-white inline-flex items-center gap-1.5"
            >
              {processing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {mode === "Razorpay" ? "Pay via Razorpay & Save" : "Collect & Save Receipt"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface AddDevoteeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: {
    name: string;
    phone: string;
    city: string;
    gotra: string;
    kuldaivat: string;
  }) => void;
}

export function AddDevoteeModal({ open, onOpenChange, onSubmit }: AddDevoteeModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [gotra, setGotra] = useState("Kashyap");
  const [kuldaivat, setKuldaivat] = useState("Khandoba");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({
      name: name.trim(),
      phone: phone.trim(),
      city: city.trim() || "Mumbai",
      gotra: gotra.trim() || "Kashyap",
      kuldaivat: kuldaivat.trim() || "Khandoba",
    });
    setName("");
    setPhone("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-t-4 border-t-gold">
        <DialogHeader>
          <DialogTitle className="font-display text-maroon">Register Devotee</DialogTitle>
          <DialogDescription className="text-xs">
            Add devotee profile for Sankalpa & Utsav notifications
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs font-semibold text-maroon">
            Full Name *
            <Input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-maroon">
              Phone *
              <Input required value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" />
            </label>
            <label className="block text-xs font-semibold text-maroon">
              City
              <Input value={city} onChange={(e) => setCity(e.target.value)} className="mt-1" />
            </label>
            <label className="block text-xs font-semibold text-maroon">
              Gotra
              <Input value={gotra} onChange={(e) => setGotra(e.target.value)} className="mt-1" />
            </label>
            <label className="block text-xs font-semibold text-maroon">
              Kuldaivat
              <Input value={kuldaivat} onChange={(e) => setKuldaivat(e.target.value)} className="mt-1" />
            </label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-saffron text-white">
              Save Devotee
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface AddUtsavModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: {
    name: string;
    date: string;
    tithi: string;
    timing: string;
    type: UtsavItem["type"];
  }) => void;
}

export function AddUtsavModal({ open, onOpenChange, onSubmit }: AddUtsavModalProps) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [tithi, setTithi] = useState("");
  const [timing, setTiming] = useState("6:00 AM - 9:00 PM");
  const [type, setType] = useState<UtsavItem["type"]>("Major");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), date, tithi, timing, type });
    setName("");
    setDate("");
    setTithi("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-t-4 border-t-gold">
        <DialogHeader>
          <DialogTitle className="font-display text-maroon">Add Utsav Event</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs font-semibold text-maroon">
            Utsav Name *
            <Input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-maroon">
              Date *
              <Input
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="2026-12-25"
                className="mt-1"
              />
            </label>
            <label className="block text-xs font-semibold text-maroon">
              Tithi *
              <Input
                required
                value={tithi}
                onChange={(e) => setTithi(e.target.value)}
                placeholder="Margashirsha"
                className="mt-1"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-maroon">
              Timing
              <Input value={timing} onChange={(e) => setTiming(e.target.value)} className="mt-1" />
            </label>
            <label className="block text-xs font-semibold text-maroon">
              Category
              <select
                value={type}
                onChange={(e) => setType(e.target.value as UtsavItem["type"])}
                className="mt-1 w-full rounded-md border border-input bg-background px-2.5 py-2 text-xs"
              >
                <option value="Major">Major</option>
                <option value="Weekly">Weekly</option>
                <option value="Pournima">Pournima</option>
              </select>
            </label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-saffron text-white">
              Add Utsav
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface AddAdminModalProps {
  open: boolean;
  roles: RoleDefinition[];
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: { name: string; email: string; role: AdminRole }) => void;
}

export function AddAdminModal({ open, roles, onOpenChange, onSubmit }: AddAdminModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("safe-admin");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onSubmit({ name: name.trim(), email: email.trim(), role });
    setName("");
    setEmail("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-t-4 border-t-gold">
        <DialogHeader>
          <DialogTitle className="font-display text-maroon">Add Admin Account</DialogTitle>
          <DialogDescription className="text-xs">
            Assign any role configured by Super Admin
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs font-semibold text-maroon">
            Full Name *
            <Input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
          </label>
          <label className="block text-xs font-semibold text-maroon">
            Email *
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1"
            />
          </label>
          <label className="block text-xs font-semibold text-maroon">
            Assign Role
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className="mt-1 w-full rounded-md border border-input bg-background px-2.5 py-2 text-xs"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-saffron text-white">
              Create Admin
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface CreateRoleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: {
    label: string;
    short: string;
    desc: string;
    permissions: Permission[];
  }) => void;
}

export function CreateRoleModal({ open, onOpenChange, onSubmit }: CreateRoleModalProps) {
  const [label, setLabel] = useState("");
  const [short, setShort] = useState("");
  const [desc, setDesc] = useState("");
  const [perms, setPerms] = useState<Permission[]>(["view_dashboard", "manage_seva"]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    onSubmit({ label, short, desc, permissions: perms });
    setLabel("");
    setShort("");
    setDesc("");
    setPerms(["view_dashboard", "manage_seva"]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg border-t-4 border-t-gold max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-maroon">Create New Admin Role</DialogTitle>
          <DialogDescription className="text-xs">
            Define a custom role (e.g. Priest, Accountant, Gallery Manager) and select permissions
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-maroon">
              Role Name *
              <Input
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Gallery Manager"
                className="mt-1"
              />
            </label>
            <label className="block text-xs font-semibold text-maroon">
              Short Badge
              <Input
                value={short}
                onChange={(e) => setShort(e.target.value)}
                placeholder="e.g. Media"
                className="mt-1"
              />
            </label>
          </div>
          <label className="block text-xs font-semibold text-maroon">
            Description
            <Input
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="What this role can access and manage..."
              className="mt-1"
            />
          </label>
          <div>
            <span className="block text-xs font-semibold text-maroon mb-1.5">
              Select Permissions
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto rounded-md border p-2.5 bg-background">
              {ALL_PERMISSIONS.map((perm) => {
                const checked = perms.includes(perm.id);
                return (
                  <label
                    key={perm.id}
                    className="flex items-center gap-2 rounded px-2 py-1 text-xs cursor-pointer hover:bg-secondary/50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setPerms((prev) =>
                          checked ? prev.filter((p) => p !== perm.id) : [...prev, perm.id]
                        )
                      }
                      className="accent-primary"
                    />
                    <span className="truncate">{perm.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-saffron text-white">
              Create Role
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface AddTrusteeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: { name: string; role: string; img: string }) => void;
}

export function AddTrusteeModal({ open, onOpenChange, onSubmit }: AddTrusteeModalProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("Trustee");
  const [img, setImg] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), role: role.trim() || "Trustee", img });
    setName("");
    setRole("Trustee");
    setImg("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-t-4 border-t-gold">
        <DialogHeader>
          <DialogTitle className="font-display text-maroon">Add Trustee Member</DialogTitle>
          <DialogDescription className="text-xs">
            Upload a trustee photo from your device
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs font-semibold text-maroon">
            Trustee Name *
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shri Rajeshwar Mulekar"
              className="mt-1"
            />
          </label>
          <label className="block text-xs font-semibold text-maroon">
            Role / Designation *
            <Input
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Chairman / Secretary / Trustee"
              className="mt-1"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-dashed border-gold/70 bg-secondary/40 px-3 py-2.5 text-xs font-bold text-maroon hover:bg-secondary transition">
            <Upload className="h-4 w-4 text-primary" />
            <span>Upload Photo from Device</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const dataUrl = await readImageFileAsDataUrl(file);
                setImg(dataUrl);
              }}
            />
          </label>
          {img && (
            <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
              <img src={img} alt="Preview" className="h-10 w-10 rounded-full object-cover border" />
              <span>✓ Photo ready</span>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-saffron text-white">
              Add Trustee
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface ReceiptModalProps {
  receipt: DonationRecord | null;
  onClose: () => void;
}

export function ReceiptModal({ receipt, onClose }: ReceiptModalProps) {
  return (
    <Dialog open={!!receipt} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl border-t-4 border-t-gold max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-maroon">
            Official Trust Receipt (Half-A4 Format)
          </DialogTitle>
          <DialogDescription className="text-xs">
            Shree Akkalkot Swami Samarth Math, Kandewadi, Girgaum — 210mm × 148.5mm Print Slip
          </DialogDescription>
        </DialogHeader>
        {receipt && <HalfA4Receipt receipt={receipt} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
