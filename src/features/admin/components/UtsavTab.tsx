import React from "react";
import { CalendarDays, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UtsavItem } from "@/lib/adminStore";

interface UtsavTabProps {
  utsavs: UtsavItem[];
  onAddUtsav: () => void;
  onDeleteUtsav: (id: string) => void;
  canManage: boolean;
}

export function UtsavTab({
  utsavs,
  onAddUtsav,
  onDeleteUtsav,
  canManage,
}: UtsavTabProps) {
  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={onAddUtsav}
            className="bg-gradient-saffron text-white text-xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Utsav Event
          </Button>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {utsavs.map((u) => (
          <Card key={u.id} className="rounded-xl border-border/80 shadow-xs">
            <CardHeader className="pb-2 flex flex-row items-start justify-between">
              <div>
                <Badge className="bg-maroon text-gold-foreground text-[10px] mb-1.5">
                  {u.type} Utsav
                </Badge>
                <CardTitle className="font-display text-base text-maroon">{u.name}</CardTitle>
              </div>
              <div className="flex items-center gap-1">
                <CalendarDays className="h-5 w-5 text-primary" />
                {canManage && (
                  <button
                    type="button"
                    onClick={() => onDeleteUtsav(u.id)}
                    className="p-1 text-destructive hover:bg-destructive/10 rounded"
                    title="Remove Utsav"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </CardHeader>
            <CardContent className="text-xs space-y-1 text-muted-foreground">
              <p>
                <strong className="text-foreground">Date:</strong> {u.date}
              </p>
              <p>
                <strong className="text-foreground">Tithi:</strong> {u.tithi}
              </p>
              <p>
                <strong className="text-foreground">Timing:</strong> {u.timing}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
