import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Compass, Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  const location = useLocation();

  return (
    <div className="relative min-h-[70vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
      <motion.div
        className="absolute -top-24 -left-24 size-96 rounded-full bg-brand/20 blur-3xl pointer-events-none"
        animate={{ x: [0, 30, -20, 0], y: [0, 20, -10, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-24 -right-24 size-96 rounded-full bg-accent-brand/20 blur-3xl pointer-events-none"
        animate={{ x: [0, -30, 20, 0], y: [0, -20, 10, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10"
      >
        <div className="relative inline-block mb-6">
          <motion.div
            className="text-[120px] sm:text-[180px] font-black leading-none tracking-tighter bg-gradient-to-br from-brand via-accent-brand to-brand bg-clip-text text-transparent"
            style={{ backgroundSize: "200% 200%" }}
            animate={{ backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            404
          </motion.div>
          <motion.div
            className="absolute -top-4 -right-6 sm:-right-10"
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="size-14 sm:size-20 rounded-2xl bg-card border shadow-lg flex items-center justify-center">
              <Compass className="size-7 sm:size-10 text-brand" />
            </div>
          </motion.div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-2">
          Página não encontrada
        </h1>
        <p className="text-sm text-muted-foreground max-w-md mb-2">
          A rota{" "}
          <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">
            {location.pathname}
          </code>{" "}
          não existe ou foi movida.
        </p>
        <p className="text-xs text-muted-foreground mb-8">
          Dica:{" "}
          <kbd className="px-1.5 py-0.5 rounded border bg-muted font-mono">Ctrl</kbd>{" "}
          +{" "}
          <kbd className="px-1.5 py-0.5 rounded border bg-muted font-mono">K</kbd>{" "}
          abre a busca global.
        </p>

        <div className="flex flex-wrap gap-2 justify-center">
          <Button asChild>
            <Link to="/">
              <Home className="size-4" />
              Ir ao dashboard
            </Link>
          </Button>
          <Button variant="outline" onClick={() => window.history.back()}>
            <ArrowLeft className="size-4" />
            Voltar
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/produtos">
              <Search className="size-4" />
              Produtos
            </Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
