import React from "react";
import { Trash2 } from "lucide-react";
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
import { SevaBooking } from "@/lib/adminStore";
import { StatusBadge } from "@/features/admin/components/StatusBadge";

interface SevaBookingsTabProps {
  bookings: SevaBooking[];
  bookingFilter: "All" | "Pending" | "Confirmed" | "Completed";
  onFilterChange: (filter: "All" | "Pending" | "Confirmed" | "Completed") => void;
  onUpdateStatus: (id: string, status: SevaBooking["status"]) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
}

export function SevaBookingsTab({
  bookings,
  bookingFilter,
  onFilterChange,
  onUpdateStatus,
  onDelete,
  canDelete,
}: SevaBookingsTabProps) {
  return (
    <Card className="rounded-xl border-border/80 shadow-xs">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/60">
        <div>
          <CardTitle className="font-display text-lg text-maroon">All Seva Bookings</CardTitle>
          <CardDescription className="text-xs">
            Manage Abhishek, Laghurudra, Annadan, and Goshala slots
          </CardDescription>
        </div>
        <div className="flex flex-wrap gap-1.5">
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
  );
}
