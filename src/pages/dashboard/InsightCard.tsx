import { Lightbulb } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCents } from "@/lib/format";
import type { MonthlyReport } from "@/schemas/report";

interface Props {
  report?: MonthlyReport;
  previous?: MonthlyReport;
}

function buildInsight(report?: MonthlyReport, previous?: MonthlyReport): {
  text: string;
  highlight?: string;
} {
  if (!report) return { text: "Aguardando dados do mês..." };
  if (report.salesCount === 0) {
    return { text: "Nenhuma venda este mês ainda. Que tal registrar a primeira?" };
  }

  const bestDay = report.dailySeries.reduce((best, cur) =>
    cur.grossRevenue > best.grossRevenue ? cur : best,
  );
  const ticket = report.grossRevenue / Math.max(1, report.salesCount);

  if (previous && previous.grossRevenue > 0) {
    const delta = ((report.grossRevenue - previous.grossRevenue) / previous.grossRevenue) * 100;
    if (Math.abs(delta) >= 15) {
      return {
        text: `Sua receita está ${delta > 0 ? "subindo" : "caindo"}: `,
        highlight: `${Math.abs(delta).toFixed(0)}% vs mês anterior`,
      };
    }
  }

  if (bestDay.grossRevenue > 0) {
    return {
      text: `Melhor dia do mês: dia ${bestDay.day} com `,
      highlight: formatCents(bestDay.grossRevenue),
    };
  }

  return {
    text: "Ticket médio do mês: ",
    highlight: formatCents(Math.round(ticket)),
  };
}

export function InsightCard({ report, previous }: Props) {
  const { text, highlight } = buildInsight(report, previous);
  return (
    <Card className="overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-brand-500/10 pointer-events-none" />
      <CardContent className="pt-5 pb-4 relative">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Insight</span>
          <Lightbulb className="size-4 text-violet-500" />
        </div>
        <p className="text-sm leading-relaxed">
          {text}
          {highlight && (
            <span className="font-semibold text-foreground">{highlight}</span>
          )}
        </p>
      </CardContent>
    </Card>
  );
}
