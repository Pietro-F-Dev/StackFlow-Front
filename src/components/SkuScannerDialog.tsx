import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface BarcodeDetectorLike {
  detect(source: CanvasImageSource): Promise<Array<{ rawValue: string }>>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
  getSupportedFormats?: () => Promise<string[]>;
}

declare global {
  interface Window {
    BarcodeDetector?: BarcodeDetectorCtor;
  }
}

const SUPPORTED_FORMATS = [
  "ean_13",
  "ean_8",
  "code_128",
  "code_39",
  "code_93",
  "upc_a",
  "upc_e",
  "qr_code",
  "itf",
];

interface Props {
  open: boolean;
  onClose: () => void;
  onDetected: (code: string) => void;
}

type Status = "idle" | "starting" | "scanning" | "denied" | "unsupported" | "error";

export function SkuScannerDialog({ open, onClose, onDetected }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const detectorRef = useRef<BarcodeDetectorLike | null>(null);
  const lastDetectedRef = useRef<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    const start = async () => {
      setErrorMsg(null);
      setStatus("starting");
      lastDetectedRef.current = null;

      if (!window.BarcodeDetector) {
        setStatus("unsupported");
        return;
      }

      try {
        detectorRef.current = new window.BarcodeDetector({ formats: SUPPORTED_FORMATS });
      } catch {
        setStatus("unsupported");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        setStatus("scanning");
        scan();
      } catch (err: unknown) {
        const name = (err as { name?: string })?.name ?? "";
        if (name === "NotAllowedError" || name === "SecurityError") {
          setStatus("denied");
        } else {
          setStatus("error");
          setErrorMsg((err as Error)?.message ?? "Erro ao acessar câmera");
        }
      }
    };

    const scan = () => {
      const tick = async () => {
        const video = videoRef.current;
        const detector = detectorRef.current;
        if (!video || !detector || video.readyState < 2) {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }
        try {
          const results = await detector.detect(video);
          if (results.length > 0) {
            const code = results[0].rawValue.trim();
            if (code && code !== lastDetectedRef.current) {
              lastDetectedRef.current = code;
              onDetected(code);
              return;
            }
          }
        } catch {
          /* keep scanning */
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    const videoEl = videoRef.current;
    start();

    return () => {
      cancelled = true;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (videoEl) {
        videoEl.srcObject = null;
      }
      setStatus("idle");
    };
  }, [open, onDetected]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="size-5" />
            Escanear SKU
          </DialogTitle>
          <DialogDescription>
            Aponte a câmera para o código de barras do produto.
          </DialogDescription>
        </DialogHeader>

        <div className="relative aspect-square rounded-lg overflow-hidden bg-black">
          <video
            ref={videoRef}
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-3/4 h-1/3 border-2 border-brand/80 rounded-md shadow-[0_0_0_2000px_rgba(0,0,0,0.35)]">
              <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-3/4 h-px bg-brand-500/80 animate-pulse" />
            </div>
          </div>

          {status === "starting" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-2 bg-black/40">
              <Loader2 className="size-6 animate-spin" />
              <span className="text-xs">Iniciando câmera...</span>
            </div>
          )}

          {status === "denied" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-2 bg-black/60 text-center p-4">
              <CameraOff className="size-8" />
              <div className="text-sm font-medium">Acesso à câmera negado</div>
              <div className="text-xs opacity-80">
                Permita o acesso nas configurações do navegador para escanear.
              </div>
            </div>
          )}

          {status === "unsupported" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-2 bg-black/60 text-center p-4">
              <CameraOff className="size-8" />
              <div className="text-sm font-medium">Scanner indisponível</div>
              <div className="text-xs opacity-80">
                Seu navegador não suporta detecção de código de barras. Tente Chrome ou Edge.
              </div>
            </div>
          )}

          {status === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-2 bg-black/60 text-center p-4">
              <CameraOff className="size-8" />
              <div className="text-sm font-medium">Erro</div>
              <div className="text-xs opacity-80">{errorMsg}</div>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
