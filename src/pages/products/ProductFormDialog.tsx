import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoneyInput } from "@/components/ui/money-input";
import { Shake } from "@/components/Shake";
import { sound } from "@/lib/sound";
import { productInputSchema, type Product, type ProductInput } from "@/schemas/product";
import { useCreateProduct, useUpdateProduct } from "@/hooks/useProducts";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
}

export function ProductFormDialog({ open, onOpenChange, product }: Props) {
  const isEdit = !!product;
  const createMut = useCreateProduct();
  const updateMut = useUpdateProduct();

  const {
    register,
    handleSubmit,
    reset,
    control: _control,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput>({
    resolver: zodResolver(productInputSchema),
    defaultValues: {
      name: "",
      sku: "",
      category: "",
      costPrice: 0,
      salePrice: 0,
      taxCents: 0,
      shippingCents: 0,
      quantity: 0,
      minStock: 0,
    },
  });
  void _control;

  useEffect(() => {
    if (open) {
      if (product) {
        reset({
          name: product.name,
          sku: product.sku,
          category: product.category,
          costPrice: product.costPrice,
          salePrice: product.salePrice,
          taxCents: product.taxCents ?? 0,
          shippingCents: product.shippingCents ?? 0,
          quantity: product.quantity,
          minStock: product.minStock,
        });
      } else {
        reset({
          name: "",
          sku: "",
          category: "",
          costPrice: 0,
          salePrice: 0,
          taxCents: 0,
          shippingCents: 0,
          quantity: 0,
          minStock: 0,
        });
      }
    }
  }, [open, product, reset]);

  const onSubmit = async (values: ProductInput) => {
    try {
      if (isEdit && product) {
        await updateMut.mutateAsync({ id: product.id, input: values });
        toast.success("Produto atualizado");
      } else {
        await createMut.mutateAsync(values);
        toast.success("Produto criado");
      }
      onOpenChange(false);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Erro ao salvar";
      toast.error(message);
      sound.error();
    }
  };

  const errorCount = Object.keys(errors).length;

  const costPrice = watch("costPrice");
  const salePrice = watch("salePrice");
  const taxCents = watch("taxCents");
  const shippingCents = watch("shippingCents");
  const quantity = watch("quantity");
  const minStock = watch("minStock");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar produto" : "Novo produto"}</DialogTitle>
          <DialogDescription>
            Preços e quantidades são armazenados em centavos (inteiros).
          </DialogDescription>
        </DialogHeader>
        <Shake trigger={errorCount}>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="sku">SKU</Label>
              <Input id="sku" placeholder="CAM-BAS-PRETA" {...register("sku")} />
              {errors.sku && <p className="text-xs text-destructive">{errors.sku.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Categoria</Label>
              <Input id="category" {...register("category")} />
              {errors.category && (
                <p className="text-xs text-destructive">{errors.category.message}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Custo</Label>
              <MoneyInput
                value={costPrice}
                onChange={(v) => setValue("costPrice", v, { shouldValidate: true })}
              />
            </div>
            <div className="space-y-2">
              <Label>Preço de venda</Label>
              <MoneyInput
                value={salePrice}
                onChange={(v) => setValue("salePrice", v, { shouldValidate: true })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Frete (padrão)</Label>
              <MoneyInput
                value={shippingCents}
                onChange={(v) => setValue("shippingCents", v, { shouldValidate: true })}
                allowNegative
              />
            </div>
            <div className="space-y-2">
              <Label>Taxa (padrão)</Label>
              <MoneyInput
                value={taxCents}
                onChange={(v) => setValue("taxCents", v, { shouldValidate: true })}
                allowNegative
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantidade</Label>
              <Input
                id="quantity"
                type="number"
                min={0}
                value={quantity}
                onChange={(e) =>
                  setValue("quantity", parseInt(e.target.value || "0", 10), {
                    shouldValidate: true,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minStock">Estoque mínimo</Label>
              <Input
                id="minStock"
                type="number"
                min={0}
                value={minStock}
                onChange={(e) =>
                  setValue("minStock", parseInt(e.target.value || "0", 10), {
                    shouldValidate: true,
                  })
                }
              />
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Salvando..." : isEdit ? "Salvar" : "Criar"}
            </Button>
          </DialogFooter>
        </form>
        </Shake>
      </DialogContent>
    </Dialog>
  );
}
