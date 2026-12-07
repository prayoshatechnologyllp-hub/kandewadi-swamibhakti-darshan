import React, { useState } from "react";
import {
  ArrowUpRight,
  Clock,
  Flame,
  IndianRupee,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DevoteeRecord, SevaBooking, UtsavItem } from "@/lib/adminStore";
import {
  AdminTab,
  dailyAartiSchedule,
  getInitials,
} from "@/features/admin/types";
import { StatusBadge } from "@/features/admin/components/StatusBadge";

const revenueMonthly = [
  { month: "Jun", seva: 145000, donation: 198000, annadan: 82000 },
  { month: "Jul", seva: 192000, donation: 245000, annadan: 115000 },
  { month: "Aug", seva: 168000, donation: 210000, annadan: 94000 },
  { month: "Sep", seva: 184000, donation: 228000, annadan: 102000 },
  { month: "Oct", seva: 215000, donation: 264000, annadan: 121000 },
  { month: "Nov", seva: 238000, donation: 292000, annadan: 136000 },
];

const revenue30d = [
  { month: "Wk 1", seva: 52000, donation: 68000, annadan: 31000 },
  { month: "Wk 2", seva: 61000, donation: 74000, annadan: 35000 },
  { month: "Wk 3", seva: 58000, donation: 71000, annadan: 33000 },
  { month: "Wk 4", seva: 67000, donation: 79000, annadan: 37000 },
];

const categoryData = [
  { name: "Abhishek Seva", value: 164000, pct: 34, color: "#D97706" },
  { name: "Nitya Annadan", value: 136000, pct: 28, color: "#631B17" },
  { name: "Math Jeernodhar", value: 96000, pct: 20, color: "#E6B15C" },
  { name: "Laghurudra", value: 53000, pct: 11, color: "#B45309" },
  { name: "Goshala Seva", value: 33500, pct: 7, color: "#9A3412" },
];

const chartConfig = {
  seva: { label: "Online Seva", color: "#D97706" },
  donation: { label: "Trust Donations", color: "#631B17" },
  annadan: { label: "Annadan Seva", color: "#E6B15C" },
} satisfies ChartConfig;

interface OverviewTabProps {
  period: "30D" | "6M";
  totalDonationSum: number;
  bookings: SevaBooking[];
  filteredBookings: SevaBooking[];
  devotees: DevoteeRecord[];
  utsavs: UtsavItem[];
  onUpdateBookingStatus: (id: string, status: SevaBooking["status"]) => void;
  onNavigateTab: (tab: AdminTab) => void;
}

