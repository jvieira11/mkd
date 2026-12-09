import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[background-color,color,border-color,transform] duration-150 ease-out-expo active:translate-y-px disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Ação principal: no máximo uma por tela.
        default: "bg-brand text-brand-foreground hover:bg-brand-hover active:bg-brand-active",
        secondary:
          "border border-border-strong bg-card text-foreground hover:bg-accent active:bg-secondary",
        outline:
          "border border-border bg-transparent text-foreground hover:bg-accent active:bg-secondary",
        ghost: "text-muted-foreground hover:bg-accent hover:text-foreground active:bg-secondary",
        destructive: "bg-destructive text-destructive-foreground hover:opacity-90",
        link: "text-brand-text underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 max-sm:h-11 pointer-coarse:h-11",
        default: "h-9 px-3.5 max-sm:h-11 pointer-coarse:h-11",
        lg: "h-11 px-5 text-base",
        icon: "h-9 w-9 max-sm:h-11 max-sm:w-11 pointer-coarse:h-11 pointer-coarse:w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
