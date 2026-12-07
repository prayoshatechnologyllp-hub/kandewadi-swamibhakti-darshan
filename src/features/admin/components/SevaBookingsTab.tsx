import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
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
import { SevaBooking, SevaTypeItem } from "@/lib/adminStore";
import { StatusBadge } from "@/features/admin/components/StatusBadge";

interface SevaBookingsTabProps {
  bookings: SevaBooking[];
  sevaTypes: SevaTypeItem[];
  bookingFilter: "All" | "Pending" | "Confirmed" | "Completed";
  onFilterChange: (filter: "All" | "Pending" | "Confirmed" | "Completed") => void;
  onUpdateStatus: (id: string, status: SevaBooking["status"]) => void;
  onDelete: (id: string) => void;
  onNewSevaBooking: () => void;
  onAddSevaType: (item: { name: string; amount: number }) => void;
  onToggleSevaType: (id: string) => void;
  onDeleteSevaType: (id: string) => void;
  canDelete: boolean;
}

export function SevaBookingsTab({
  bookings,
  sevaTypes,
  bookingFilter,
  onFilterChange,
  onUpdateStatus,
  onDelete,
  onNewSevaBooking,
  onAddSevaType,
  onToggleSevaType,
  onDeleteSevaType,
  canDelete,
}: SevaBookingsTabProps) {
  const [newSevaName, setNewSevaName] = useState("");
  const [newSevaAmount, setNewSevaAmount] = useState("501");

  const handleAddSeva = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSevaName.trim();
    const amt = Number(newSevaAmount) || 501;
    if (!clean) return;
    onAddSevaType({ name: clean, amount: amt });
    setNewSevaName("");
    setNewSevaAmount("501");
  };

  return (
    <div className="space-y-4">
      <Card className="rounded-xl border-border/80 shadow-xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="font-display text-base text-maroon">
            Seva Types (Synced with Online Forms & Quick Entry)
          </CardTitle>
          <CardDescription className="text-xs">
            Add or manage seva options shown in /seva/abhishek and Admin Quick Entry
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          <form onSubmit={handleAddSeva} className="flex flex-wrap items-center gap-2">
            <Input
              value={newSevaName}
              onChange={(e) => setNewSevaName(e.target.value)}
              placeholder="New Seva Type name (e.g. Satyanarayan Puja)"
              className="h-8 text-xs flex-1 min-w-[200px]"
            />
            <Input
              type="number"
              min={1}
              value={newSevaAmount}
              onChange={(e) => setNewSevaAmount(e.target.value)}
              placeholder="Amount ₹"
              className="h-8 text-xs w-28"
            />
            <Button type="submit" size="sm" className="h-8 bg-gradient-saffron text-white text-xs">
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Seva Type
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            {sevaTypes.map((st) => (
              <div
                key={st.id}
                className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                  st.active
                    ? "border-gold/60 bg-secondary/50 text-maroon"
                    : "border-border bg-background text-muted-foreground opacity-60"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleSevaType(st.id)}
                  title="Click to enable/disable in forms"
                  className="font-semibold hover:underline cursor-pointer"
                >
                  {st.name} — ₹{st.amount.toLocaleString("en-IN")}
                </button>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => onDeleteSevaType(st.id)}
                    title="Delete seva type"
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
          <CardTitle className="font-display text-lg text-maroon">All Seva Bookings</CardTitle>
          <CardDescription className="text-xs">
            Manage Abhishek, Laghurudra, Annadan, and Goshala slots
          </CardDescription>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(["All", "Pending", "Confirmed", "Completed"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => onFilterChange(status)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                bookingFilter === status
                  ? "bg-maroon text-gold-foreground"
                  : "bg-secondary text-maroon hover:bg-gold/30"
              }`}
            >
              {status}
            </button>
          ))}
          <Button
            size="sm"
            onClick={onNewSevaBooking}
            className="bg-gradient-saffron text-white text-xs ml-1"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> New Seva Booking
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Devotee & Phone</TableHead>
              <TableHead>Gotra</TableHead>
              <TableHead>Seva Type</TableHead>
              <TableHead>Date & Slot</TableHead>
              <TableHead>Dakshina</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Manage</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-mono text-xs font-bold text-maroon">{b.id}</TableCell>
                <TableCell>
                  <p className="text-xs font-semibold">{b.devotee}</p>
                  <p className="text-[11px] text-muted-foreground">{b.phone}</p>
                </TableCell>
                <TableCell className="text-xs">{b.gotra}</TableCell>
                <TableCell className="text-xs font-medium text-maroon">{b.sevaType}</TableCell>
                <TableCell className="text-xs">
                  {b.date} • {b.slot}
                </TableCell>
                <TableCell className="text-xs font-bold tabular-nums">₹{b.amount}</TableCell>
                <TableCell>
                  <StatusBadge status={b.status} />
                </TableCell>
                <TableCell className="text-right space-x-1.5">
                  {b.status === "Pending" && (
                    <Button
                      size="sm"
                      onClick={() => onUpdateStatus(b.id, "Confirmed")}
                      className="h-7 bg-gradient-saffron text-white text-[11px]"
                    >
                      Approve
                    </Button>
                  )}
                  {b.status === "Confirmed" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onUpdateStatus(b.id, "Completed")}
                      className="h-7 border-emerald-500 text-emerald-700 hover:bg-emerald-50 text-[11px]"
                    >
                      Mark Done
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDelete(b.id)}
                      className="h-7 px-2 text-destructive hover:bg-destructive/10"
                      title="Delete booking"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
    </div>
  );
}
