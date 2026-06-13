import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, Equal, Plus } from "lucide-react";
import { toast } from "sonner";
import { Shake } from "@/components/Shake";
import { sound } from "@/lib/sound";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { stockMovementInputSchema, type StockMovementInput } from "@/schemas/stock";
import { useCreateMovement, useMovementsList } from "@/hooks/useStock";
import { useProductsList } from "@/hooks/useProducts";
import { formatDate } from "@/lib/format";

const typeLabel: Record<string, string> = {
  in: "Entrada",
  out: "Saída",
  sale: "Venda",
  adjustment: "Ajuste",
};

export default function StockMovementsPage() {
  const [page, setPage] = useState(1);
  const limit = 15;

  const { data: products } = useProductsList({ page: 1, limit: 50 });
  const { data: movements, isLoading } = useMovementsList({ page, limit });
  const createMut = useCreateMovement();

  const productMap = new Map((products?.data ?? []).map((p) => [p.id, p.name]));

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<StockMovementInput>({
    resolver: zodResolver(stockMovementInputSchema),
    defaultValues: { productId: "", type: "in", qty: 0, reason: "" },
  });

  const productId = watch("productId");
  const type = watch("type");

  const onSubmit = async (values: StockMovementInput) => {
    try {
      await createMut.mutateAsync(values);
      toast.success("Movimentação registrada");
      reset({ productId: "", type: "in", qty: 0, reason: "" });
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Erro ao registrar movimentação";
      toast.error(message);
      sound.error();
    }
  };

  const errorCount = Object.keys(errors).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Movimentações de estoque</h1>
        <p className="text-sm text-muted-foreground">
          Entradas e ajustes manuais. Vendas geram movimentações automáticas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Plus className="size-5" />
              Nova movimentação
            </CardTitle>
            <CardDescription>Use ajuste para valores negativos.</CardDescription>
          </CardHeader>
          <CardContent>
            <Shake trigger={errorCount}>
            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="space-y-2">
                <Label>Produto</Label>
                <Select
                  value={productId}
                  onValueChange={(v) => setValue("productId", v, { shouldValidate: true })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um produto" />
                  </SelectTrigger>
                  <SelectContent>
                    {products?.data.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} <span className="text-muted-foreground">({p.quantity})</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.productId && (
                  <p className="text-xs text-destructive">{errors.productId.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select
                  value={type}
                  onValueChange={(v) =>
                    setValue("type", v as "in" | "adjustment", { shouldValidate: true })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in">Entrada</SelectItem>
                    <SelectItem value="adjustment">Ajuste</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="qty">
                  Quantidade {type === "adjustment" && "(negativo para reduzir)"}
                </Label>
                <Input
                  id="qty"
                  type="number"
                  {...register("qty", { valueAsNumber: true })}
                />
                {errors.qty && <p className="text-xs text-destructive">{errors.qty.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Motivo (opcional)</Label>
                <Input id="reason" placeholder="Ex.: Reposição fornecedor X" {...register("reason")} />
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Registrando..." : "Registrar"}
              </Button>
            </form>
            </Shake>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Histórico</CardTitle>
            <CardDescription>Movimentações mais recentes primeiro.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Produto</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="text-right">Qtd.</TableHead>
                  <TableHead>Motivo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 5 }).map((__, j) => (
                        <TableCell key={j}>
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : movements?.data.length === 0 ? (
                  <TableEmpty colSpan={5}>Nenhuma movimentação ainda.</TableEmpty>
                ) : (
                  movements?.data.map((m, idx) => {
                    const variant =
                      m.qty > 0 ? "success" : m.qty < 0 ? "destructive" : "secondary";
                    const Icon = m.qty > 0 ? ArrowUp : m.qty < 0 ? ArrowDown : Equal;
                    return (
                      <motion.tr
                        key={m.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18, delay: Math.min(idx * 0.02, 0.2) }}
                        className="border-b transition-colors hover:bg-muted/50"
                      >
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDate(m.date)}
                        </TableCell>
                        <TableCell className="font-medium">
                          {m.productName ?? productMap.get(m.productId) ?? (
                            <span className="text-muted-foreground text-xs font-mono">
                              {m.productId.slice(-6)}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{typeLabel[m.type]}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          <Badge variant={variant}>
                            <Icon className="size-3" />
                            {Math.abs(m.qty)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {m.reason ?? "—"}
                        </TableCell>
                      </motion.tr>
                    );
                  })
                )}
              </TableBody>
            </Table>

            {movements && movements.totalPages > 1 && (
              <div className="flex items-center justify-between text-sm pt-4">
                <span className="text-muted-foreground">
                  Página {movements.page} de {movements.totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= movements.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Próxima
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
