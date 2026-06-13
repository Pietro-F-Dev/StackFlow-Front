import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, ShieldCheck, User as UserIcon, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Shake } from "@/components/Shake";
import { registerSchema, type RegisterInput, type User } from "@/schemas/auth";
import { registerUser } from "@/services/auth";
import { sound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export default function UsersPage() {
  const [created, setCreated] = useState<User[]>([]);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", role: "seller" },
  });

  const role = watch("role");

  const onSubmit = async (values: RegisterInput) => {
    try {
      const user = await registerUser(values);
      toast.success(`${user.role === "admin" ? "Admin" : "Vendedor"} ${user.name} criado.`);
      setCreated((prev) => [user, ...prev].slice(0, 10));
      reset({ name: "", email: "", password: "", role: "seller" });
    } catch (err: unknown) {
      const resp = (err as { response?: { data?: { error?: string; message?: string } } })
        ?.response?.data;
      if (resp?.error === "EMAIL_TAKEN") {
        toast.error("E-mail já está em uso.");
      } else {
        toast.error(resp?.message ?? "Erro ao criar usuário.");
      }
      sound.error();
    }
  };

  const errorCount = Object.keys(errors).length;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Usuários</h1>
        <p className="text-sm text-muted-foreground">
          Cadastre administradores e vendedores. Cada vendedor pode registrar vendas;
          admins podem gerenciar produtos e estoque.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserPlus className="size-4 text-brand" />
              Novo usuário
            </CardTitle>
            <CardDescription>
              Os dados são criptografados; senha mínima de 8 caracteres.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Shake trigger={errorCount}>
              <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="space-y-2">
                  <Label htmlFor="name">Nome</Label>
                  <Input id="name" placeholder="Maria da Silva" {...register("name")} />
                  {errors.name && (
                    <p className="text-xs text-destructive">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="maria@empresa.com"
                      className="pl-9"
                      {...register("email")}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-destructive">{errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Senha provisória</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Mínimo 8 caracteres"
                      className="pr-9"
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? "Esconder senha" : "Mostrar senha"}
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs text-destructive">{errors.password.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Função</Label>
                  <Select
                    value={role}
                    onValueChange={(v) =>
                      setValue("role", v as "admin" | "seller", { shouldValidate: true })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="seller">
                        <div className="flex items-center gap-2">
                          <UserIcon className="size-3.5" />
                          Vendedor
                        </div>
                      </SelectItem>
                      <SelectItem value="admin">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="size-3.5" />
                          Admin
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {role === "admin"
                      ? "Acesso total: produtos, estoque, vendas, relatórios."
                      : "Pode visualizar produtos e estoque, e registrar vendas."}
                  </p>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Criando..." : "Criar usuário"}
                </Button>
              </form>
            </Shake>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Criados nesta sessão</CardTitle>
            <CardDescription>
              Os últimos 10 usuários criados aparecem aqui. Recarregar a página limpa esta lista.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {created.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-6">
                Nenhum usuário criado ainda.
              </div>
            ) : (
              <div className="space-y-2">
                {created.map((u, i) => (
                  <motion.div
                    key={u.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: i * 0.03 }}
                    className="flex items-center gap-3 rounded-md border p-2.5"
                  >
                    <div className="size-8 rounded-full bg-gradient-to-br from-brand-500 to-accent-brand text-white flex items-center justify-center text-xs font-semibold">
                      {u.name
                        .split(" ")
                        .map((s) => s[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{u.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                    </div>
                    <span
                      className={cn(
                        "text-[10px] font-medium px-2 py-0.5 rounded-full border",
                        u.role === "admin"
                          ? "bg-brand/10 text-brand border-brand/30"
                          : "bg-muted text-muted-foreground border-border",
                      )}
                    >
                      {u.role === "admin" ? "Admin" : "Vendedor"}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
