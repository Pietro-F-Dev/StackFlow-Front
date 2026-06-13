import { useState } from "react";
import { createPortal } from "react-dom";
import { Ban, FileDown, XCircle } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useCancelSale, useSale } from "@/hooks/useSales";
import { useAuth } from "@/hooks/useAuth";
import { formatCents, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SaleReceipt } from "./SaleReceipt";

interface Props {
  saleId: string | null;
  onClose: () => void;
}

interface LineProps {
  label: string;
  value: number;
  emphasis?: "discount" | "tax" | "shipping" | "neutral" | "profit";
}

function Line({ label, value, emphasis = "neutral" }: LineProps) {
  const isNegative =
    emphasis === "discount" ? true : emphasis === "tax" || emphasis === "shipping" ? value < 0 : false;
  const sign =
    emphasis === "discount" || isNegative
      ? "−"
      : emphasis === "tax" || emphasis === "shipping"
        ? "+"
        : "";
  const color =
    emphasis === "discount"
      ? "text-rose-600 dark:text-rose-400"
      : emphasis === "tax"
        ? isNegative
          ? "text-rose-600 dark:text-rose-400"
          : "text-amber-700 dark:text-amber-400"
        : emphasis === "shipping"
          ? isNegative
            ? "text-rose-600 dark:text-rose-400"
            : "text-blue-600 dark:text-blue-400"
          : emphasis === "profit"
            ? value > 0
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-muted-foreground"
            : "";
  return (
    <div className={cn("flex justify-between text-sm", color)}>
      <span className={emphasis === "neutral" ? "text-muted-foreground" : ""}>{label}</span>
      <span className="font-medium tabular-nums">
        {sign}
        {formatCents(Math.abs(value))}
      </span>
    </div>
  );
}

export function SaleDetailDialog({ saleId, onClose }: Props) {
  const { data: sale, isLoading } = useSale(saleId);
  const cancelMut = useCancelSale();
  const { user } = useAuth();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [reason, setReason] = useState("");

  const handlePrint = () => {
    window.print();
  };

  const canCancel = !!sale && !sale.cancelledAt && (user?.role === "admin" || sale.userId === user?.id);

  const handleCancelConfirm = async () => {
    if (!sale || !reason.trim()) return;
    try {
      await cancelMut.mutateAsync({ id: sale.id, reason: reason.trim() });
      toast.success("Venda cancelada e estoque restituído");
      setConfirmingCancel(false);
      setReason("");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Erro ao cancelar venda";
      toast.error(msg);
    }
  };

  return (
    <Dialog open={!!saleId} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Venda
            {sale?.cancelledAt && (
              <Badge variant="destructive" className="gap-1">
                <Ban className="size-3" /> Cancelada
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            {sale ? formatDate(sale.date) : "Carregando..."}
          </DialogDescription>
        </DialogHeader>
        {isLoading || !sale ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div className="space-y-2">
                {sale.items.map((it, i) => (
                  <div
                    key={i}
                    className="flex items-start justify-between border-b last:border-0 py-2 gap-3"
                  >
                    <div>
                      <div className="font-medium text-sm">{it.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {it.qty} × {formatCents(it.unitPrice)}{" "}
                        <span className="opacity-70">
                          (custo {formatCents(it.unitCost)})
                        </span>
                      </div>
                    </div>
                    <div className="text-sm font-medium whitespace-nowrap tabular-nums">
                      {formatCents(it.qty * it.unitPrice)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1 pt-2 border-t">
                <Line label="Subtotal" value={sale.grossTotal} />
                {sale.discountCents > 0 && (
                  <Line label="Desconto" value={sale.discountCents} emphasis="discount" />
                )}
                {sale.taxCents !== 0 && (
                  <Line label="Taxa" value={sale.taxCents} emphasis="tax" />
                )}
                {sale.shippingCents !== 0 && (
                  <Line label="Frete" value={sale.shippingCents} emphasis="shipping" />
                )}
                <div className="flex justify-between text-base font-semibold pt-2 border-t mt-2">
                  <span>Total pago</span>
                  <span className="tabular-nums">{formatCents(sale.totalPaid)}</span>
                </div>
                <Line label="Lucro" value={sale.netTotal} emphasis="profit" />
              </div>

              {sale.notes && (
                <div className="rounded-md bg-muted/50 border px-3 py-2 text-xs">
                  <div className="text-muted-foreground mb-0.5 font-medium">Notas</div>
                  <div>{sale.notes}</div>
                </div>
              )}

              {sale.cancelledAt && (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                  <div className="font-medium mb-0.5 flex items-center gap-1">
                    <XCircle className="size-3.5" /> Cancelada em {formatDate(sale.cancelledAt)}
                  </div>
                  {sale.cancellationReason && (
                    <div className="opacity-90">Motivo: {sale.cancellationReason}</div>
                  )}
                </div>
              )}
            </div>

            {confirmingCancel ? (
              <div className="space-y-2 border-t pt-3">
                <Label htmlFor="cancel-reason" className="text-sm">
                  Motivo do cancelamento
                </Label>
                <Input
                  id="cancel-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ex.: cliente devolveu o produto"
                  autoFocus
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground">
                  O estoque dos itens será restituído automaticamente.
                </p>
                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setConfirmingCancel(false);
                      setReason("");
                    }}
                    disabled={cancelMut.isPending}
                  >
                    Voltar
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleCancelConfirm}
                    disabled={cancelMut.isPending || !reason.trim()}
                  >
                    {cancelMut.isPending ? "Cancelando..." : "Confirmar cancelamento"}
                  </Button>
                </div>
              </div>
            ) : (
              <DialogFooter className="sm:justify-between gap-2">
                {canCancel ? (
                  <Button
                    variant="ghost"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => setConfirmingCancel(true)}
                  >
                    <Ban className="size-4" />
                    Cancelar venda
                  </Button>
                ) : (
                  <span />
                )}
                <Button variant="outline" onClick={handlePrint}>
                  <FileDown className="size-4" />
                  Recibo (PDF)
                </Button>
              </DialogFooter>
            )}

          </>
        )}
      </DialogContent>
      {sale &&
        createPortal(
          <div className="hidden print:block">
            <SaleReceipt sale={sale} />
          </div>,
          document.body,
        )}
    </Dialog>
  );
}
