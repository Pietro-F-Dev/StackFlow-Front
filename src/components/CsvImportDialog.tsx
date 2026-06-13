import { useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { createProduct } from "@/services/products";
import { parseCsv, parseIntStrict, parseMoneyToCents } from "@/lib/csv";
import { useQueryClient } from "@tanstack/react-query";
import { productsKeys } from "@/hooks/useProducts";
import type { ProductInput } from "@/schemas/product";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
}

interface ParsedRow {
  line: number;
  raw: Record<string, string>;
  input: ProductInput | null;
  errors: string[];
}

const REQUIRED = ["name", "sku", "category", "costprice", "saleprice", "quantity"] as const;
const KEY_ALIASES: Record<string, string> = {
  nome: "name",
  produto: "name",
  categoria: "category",
  custo: "costprice",
  preco: "saleprice",
  preço: "saleprice",
  precovenda: "saleprice",
  precodevenda: "saleprice",
  qtd: "quantity",
  quantidade: "quantity",
  estoque: "quantity",
  minimo: "minstock",
  estoqueminimo: "minstock",
  taxa: "taxcents",
  frete: "shippingcents",
};

function normalizeKey(k: string): string {
  const stripped = k
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");
  return KEY_ALIASES[stripped] ?? stripped;
}

function parseRows(text: string): ParsedRow[] {
  const grid = parseCsv(text);
  if (grid.length < 2) return [];

  const header = grid[0].map(normalizeKey);
  const missing = REQUIRED.filter((r) => !header.includes(r));
  if (missing.length > 0) {
    return [
      {
        line: 1,
        raw: {},
        input: null,
        errors: [`Colunas obrigatórias ausentes: ${missing.join(", ")}`],
      },
    ];
  }

  const rows: ParsedRow[] = [];

  for (let i = 1; i < grid.length; i++) {
    const cells = grid[i];
    const raw: Record<string, string> = {};
    header.forEach((h, idx) => {
      raw[h] = (cells[idx] ?? "").trim();
    });

    const errors: string[] = [];

    const name = raw.name ?? "";
    const sku = raw.sku ?? "";
    const category = raw.category ?? "";
    if (!name) errors.push("nome vazio");
    if (!sku) errors.push("sku vazio");
    if (!category) errors.push("categoria vazia");

    const cost = parseMoneyToCents(raw.costprice ?? "");
    if (cost === null || cost < 0) errors.push("custo inválido");

    const sale = parseMoneyToCents(raw.saleprice ?? "");
    if (sale === null || sale < 0) errors.push("preço inválido");

    const qty = parseIntStrict(raw.quantity ?? "");
    if (qty === null || qty < 0) errors.push("quantidade inválida");

    const minStockRaw = raw.minstock ?? "";
    const minStock = minStockRaw ? parseIntStrict(minStockRaw) : 0;
    if (minStock === null || minStock < 0) errors.push("estoque mínimo inválido");

    const taxRaw = raw.taxcents ?? "";
    const tax = taxRaw ? parseMoneyToCents(taxRaw) : 0;
    if (tax === null) errors.push("taxa inválida");

    const shipRaw = raw.shippingcents ?? "";
    const ship = shipRaw ? parseMoneyToCents(shipRaw) : 0;
    if (ship === null) errors.push("frete inválido");

    const input: ProductInput | null =
      errors.length === 0
        ? {
            name,
            sku,
            category,
            costPrice: cost!,
            salePrice: sale!,
            quantity: qty!,
            minStock: minStock!,
            taxCents: tax!,
            shippingCents: ship!,
          }
        : null;

    rows.push({ line: i + 1, raw, input, errors });
  }

  return rows;
}

const TEMPLATE = [
  "name,sku,category,costPrice,salePrice,quantity,minStock,taxCents,shippingCents",
  "Camiseta Lisa,CAM-LIS-001,Vestuário,1500,2990,20,5,0,0",
  "Caneca Branca,CAN-BRA-001,Acessórios,800,1990,30,10,0,0",
].join("\n");

