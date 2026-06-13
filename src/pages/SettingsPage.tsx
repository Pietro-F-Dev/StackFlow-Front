import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Camera, Check, Loader2, Moon, Palette, Settings as SettingsIcon, Sun, Trash2, User as UserIcon, Volume2, Zap } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/components/ThemeProvider";
import { ACCENT_OPTIONS, useAccent } from "@/components/AccentProvider";
import {
  useDensityPref,
  useReducedMotionPref,
  useSoundPref,
} from "@/hooks/usePreferences";
import { fileToAvatarDataUrl } from "@/lib/image";
import { cn } from "@/lib/utils";
import type { Density } from "@/hooks/usePreferences";
import { AchievementsCard } from "./settings/AchievementsCard";

function initialsOf(name?: string) {
  return (name ?? "?")
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { accent, setAccent } = useAccent();
  const [reducedMotion, setReducedMotion] = useReducedMotionPref();
  const [sound, setSound] = useSoundPref();
  const [density, setDensity] = useDensityPref();
  const location = useLocation();
  const profileRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user?.name ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(user?.avatarUrl);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setAvatarUrl(user.avatarUrl);
    }
  }, [user]);

  useEffect(() => {
    if (location.hash === "#perfil") {
      profileRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [location.hash]);

  const nameChanged = name.trim() !== (user?.name ?? "") && name.trim().length > 0;
  const avatarChanged = (avatarUrl ?? "") !== (user?.avatarUrl ?? "");
  const dirty = nameChanged || avatarChanged;

  const handleFile = async (file: File) => {
    if (file.size > 5_000_000) {
      toast.error("Imagem muito grande (máx. 5MB)");
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao processar imagem");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({
        ...(nameChanged ? { name: name.trim() } : {}),
        ...(avatarChanged ? { avatarUrl: avatarUrl ?? "" } : {}),
      });
      toast.success("Perfil atualizado");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Erro ao atualizar perfil";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setName(user?.name ?? "");
    setAvatarUrl(user?.avatarUrl);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Configurações</h1>
        <p className="text-sm text-muted-foreground">
          Personalize a aparência e o comportamento do app.
        </p>
      </div>

      <Card ref={profileRef} id="perfil">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UserIcon className="size-4 text-brand" />
            Perfil
          </CardTitle>
          <CardDescription>Atualize seu nome e foto.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-5">
            <div className="relative shrink-0">
              <div className="size-20 rounded-full overflow-hidden bg-gradient-to-br from-brand-500 to-accent-brand text-white flex items-center justify-center text-2xl font-semibold ring-2 ring-border">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="size-full object-cover" />
                ) : (
                  initialsOf(name || user?.name)
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                aria-label="Trocar foto"
                className="absolute -bottom-1 -right-1 size-8 rounded-full bg-brand text-brand-foreground border-2 border-background flex items-center justify-center shadow-md hover:scale-105 transition-transform disabled:opacity-60"
              >
                {uploading ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                  e.target.value = "";
                }}
              />
            </div>
            <div className="flex-1 space-y-3">
              <div className="space-y-1">
                <Label htmlFor="profile-name">Nome</Label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  placeholder="Seu nome"
                />
              </div>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl(undefined)}
                  className="text-xs text-muted-foreground hover:text-destructive transition-colors inline-flex items-center gap-1"
                >
                  <Trash2 className="size-3" />
                  Remover foto
                </button>
              )}
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm border-t pt-4">
            <div>
              <dt className="text-xs text-muted-foreground">E-mail</dt>
              <dd className="font-medium break-all">{user?.email ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Função</dt>
              <dd className="font-medium capitalize">
                {user?.role === "admin" ? "Administrador" : "Vendedor"}
              </dd>
            </div>
          </dl>

          {dirty && (
            <div className="flex items-center justify-end gap-2 pt-2 border-t">
              <Button variant="ghost" size="sm" onClick={handleReset} disabled={saving}>
                Cancelar
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving || !name.trim()}>
                {saving ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" /> Salvando...
                  </>
                ) : (
                  "Salvar alterações"
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <AchievementsCard />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Palette className="size-4 text-brand" />
            Cor de destaque
          </CardTitle>
          <CardDescription>
            A cor primária usada nos botões, gráficos e estados ativos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
            {ACCENT_OPTIONS.map((opt) => {
              const active = accent === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAccent(opt.id)}
                  aria-label={`Cor ${opt.label}`}
                  className={cn(
                    "group relative flex flex-col items-center gap-1.5 rounded-lg border p-2.5 transition-all overflow-hidden",
                    active
                      ? "border-brand ring-2 ring-brand/30 shadow-md"
                      : "hover:border-brand/40 hover:-translate-y-0.5 hover:shadow-sm",
                  )}
                >
                  <div
                    className="size-11 rounded-full shadow-sm ring-1 ring-black/5 dark:ring-white/10 transition-transform group-hover:scale-105"
                    style={{ background: opt.swatch }}
                  />
                  <span className="text-[11px] font-medium leading-tight">{opt.label}</span>
                  {active && (
                    <Check className="absolute top-1.5 right-1.5 size-3.5 text-brand" />
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <SettingsIcon className="size-4 text-brand" />
            Aparência
          </CardTitle>
          <CardDescription>Tema e densidade da interface.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="text-sm font-medium mb-2">Tema</div>
            <div className="flex gap-2 flex-wrap">
              {(
                [
                  { id: "light", label: "Claro", Icon: Sun },
                  { id: "dark", label: "Escuro", Icon: Moon },
                  { id: "system", label: "Sistema", Icon: SettingsIcon },
                ] as const
              ).map(({ id, label, Icon }) => (
                <Button
                  key={id}
                  variant={theme === id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme(id)}
                >
                  <Icon className="size-3.5" />
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-sm font-medium mb-2">Densidade</div>
            <div className="flex gap-2 flex-wrap">
              {(
                [
                  { id: "compact", label: "Compacta" },
                  { id: "normal", label: "Normal" },
                  { id: "cozy", label: "Confortável" },
                ] as { id: Density; label: string }[]
              ).map((d) => (
                <Button
                  key={d.id}
                  variant={density === d.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDensity(d.id)}
                >
                  {d.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Zap className="size-4 text-brand" />
            Acessibilidade e feedback
          </CardTitle>
          <CardDescription>
            Reduza animações ou ative sons sutis nas ações.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <SwitchRow
            label="Reduzir animações"
            description="Desativa animações longas e transições. Respeita preferência do sistema."
            checked={reducedMotion}
            onChange={setReducedMotion}
            Icon={Zap}
          />
          <SwitchRow
            label="Sons sutis"
            description="Pequenos efeitos sonoros ao adicionar itens, confirmar vendas e erros."
            checked={sound}
            onChange={setSound}
            Icon={Volume2}
          />
        </CardContent>
      </Card>
    </div>
  );
}

interface SwitchRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  Icon: typeof Zap;
}

function SwitchRow({ label, description, checked, onChange, Icon }: SwitchRowProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full flex items-start gap-3 rounded-md border p-3 text-left hover:border-brand/40 transition-colors"
    >
      <div
        className={cn(
          "size-8 rounded-md flex items-center justify-center shrink-0 transition-colors",
          checked ? "bg-brand/15 text-brand" : "bg-muted text-muted-foreground",
        )}
      >
        <Icon className="size-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{description}</div>
      </div>
      <div
        className={cn(
          "shrink-0 mt-0.5 size-5 rounded-full border-2 flex items-center justify-center transition-all",
          checked
            ? "border-brand bg-brand"
            : "border-input bg-transparent",
        )}
      >
        {checked && <Check className="size-3 text-brand-foreground" />}
      </div>
    </button>
  );
}
