import { useRef } from "react";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { fireConfetti } from "@/lib/confetti";
import { sound } from "@/lib/sound";

const CLICK_WINDOW_MS = 1500;
const CLICKS_TO_UNLOCK = 5;
const STORAGE_KEY = "stockflow.easterEgg.foundAt";

export function Logo({ className, withText = true }: { className?: string; withText?: boolean }) {
  const clicksRef = useRef<number[]>([]);

  const handleClick = () => {
    const now = Date.now();
    clicksRef.current = [...clicksRef.current, now].filter(
      (t) => now - t < CLICK_WINDOW_MS,
    );
    if (clicksRef.current.length >= CLICKS_TO_UNLOCK) {
      clicksRef.current = [];
      const previouslyFound = !!localStorage.getItem(STORAGE_KEY);
      localStorage.setItem(STORAGE_KEY, new Date().toISOString());
      fireConfetti();
      sound.success();
      toast.success(
        previouslyFound
          ? "Easter egg encontrado de novo!"
          : "Você encontrou um easter egg!",
        {
          description: previouslyFound
            ? "Obrigado por brincar com a aplicação."
            : "Construído com cuidado em cada detalhe.",
          icon: <Sparkles className="size-4 text-yellow-500" />,
          duration: 4000,
        },
      );
    }
  };

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <button
        type="button"
        onClick={handleClick}
        aria-label="StockFlow"
        className="relative size-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-brand shadow-md overflow-hidden flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 7l9-4 9 4-9 4-9-4z" />
          <path d="M3 12l9 4 9-4" />
          <path d="M3 17l9 4 9-4" />
        </svg>
      </button>
      {withText && (
        <div className="leading-tight">
          <div className="font-semibold tracking-tight">StockFlow</div>
        </div>
      )}
    </div>
  );
}
