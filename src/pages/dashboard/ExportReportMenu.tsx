import { useState } from "react";
import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { downloadMonthlyReport, type ReportFormat } from "@/services/reports";

interface Props {
  year: number;
  month: number;
}

export function ExportReportMenu({ year, month }: Props) {
  const [pending, setPending] = useState<ReportFormat | null>(null);

  const handle = async (format: ReportFormat) => {
    setPending(format);
    try {
      await downloadMonthlyReport(year, month, format);
      toast.success(`Relatório ${format.toUpperCase()} baixado.`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Falha ao exportar relatório.";
      toast.error(msg);
    } finally {
      setPending(null);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={!!pending} className="gap-1.5">
          {pending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Download className="size-3.5" />
          )}
          Exportar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onSelect={() => handle("csv")} disabled={!!pending}>
          <FileSpreadsheet className="size-4 text-emerald-600 dark:text-emerald-400" />
          CSV (Excel)
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => handle("pdf")} disabled={!!pending}>
          <FileText className="size-4 text-rose-600 dark:text-rose-400" />
          PDF
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
