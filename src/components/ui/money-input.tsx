import * as React from "react";
import { Input } from "@/components/ui/input";

interface MoneyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  value: number;
  onChange: (cents: number) => void;
  allowNegative?: boolean;
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const MoneyInput = React.forwardRef<HTMLInputElement, MoneyInputProps>(
  ({ value, onChange, allowNegative = false, ...props }, ref) => {
    const display = brl.format((value || 0) / 100);
    return (
      <Input
        ref={ref}
        inputMode={allowNegative ? "text" : "numeric"}
        value={display}
        onChange={(e) => {
          const raw = e.target.value;
          const isNegative = allowNegative && /-/.test(raw);
          const digits = raw.replace(/\D/g, "");
          const cents = digits ? parseInt(digits, 10) : 0;
          onChange(isNegative ? -cents : cents);
        }}
        {...props}
      />
    );
  },
);
MoneyInput.displayName = "MoneyInput";
