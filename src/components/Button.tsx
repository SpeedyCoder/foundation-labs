import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-base font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      intent: {
        primary:
          "bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-400 dark:bg-blue-600 dark:hover:bg-blue-500 dark:active:bg-blue-400",
        neutral:
          "bg-white text-blue-300 hover:bg-blue-900 active:bg-blue-800 dark:bg-blue-200 dark:text-blue-950 dark:hover:bg-blue-300 dark:active:bg-blue-400",
        ghost:
          "text-blue-300 hover:bg-blue-900 active:bg-blue-800 dark:text-blue-950 dark:hover:bg-blue-300 dark:active:bg-blue-400",
      },
      size: {
        default: "h-11 px-4",
        sm: "h-9 px-3",
        lg: "h-11 px-8",
        icon: "size-11",
        iconSm: "size-9",
      },
    },
    defaultVariants: {
      intent: "primary",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, intent: variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ intent: variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
