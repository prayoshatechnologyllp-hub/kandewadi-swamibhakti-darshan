import React, { useState } from "react";
import { Plus, Printer, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DonationRecord, SevaTypeItem } from "@/lib/adminStore";

interface DonationsTabProps {
  donations: DonationRecord[];
  donationFunds: SevaTypeItem[];
  onRecordDonation: () => void;
  onDemoPrint: () => void;
  onSelectReceipt: (donation: DonationRecord) => void;
  onAddDonationFund: (item: { name: string; amount: number }) => void;
  onToggleDonationFund: (id: string) => void;
  onDeleteDonationFund: (id: string) => void;
  canDelete: boolean;
}

export function DonationsTab({
  donations,
  donationFunds,
  onRecordDonation,
  onDemoPrint,
  onSelectReceipt,
  onAddDonationFund,
  onToggleDonationFund,
  onDeleteDonationFund,
  canDelete,
}: DonationsTabProps) {
  const [newFundName, setNewFundName] = useState("");
  const [newFundAmount, setNewFundAmount] = useState("1100");

  const handleAddFund = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newFundName.trim();
    const amt = Number(newFundAmount) || 1100;
    if (!clean) return;
    onAddDonationFund({ name: clean, amount: amt });
    setNewFundName("");
    setNewFundAmount("1100");
  };

  return (
    <div className="space-y-4">
      <Card className="rounded-xl border-border/80 shadow-xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="font-display text-base text-maroon">
            Trust Donation Funds (Synced with Trust Donation Form)
          </CardTitle>
          <CardDescription className="text-xs">
            Separate ledger & fund options for Trust Donations (distinct from Seva Bookings)
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          <form onSubmit={handleAddFund} className="flex flex-wrap items-center gap-2">
            <Input
              value={newFundName}
              onChange={(e) => setNewFundName(e.target.value)}
              placeholder="New Trust Fund name (e.g. Vidya Daan Fund)"
              className="h-8 text-xs flex-1 min-w-[200px]"
            />
            <Input
              type="number"
              min={1}
              value={newFundAmount}
              onChange={(e) => setNewFundAmount(e.target.value)}
              placeholder="Default ₹"
              className="h-8 text-xs w-28"
            />
            <Button type="submit" size="sm" className="h-8 bg-maroon text-gold-foreground text-xs">
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Trust Fund
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            {donationFunds.map((f) => (
              <div
                key={f.id}
                className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                  f.active
                    ? "border-gold/60 bg-secondary/50 text-maroon"
                    : "border-border bg-background text-muted-foreground opacity-60"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleDonationFund(f.id)}
                  title="Click to enable/disable fund"
                  className="font-semibold hover:underline cursor-pointer"
                >
                  {f.name} — ₹{f.amount.toLocaleString("en-IN")}
                </button>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => onDeleteDonationFund(f.id)}
                    title="Delete fund"
                    className="text-destructive hover:opacity-80"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl border-border/80 shadow-xs">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/60">
        <div>
          <CardTitle className="font-display text-lg text-maroon">
            Donations & 80G Receipts Ledger
          </CardTitle>
          <CardDescription className="text-xs">
            Trust offerings across Annadan, Jeernodhar, and Goshala funds
          </CardDescription>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Button
            size="sm"
            variant="outline"
            onClick={onDemoPrint}
            className="border-gold text-maroon hover:bg-gold text-xs"
          >
            <Printer className="h-3.5 w-3.5 mr-1" /> Demo Print (Half-A4)
          </Button>
          <Button
            size="sm"
            onClick={onRecordDonation}
            className="bg-maroon text-gold-foreground hover:bg-maroon/90 text-xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Record Donation
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Receipt #</TableHead>
              <TableHead>Donor Name</TableHead>
              <TableHead>Fund</TableHead>
              <TableHead>Mode</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>80G</TableHead>
              <TableHead className="text-right">Receipt</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {donations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-xs text-muted-foreground py-8">
                  No trust donations recorded yet. Click "Record Donation" or receive an online offering.
                </TableCell>
              </TableRow>
            ) : (
              donations.map((d) => (
                <TableRow key={d.receiptNo}>
                  <TableCell className="font-mono text-xs font-bold text-maroon">
                    {d.receiptNo}
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-semibold">{d.donor}</p>
                    <p className="text-[11px] text-muted-foreground">{d.phone}</p>
                  </TableCell>
                  <TableCell className="text-xs">{d.fund}</TableCell>
                  <TableCell className="text-xs">{d.mode}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{d.date}</TableCell>
                  <TableCell className="text-xs font-bold text-maroon tabular-nums">
                    ₹{d.amount.toLocaleString("en-IN")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        d.tax80G
                          ? "border-emerald-300 bg-emerald-50 text-emerald-700 text-[10px]"
                          : "border-stone-200 bg-stone-50 text-stone-500 text-[10px]"
                      }
                    >
                      {d.tax80G ? "80G Issued" : "Standard"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onSelectReceipt(d)}
                      className="h-7 px-2.5 text-[11px] border-gold text-maroon hover:bg-gold"
                    >
                      <Printer className="h-3 w-3 mr-1" /> View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
    </div>
  );
}
