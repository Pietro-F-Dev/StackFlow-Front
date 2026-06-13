import { forwardRef } from "react";
import { formatCents, formatDate } from "@/lib/format";
import type { Sale } from "@/schemas/sale";

interface Props {
  sale: Sale;
}

export const SaleReceipt = forwardRef<HTMLDivElement, Props>(function SaleReceipt(
  { sale },
  ref,
) {
  return (
    <div
      ref={ref}
      className="printable p-8 max-w-md mx-auto font-mono text-black bg-white text-sm"
    >
      <div className="text-center mb-4">
        <h1 className="text-lg font-bold tracking-wider">STOCKFLOW</h1>
        <div className="text-xs">Recibo de venda</div>
      </div>

      <div className="border-t border-b border-dashed border-black/40 py-2 mb-3 text-xs space-y-0.5">
        <div className="flex justify-between">
          <span>Pedido</span>
          <span>#{sale.id}</span>
        </div>
        <div className="flex justify-between">
          <span>Data</span>
          <span>{formatDate(sale.date)}</span>
        </div>
      </div>

      <table className="w-full text-xs mb-3">
        <thead>
          <tr className="border-b border-dashed border-black/40">
            <th className="text-left font-semibold py-1">Item</th>
            <th className="text-right font-semibold py-1">Qtd</th>
            <th className="text-right font-semibold py-1">Total</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((it, i) => (
            <tr key={i} className="align-top">
              <td className="py-1 pr-2">
                <div>{it.name}</div>
                <div className="text-[10px] opacity-70">{formatCents(it.unitPrice)} / un</div>
              </td>
              <td className="text-right py-1 tabular-nums">{it.qty}</td>
              <td className="text-right py-1 tabular-nums">
                {formatCents(it.qty * it.unitPrice)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-dashed border-black/40 pt-2 space-y-1 text-xs">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatCents(sale.grossTotal)}</span>
        </div>
        {sale.discountCents > 0 && (
          <div className="flex justify-between">
            <span>Desconto</span>
            <span className="tabular-nums">−{formatCents(sale.discountCents)}</span>
          </div>
        )}
        {sale.taxCents !== 0 && (
          <div className="flex justify-between">
            <span>Taxa</span>
            <span className="tabular-nums">
              {sale.taxCents > 0 ? "+" : "−"}
              {formatCents(Math.abs(sale.taxCents))}
            </span>
          </div>
        )}
        {sale.shippingCents !== 0 && (
          <div className="flex justify-between">
            <span>Frete</span>
            <span className="tabular-nums">
              {sale.shippingCents > 0 ? "+" : "−"}
              {formatCents(Math.abs(sale.shippingCents))}
            </span>
          </div>
        )}
        <div className="flex justify-between text-xs pt-1">
          <span>Itens</span>
          <span>{sale.items.reduce((s, i) => s + i.qty, 0)}</span>
        </div>
        <div className="flex justify-between font-bold text-base border-t border-dashed border-black/40 pt-1 mt-1">
          <span>TOTAL</span>
          <span>{formatCents(sale.totalPaid)}</span>
        </div>
      </div>

      {sale.notes && (
        <div className="mt-3 text-[11px] border-t border-dashed border-black/40 pt-2">
          <div className="font-semibold">Obs:</div>
          <div className="opacity-80">{sale.notes}</div>
        </div>
      )}

      <div className="text-center text-[10px] mt-6 opacity-70">
        Obrigado pela preferência!
      </div>
    </div>
  );
});
