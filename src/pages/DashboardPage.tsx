import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Presentation,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductThumb } from "@/components/ProductThumb";
import { useMonthlyReport, usePreviousMonthReport } from "@/hooks/useReports";
import { useLowStockProducts, useProductsList } from "@/hooks/useProducts";
import { useSalesList } from "@/hooks/useSales";
import { formatCents } from "@/lib/format";
import { KpiCard } from "./dashboard/KpiCard";
import { MonthlyGoalCard } from "./dashboard/MonthlyGoalCard";
import { ActivityFeed } from "./dashboard/ActivityFeed";
import { StreakCard } from "./dashboard/StreakCard";
import { InsightCard } from "./dashboard/InsightCard";
import { HeatmapCard } from "./dashboard/HeatmapCard";
import { ExportReportMenu } from "./dashboard/ExportReportMenu";
import { PresentationMode } from "./dashboard/PresentationMode";
import { LiveBadge } from "@/components/LiveBadge";
import { useAuth } from "@/hooks/useAuth";

const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const DONUT_COLORS = [
  "var(--color-brand)",
  "#8b5cf6",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#10b981",
];

const currencyFormatter = (v: unknown) =>
  typeof v === "number"
    ? v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    : String(v ?? "");

function greeting(hour: number): string {
  if (hour < 5) return "Boa madrugada";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

function firstName(name: string | undefined): string {
  if (!name) return "";
  return name.trim().split(/\s+/)[0];
}

export default function DashboardPage() {
  const today = new Date();
  const { user } = useAuth();
  const hello = `${greeting(today.getHours())}${firstName(user?.name) ? `, ${firstName(user?.name)}` : ""}`;
  const [{ year, month }, setPeriod] = useState({
    year: today.getFullYear(),
    month: today.getMonth() + 1,
  });

  const {
    data: report,
    isLoading: loadingReport,
    dataUpdatedAt: reportUpdatedAt,
  } = useMonthlyReport(year, month);
  const [presenting, setPresenting] = useState(false);
  const { data: prevReport } = usePreviousMonthReport(year, month);
  const { data: lowStock = [], isLoading: loadingLow } = useLowStockProducts();
  const { data: salesList } = useSalesList({ page: 1, limit: 200 });
  const { data: allProducts } = useProductsList({ page: 1, limit: 50 });

  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth() + 1;
  const todayDay = today.getDate();

  const dailySeries = useMemo(() => {
    if (!report) return [];
    const daysSoFar = report.dailySeries.slice(0, isCurrentMonth ? todayDay : undefined);
    const grossSoFar = daysSoFar.reduce((s, d) => s + d.grossRevenue, 0);
    const avgPerDay = isCurrentMonth ? grossSoFar / Math.max(1, todayDay) : 0;
    return report.dailySeries.map((d, i) => {
      const day = i + 1;
      const isPast = !isCurrentMonth || day <= todayDay;
      const isFuture = isCurrentMonth && day > todayDay;
      return {
        day: String(day).padStart(2, "0"),
        Bruta: isPast ? d.grossRevenue / 100 : null,
        Líquida: isPast ? d.netRevenue / 100 : null,
        Previsto: isFuture ? avgPerDay / 100 : null,
      };
    });
  }, [report, isCurrentMonth, todayDay]);

  const last7Days = useMemo(() => {
    if (!report) return [];
    return report.dailySeries.slice(-7).map((d) => d.grossRevenue);
  }, [report]);

  const last7Net = useMemo(() => {
    if (!report) return [];
    return report.dailySeries.slice(-7).map((d) => d.netRevenue);
  }, [report]);

  const last7Sales = useMemo(() => {
    if (!report) return [];
    return report.dailySeries.slice(-7).map((d) => (d.grossRevenue > 0 ? 1 : 0));
  }, [report]);

  const categoryShare = useMemo(() => {
    if (!salesList || !allProducts) return [];
    const productMap = new Map(allProducts.data.map((p) => [p.id, p]));
    const byCategory = new Map<string, number>();
    salesList.data.forEach((s) =>
      s.items.forEach((i) => {
        const cat = productMap.get(i.productId)?.category ?? "Outros";
        byCategory.set(cat, (byCategory.get(cat) ?? 0) + i.qty * i.unitPrice);
      }),
    );
    return [...byCategory.entries()].map(([name, value]) => ({ name, value: value / 100 }));
  }, [salesList, allProducts]);

  const last90DaysSales = useMemo(() => {
    if (!salesList) return [];
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 90);
    return salesList.data.filter((s) => new Date(s.date).getTime() >= cutoff.getTime());
  }, [salesList]);

  const navMonth = (delta: number) => {
    setPeriod(({ year: y, month: m }) => {
      const next = new Date(y, m - 1 + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() + 1 };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
              {hello}
              <span className="text-brand">.</span>
            </h1>
            <LiveBadge updatedAt={reportUpdatedAt} />
          </div>
          <p className="text-sm text-muted-foreground">Visão geral do período.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPresenting(true)}
            className="hidden sm:inline-flex"
            disabled={!report}
          >
            <Presentation className="size-4" />
            Apresentar
          </Button>
          <ExportReportMenu year={year} month={month} />
          <div className="flex items-center gap-2 bg-card border rounded-lg p-1 shadow-sm">
            <Button variant="ghost" size="icon" className="size-8" onClick={() => navMonth(-1)} aria-label="Mês anterior">
              <ChevronLeft className="size-4" />
            </Button>
            <div className="min-w-[140px] text-center font-medium text-sm">
              {MONTH_NAMES[month - 1]} {year}
            </div>
            <Button variant="ghost" size="icon" className="size-8" onClick={() => navMonth(1)} aria-label="Próximo mês">
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StreakCard sales={salesList?.data ?? []} />
        <InsightCard report={report} previous={prevReport} />
        <MonthlyGoalCard current={report?.grossRevenue ?? 0} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${year}-${month}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <KpiCard
            icon={DollarSign}
            label="Receita bruta"
            value={report?.grossRevenue ?? null}
            previousValue={prevReport?.grossRevenue}
            formatter={formatCents}
            sparklineData={last7Days}
            isLoading={loadingReport}
            accent="brand"
          />
          <KpiCard
            icon={TrendingUp}
            label="Receita líquida"
            value={report?.netRevenue ?? null}
            previousValue={prevReport?.netRevenue}
            formatter={formatCents}
            sparklineData={last7Net}
            isLoading={loadingReport}
            accent="violet"
          />
          <KpiCard
            icon={ShoppingBag}
            label="Vendas"
            value={report?.salesCount ?? null}
            previousValue={prevReport?.salesCount}
            sparklineData={last7Sales}
            isLoading={loadingReport}
            accent="blue"
          />
          <KpiCard
            icon={ShoppingBag}
            label="Itens vendidos"
            value={report?.itemsSold ?? null}
            previousValue={prevReport?.itemsSold}
            isLoading={loadingReport}
            accent="amber"
          />
        </motion.div>
      </AnimatePresence>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base">Receita diária</CardTitle>
          <CardDescription>
            Bruta e líquida ao longo do mês{isCurrentMonth ? " · linha pontilhada = projeção" : ""}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingReport ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={dailySeries} margin={{ left: -10, right: 10, top: 10 }}>
                <defs>
                  <linearGradient id="gross-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-brand)" stopOpacity={0.7} />
                    <stop offset="60%" stopColor="var(--color-brand)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--color-brand)" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="net-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.55} />
                    <stop offset="60%" stopColor="#8b5cf6" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.02} />
                  </linearGradient>
                  <filter id="glow-brand">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  stroke="var(--color-border)"
                  strokeOpacity={0.6}
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                  width={60}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={currencyFormatter}
                  cursor={{
                    stroke: "var(--color-brand)",
                    strokeWidth: 1.5,
                    strokeDasharray: "3 3",
                    strokeOpacity: 0.6,
                  }}
                  contentStyle={{
                    backgroundColor: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 10,
                    fontSize: 12,
                    boxShadow: "0 10px 25px -5px rgb(0 0 0 / 0.18)",
                    padding: "10px 12px",
                  }}
                  labelStyle={{ fontWeight: 600, marginBottom: 4 }}
                />
                <Area
                  type="monotone"
                  dataKey="Bruta"
                  stroke="var(--color-brand)"
                  strokeWidth={3}
                  fill="url(#gross-grad)"
                  connectNulls={false}
                  dot={false}
                  activeDot={{
                    r: 5,
                    fill: "var(--color-brand)",
                    stroke: "var(--color-card)",
                    strokeWidth: 2,
                  }}
                  filter="url(#glow-brand)"
                />
                <Area
                  type="monotone"
                  dataKey="Líquida"
                  stroke="#8b5cf6"
                  strokeWidth={2.5}
                  fill="url(#net-grad)"
                  connectNulls={false}
                  dot={false}
                  activeDot={{
                    r: 5,
                    fill: "#8b5cf6",
                    stroke: "var(--color-card)",
                    strokeWidth: 2,
                  }}
                />
                {isCurrentMonth && (
                  <Line
                    type="monotone"
                    dataKey="Previsto"
                    stroke="var(--color-brand)"
                    strokeDasharray="6 5"
                    strokeWidth={2}
                    strokeOpacity={0.5}
                    dot={false}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <HeatmapCard sales={last90DaysSales} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ActivityFeed />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Por categoria</CardTitle>
            <CardDescription>Distribuição de vendas (R$).</CardDescription>
          </CardHeader>
          <CardContent>
            {categoryShare.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                Sem vendas no período.
              </p>
            ) : (
              <div className="relative">
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={categoryShare}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={100}
                      paddingAngle={4}
                      stroke="var(--color-card)"
                      strokeWidth={3}
                      cornerRadius={4}
                    >
                      {categoryShare.map((_, i) => (
                        <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={currencyFormatter}
                      contentStyle={{
                        backgroundColor: "var(--color-popover)",
                        border: "1px solid var(--color-border)",
                        borderRadius: 10,
                        fontSize: 12,
                        boxShadow: "0 10px 25px -5px rgb(0 0 0 / 0.18)",
                        padding: "10px 12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Total
                  </div>
                  <div className="text-base font-semibold tabular-nums">
                    {currencyFormatter(
                      categoryShare.reduce((s, c) => s + c.value, 0),
                    )}
                  </div>
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 mt-3">
              {categoryShare.map((c, i) => {
                const total = categoryShare.reduce((s, x) => s + x.value, 0);
                const pct = total > 0 ? (c.value / total) * 100 : 0;
                return (
                  <div key={c.name} className="flex items-center gap-2 text-xs">
                    <div
                      className="size-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }}
                    />
                    <span className="truncate flex-1">{c.name}</span>
                    <span className="text-muted-foreground tabular-nums">{pct.toFixed(0)}%</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-500" />
              Estoque baixo
            </CardTitle>
            <CardDescription>Abaixo do mínimo.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {loadingLow ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
            ) : lowStock.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Tudo em níveis adequados.
              </p>
            ) : (
              lowStock.map((p, idx) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                >
                  <Link
                    to="/produtos"
                    className="flex items-center justify-between gap-2 rounded-md border p-3 hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ProductThumb name={p.name} seed={p.sku} size="sm" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{p.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">{p.sku}</div>
                      </div>
                    </div>
                    <Badge variant="warning" className="tabular-nums">
                      {p.quantity}/{p.minStock}
                    </Badge>
                  </Link>
                </motion.div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <PresentationMode
        key={presenting ? "on" : "off"}
        open={presenting}
        onClose={() => setPresenting(false)}
        data={
          report
            ? {
                grossRevenue: report.grossRevenue,
                netRevenue: report.netRevenue,
                salesCount: report.salesCount,
                itemsSold: report.itemsSold,
              }
            : null
        }
        monthLabel={`${MONTH_NAMES[month - 1]} ${year}`}
      />
    </div>
  );
}