export function OverviewTab({
  period,
  totalDonationSum,
  bookings,
  filteredBookings,
  devotees,
  utsavs,
  onUpdateBookingStatus,
  onNavigateTab,
}: OverviewTabProps) {
  const [chartType, setChartType] = useState<"area" | "bar">("area");
  const [showDonations, setShowDonations] = useState(true);
  const [showSeva, setShowSeva] = useState(true);

  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const upcomingUtsavs = utsavs;

  return (
    <>
      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="rounded-xl border-border/80 shadow-xs hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Donations & Seva
            </CardTitle>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <IndianRupee className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold text-maroon tabular-nums">
              ₹{totalDonationSum.toLocaleString("en-IN")}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs">
              <span className="inline-flex items-center rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                <ArrowUpRight className="h-3 w-3 mr-0.5" /> +14.2%
              </span>
              <span className="text-muted-foreground">vs last period</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/80 shadow-xs hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Seva Bookings
            </CardTitle>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-maroon/10 text-maroon">
              <Flame className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold text-maroon tabular-nums">
              {bookings.length}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs">
              <span className="inline-flex items-center rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
                {pendingCount} Pending
              </span>
              <span className="text-muted-foreground">Abhishek & Laghurudra</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/80 shadow-xs hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Registered Devotees
            </CardTitle>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Users className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold text-maroon tabular-nums">
              {devotees.length.toLocaleString("en-IN")}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs">
              <span className="inline-flex items-center rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                <ArrowUpRight className="h-3 w-3 mr-0.5" /> +{devotees.length}
              </span>
              <span className="text-muted-foreground">active records</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/80 shadow-xs hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Upcoming Utsavs
            </CardTitle>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-maroon/10 text-maroon">
              <Sparkles className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold text-maroon tabular-nums">
              {upcomingUtsavs.length} Festivals
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs">
              <span className="text-primary font-semibold truncate">
                {upcomingUtsavs[0]?.name || "Thursday Palkhi Sohala"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12 w-full">
        <Card className="lg:col-span-8 min-w-0 overflow-hidden rounded-xl border-border/80 shadow-xs">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-border/60">
            <div>
              <CardTitle className="font-display text-base sm:text-lg text-maroon">
                Seva & Donation Overview
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Monthly comparison of Trust Donations vs Online Seva
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowDonations((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 transition cursor-pointer ${
                    showDonations
                      ? "border-maroon/30 bg-maroon/5 text-maroon font-medium"
                      : "border-border text-muted-foreground opacity-50"
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-[#631B17]" /> Donations
                </button>
                <button
                  type="button"
                  onClick={() => setShowSeva((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 transition cursor-pointer ${
                    showSeva
                      ? "border-primary/30 bg-primary/5 text-maroon font-medium"
                      : "border-border text-muted-foreground opacity-50"
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" /> Online Seva
                </button>
              </div>
              <div className="inline-flex rounded-lg border border-border bg-background p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setChartType("area")}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    chartType === "area"
                      ? "bg-secondary text-maroon font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Area
                </button>
                <button
                  type="button"
                  onClick={() => setChartType("bar")}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    chartType === "bar"
                      ? "bg-secondary text-maroon font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Bar
                </button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <ChartContainer config={chartConfig} className="aspect-auto h-[280px] w-full">
              {chartType === "area" ? (
                <AreaChart
                  data={period === "6M" ? revenueMonthly : revenue30d}
                  margin={{ top: 20, right: 16, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="fillDonation" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#631B17" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#631B17" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="fillSeva" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D97706" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#D97706" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={52}
                    domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.15)]}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  {showDonations && (
                    <Area
                      type="monotone"
                      dataKey="donation"
                      stroke="#631B17"
                      strokeWidth={2.2}
                      fill="url(#fillDonation)"
                    />
                  )}
                  {showSeva && (
                    <Area
                      type="monotone"
                      dataKey="seva"
                      stroke="#D97706"
                      strokeWidth={2.2}
                      fill="url(#fillSeva)"
                    />
                  )}
                </AreaChart>
              ) : (
                <BarChart
                  data={period === "6M" ? revenueMonthly : revenue30d}
                  margin={{ top: 20, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={52}
                    domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.15)]}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  {showDonations && <Bar dataKey="donation" fill="#631B17" radius={[4, 4, 0, 0]} />}
                  {showSeva && <Bar dataKey="seva" fill="#D97706" radius={[4, 4, 0, 0]} />}
                  <Bar dataKey="annadan" fill="#E6B15C" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Category Donut Breakdown */}
        <Card className="lg:col-span-4 min-w-0 overflow-hidden rounded-xl border-border/80 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="font-display text-base sm:text-lg text-maroon">
              Seva Distribution
            </CardTitle>
            <CardDescription className="text-xs">
              Share across temple sevas & trust funds
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="relative h-[180px] w-full flex items-center justify-center">
              <ChartContainer config={chartConfig} className="aspect-auto h-[180px] w-full">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {categoryData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                  Total
                </span>
                <span className="font-display text-base font-bold text-maroon">₹4.82L</span>
              </div>
            </div>

            <div className="space-y-2.5">
              {categoryData.map((c) => (
                <div key={c.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-foreground">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: c.color }}
                      />
                      {c.name}
                    </span>
                    <span className="font-semibold text-maroon tabular-nums">{c.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${c.pct}%`, backgroundColor: c.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid */}
      <div className="grid gap-6 lg:grid-cols-12 w-full">
        <Card className="lg:col-span-8 min-w-0 overflow-hidden rounded-xl border-border/80 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/60">
            <div>
              <CardTitle className="font-display text-base sm:text-lg text-maroon">
                Recent Seva Bookings
              </CardTitle>
              <CardDescription className="text-xs">
                Latest devotee requests and confirmations
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigateTab("seva")}
              className="text-xs text-primary hover:text-maroon"
            >
              View All →
            </Button>
          </CardHeader>
          <CardContent className="pt-3">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-xs">Devotee</TableHead>
                  <TableHead className="text-xs">Seva</TableHead>
                  <TableHead className="text-xs">Amount</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-right text-xs">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.slice(0, 5).map((b) => (
                  <TableRow key={b.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-bold text-maroon">
                          {getInitials(b.devotee)}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {b.devotee}
                          </p>
                          <p className="font-mono text-[10px] text-muted-foreground">{b.id}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{b.sevaType}</TableCell>
                    <TableCell className="text-xs font-semibold tabular-nums">₹{b.amount}</TableCell>
                    <TableCell>
                      <StatusBadge status={b.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      {b.status === "Pending" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onUpdateBookingStatus(b.id, "Confirmed")}
                          className="h-7 px-2.5 text-[11px] border-gold text-maroon hover:bg-gold"
                        >
                          Confirm
                        </Button>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">{b.date}</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Daily Aarti & Quick Actions */}
        <Card className="lg:col-span-4 min-w-0 overflow-hidden rounded-xl border-border/80 shadow-xs flex flex-col justify-between">
          <div>
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="font-display text-base sm:text-lg text-maroon">
                Today's Aarti Routine
              </CardTitle>
              <CardDescription className="text-xs">
                Sanctum schedule & daily operations
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-2.5">
              {dailyAartiSchedule.map((a) => (
                <div
                  key={a.name}
                  className="flex items-center justify-between rounded-lg border border-border/80 bg-background px-3 py-2.5"
                >
                  <div>
                    <p className="text-xs font-bold text-maroon">
                      {a.marathi}{" "}
                      <span className="font-normal text-muted-foreground">({a.name})</span>
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-primary font-medium">
                      <Clock className="h-3 w-3" /> {a.time}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      a.status === "Next"
                        ? "bg-amber-100 text-amber-800"
                        : a.status === "Completed"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {a.status}
                  </span>
                </div>
              ))}
            </CardContent>
          </div>
        </Card>
      </div>
    </>
  );
}
