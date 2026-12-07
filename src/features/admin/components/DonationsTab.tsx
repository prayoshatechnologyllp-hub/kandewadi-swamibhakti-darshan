import React from "react";
import { Plus, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { DonationRecord } from "@/lib/adminStore";

interface DonationsTabProps {
  donations: DonationRecord[];
  onRecordDonation: () => void;
  onDemoPrint: () => void;
  onSelectReceipt: (donation: DonationRecord) => void;
}

export function DonationsTab({
  donations,
  onRecordDonation,
  onDemoPrint,
  onSelectReceipt,
}: DonationsTabProps) {
  return (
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
            {donations.map((d) => (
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
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
