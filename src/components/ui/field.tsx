import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

const fieldClass =
  "h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm text-foreground transition-colors duration-150 placeholder:text-faint hover:border-foreground disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-input aria-[invalid=true]:border-destructive max-sm:h-11 pointer-coarse:h-11";

/** Campo de texto. Use `aria-invalid` para o estado de erro. */
const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input ref={ref} type={type} className={cn(fieldClass, className)} {...props} />
  ),
);
Input.displayName = "Input";

/** Lista de escolha nativa (melhor no celular), com seta própria. */
const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <div className="relative">
      <select
        ref={ref}
        className={cn(fieldClass, "cursor-pointer appearance-none pr-9", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  ),
);
Select.displayName = "Select";

export { Input, Select, fieldClass };
