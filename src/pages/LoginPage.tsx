import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shake } from "@/components/Shake";
import { Logo } from "@/components/Logo";
import { ParticlesBackground } from "@/components/ParticlesBackground";
import { loginSchema, type LoginInput } from "@/schemas/auth";
import { useAuth } from "@/hooks/useAuth";
import { sound } from "@/lib/sound";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError(null);
    try {
      await login(values);
      const redirectTo = (location.state as { from?: { pathname?: string } })?.from?.pathname ?? "/";
      navigate(redirectTo, { replace: true });
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Não foi possível entrar. Tente novamente.";
      setServerError(message);
      sound.error();
    }
  };

  const errorTrigger = serverError ?? (Object.keys(errors).length || 0);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-mesh relative overflow-hidden">
      <div className="absolute inset-0">
        <ParticlesBackground />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="w-full max-w-sm relative z-10"
      >
      <Shake trigger={errorTrigger}>
      <Card className="w-full">
        <CardHeader>
          <div className="mb-3">
            <Logo />
          </div>
          <CardTitle>Bem-vindo de volta</CardTitle>
          <CardDescription>Entre para gerenciar seu estoque e vendas.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="voce@empresa.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>
            {serverError && (
              <div className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
                {serverError}
              </div>
            )}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Entrando..." : "Entrar"}
            </Button>
            <div className="text-xs text-muted-foreground pt-2 border-t mt-4">
              <p className="font-medium text-foreground mb-1">Contas de demonstração:</p>
              <p>admin@stockflow.com / admin123</p>
              <p>seller@stockflow.com / seller123</p>
            </div>
          </form>
        </CardContent>
      </Card>
      </Shake>
      </motion.div>
    </div>
  );
}