export function CsvImportDialog({ open, onClose }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, failed: 0 });

  const validRows = useMemo(() => rows.filter((r) => r.input), [rows]);
  const invalidCount = rows.length - validRows.length;
  const headerError = rows.length === 1 && rows[0].line === 1 && !rows[0].input;

  const reset = () => {
    setRows([]);
    setFileName(null);
    setProgress({ done: 0, total: 0, failed: 0 });
    setImporting(false);
  };

  const handleClose = () => {
    if (importing) return;
    reset();
    onClose();
  };

  const handleFile = async (file: File) => {
    setFileName(file.name);
    try {
      const text = await file.text();
      setRows(parseRows(text));
    } catch {
      toast.error("Erro ao ler arquivo");
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const downloadTemplate = () => {
    const blob = new Blob([TEMPLATE], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "produtos-modelo.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const startImport = async () => {
    if (validRows.length === 0) return;
    setImporting(true);
    setProgress({ done: 0, total: validRows.length, failed: 0 });
    let failed = 0;
    for (let i = 0; i < validRows.length; i++) {
      const row = validRows[i];
      try {
        await createProduct(row.input!);
      } catch {
        failed++;
      }
      setProgress({ done: i + 1, total: validRows.length, failed });
    }
    qc.invalidateQueries({ queryKey: productsKeys.all });
    setImporting(false);
    const ok = validRows.length - failed;
    if (failed === 0) {
      toast.success(`${ok} produto(s) importado(s)`);
      reset();
      onClose();
    } else {
      toast.warning(`${ok} importado(s), ${failed} falharam (SKU duplicado?)`);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="size-5" />
            Importar produtos via CSV
          </DialogTitle>
          <DialogDescription>
            Cabeçalho obrigatório:{" "}
            <code className="text-[11px] bg-muted px-1 rounded">
              name, sku, category, costPrice, salePrice, quantity
            </code>
            . Opcionais: <code className="text-[11px]">minStock, taxCents, shippingCents</code>.
            Valores em centavos (ex: 1500 = R$15,00) ou com vírgula (15,00).
          </DialogDescription>
        </DialogHeader>

        {rows.length === 0 ? (
          <div
            onDrop={onDrop}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            className={cn(
              "rounded-lg border-2 border-dashed p-8 text-center transition-colors cursor-pointer",
              dragOver
                ? "border-brand bg-brand/5"
                : "border-muted-foreground/25 hover:border-muted-foreground/50",
            )}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="size-10 mx-auto mb-3 text-muted-foreground" />
            <div className="text-sm font-medium">
              Arraste o CSV aqui ou clique para selecionar
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              UTF-8, separado por vírgula, ponto e vírgula ou tab
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = "";
              }}
            />
            <Button
              type="button"
              variant="link"
              size="sm"
              className="mt-3"
              onClick={(e) => {
                e.stopPropagation();
                downloadTemplate();
              }}
            >
              Baixar modelo
            </Button>
          </div>
        ) : headerError ? (
          <div className="rounded-md border border-destructive/40 bg-destructive/5 p-4 flex gap-3">
            <AlertCircle className="size-5 text-destructive shrink-0 mt-0.5" />
            <div className="space-y-2 flex-1">
              <div className="text-sm font-medium text-destructive">
                Arquivo inválido
              </div>
              <div className="text-xs">{rows[0].errors.join("; ")}</div>
              <Button variant="outline" size="sm" onClick={reset}>
                Escolher outro arquivo
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="text-muted-foreground truncate max-w-[200px]" title={fileName ?? ""}>
                {fileName}
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-3.5" />
                {validRows.length} válido(s)
              </span>
              {invalidCount > 0 && (
                <span className="inline-flex items-center gap-1 text-destructive">
                  <AlertCircle className="size-3.5" />
                  {invalidCount} com erro
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs ml-auto"
                onClick={reset}
                disabled={importing}
              >
                Trocar arquivo
              </Button>
            </div>

            <div className="rounded-md border max-h-64 overflow-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-muted/80 backdrop-blur">
                  <tr>
                    <th className="text-left p-2 w-10">#</th>
                    <th className="text-left p-2">Nome</th>
                    <th className="text-left p-2">SKU</th>
                    <th className="text-left p-2">Categoria</th>
                    <th className="text-right p-2">Preço</th>
                    <th className="text-right p-2">Qtd</th>
                    <th className="text-left p-2 w-40">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr
                      key={r.line}
                      className={cn(
                        "border-t",
                        r.errors.length > 0 && "bg-destructive/5",
                      )}
                    >
                      <td className="p-2 text-muted-foreground tabular-nums">{r.line}</td>
                      <td className="p-2 truncate max-w-[140px]">{r.raw.name}</td>
                      <td className="p-2 font-mono">{r.raw.sku}</td>
                      <td className="p-2 truncate max-w-[100px]">{r.raw.category}</td>
                      <td className="p-2 text-right tabular-nums">{r.raw.saleprice}</td>
                      <td className="p-2 text-right tabular-nums">{r.raw.quantity}</td>
                      <td className="p-2">
                        {r.errors.length === 0 ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-3" /> Pronto
                          </span>
                        ) : (
                          <span className="text-destructive" title={r.errors.join("; ")}>
                            {r.errors.join("; ")}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {importing && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Importando...</span>
                  <span className="tabular-nums">
                    {progress.done} / {progress.total}
                    {progress.failed > 0 && (
                      <span className="text-destructive ml-2">
                        ({progress.failed} falhas)
                      </span>
                    )}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-brand transition-[width] duration-200"
                    style={{
                      width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={handleClose} disabled={importing}>
            {importing ? "Aguarde..." : "Cancelar"}
          </Button>
          {rows.length > 0 && !headerError && (
            <Button
              onClick={startImport}
              disabled={validRows.length === 0 || importing}
            >
              {importing ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Importando...
                </>
              ) : (
                <>Importar {validRows.length} produto(s)</>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
