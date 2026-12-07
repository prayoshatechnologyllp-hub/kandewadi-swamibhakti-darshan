import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TrusteeItem } from "@/lib/adminStore";

interface TrusteesTabProps {
  trusteeList: TrusteeItem[];
  onAddTrustee: () => void;
  onDeleteTrustee: (id: string) => void;
  canDelete: boolean;
}

export function TrusteesTab({
  trusteeList,
  onAddTrustee,
  onDeleteTrustee,
  canDelete,
}: TrusteesTabProps) {
  return (
    <Card className="rounded-xl border-border/80 shadow-xs">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/60">
        <div>
          <CardTitle className="font-display text-lg text-maroon">
            Board of Trustees ({trusteeList.length})
          </CardTitle>
          <CardDescription className="text-xs">
            Manage temple trust members with image upload support
          </CardDescription>
        </div>
        <Button
          size="sm"
          onClick={onAddTrustee}
          className="bg-gradient-saffron text-white text-xs self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5 mr-1" /> Add Trustee
        </Button>
      </CardHeader>
      <CardContent className="pt-5 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {trusteeList.map((t) => (
          <div
            key={t.id}
            className="flex flex-col items-center rounded-xl border border-border bg-background p-4 text-center relative group"
          >
            {canDelete && (
              <button
                type="button"
                onClick={() => onDeleteTrustee(t.id)}
                className="absolute right-2 top-2 rounded-md p-1 text-destructive opacity-0 group-hover:opacity-100 hover:bg-destructive/10 transition"
                title="Remove trustee"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <img
              src={t.img}
              alt={t.name}
              className="h-20 w-20 rounded-full border-2 border-gold object-cover"
            />
            <p className="mt-3 font-heading text-xs font-bold text-maroon">{t.name}</p>
            <span className="mt-1 rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-medium text-primary">
              {t.role}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
