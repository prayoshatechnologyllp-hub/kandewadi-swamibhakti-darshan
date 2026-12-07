import React from "react";
import { Plus } from "lucide-react";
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
import { DevoteeRecord } from "@/lib/adminStore";

interface DevoteesTabProps {
  devotees: DevoteeRecord[];
  onAddDevotee: () => void;
}

export function DevoteesTab({ devotees, onAddDevotee }: DevoteesTabProps) {
  return (
    <Card className="rounded-xl border-border/80 shadow-xs">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/60">
        <div>
          <CardTitle className="font-display text-lg text-maroon">
            Registered Devotees Directory
          </CardTitle>
          <CardDescription className="text-xs">
            Devotees registered for Sankalpa, Prasad, and Utsav alerts
          </CardDescription>
        </div>
        <Button
          size="sm"
          onClick={onAddDevotee}
          className="bg-gradient-saffron text-white text-xs self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5 mr-1" /> Add Devotee
        </Button>
      </CardHeader>
      <CardContent className="pt-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Gotra / Kuldaivat</TableHead>
              <TableHead>Sevas</TableHead>
              <TableHead>Registered</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {devotees.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-mono text-xs font-bold text-maroon">{d.id}</TableCell>
                <TableCell className="text-xs font-semibold">{d.name}</TableCell>
                <TableCell className="text-xs">{d.phone}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{d.city}</TableCell>
                <TableCell className="text-xs">
                  {d.gotra} • {d.kuldaivat}
                </TableCell>
                <TableCell>
                  <Badge className="bg-secondary text-maroon hover:bg-secondary text-[10px]">
                    {d.totalSevas} Sevas
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{d.joined}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
