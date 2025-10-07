"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority@0.7.1";
import { cn } from "./utils";

const segmentedButtonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline: "border bg-background text-foreground hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-12 px-4 py-2",
        sm: "h-10 px-3 py-1.5",
        lg: "h-14 px-6 py-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

interface SegmentedButtonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: VariantProps<typeof segmentedButtonVariants>["variant"];
  size?: VariantProps<typeof segmentedButtonVariants>["size"];
}

const SegmentedButton = React.forwardRef<HTMLDivElement, SegmentedButtonProps>(
  ({ className, variant = "outline", size = "default", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex bg-muted/50 backdrop-blur-sm border border-border/50 rounded-2xl p-1 shadow-lg",
          className
        )}
        {...props}
      />
    );
  }
);

SegmentedButton.displayName = "SegmentedButton";

interface SegmentedButtonItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: VariantProps<typeof segmentedButtonVariants>["variant"];
  size?: VariantProps<typeof segmentedButtonVariants>["size"];
  active?: boolean;
}

const SegmentedButtonItem = React.forwardRef<HTMLButtonElement, SegmentedButtonItemProps>(
  ({ className, variant = "outline", size = "default", active = false, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          segmentedButtonVariants({ variant: active ? "default" : "ghost", size }),
          "rounded-xl flex-1 min-w-0 relative",
          active && "bg-background shadow-md border border-border/50 hover:bg-background/90",
          !active && "hover:bg-muted/30",
          className
        )}
        {...props}
      />
    );
  }
);

SegmentedButtonItem.displayName = "SegmentedButtonItem";

export { SegmentedButton, SegmentedButtonItem, segmentedButtonVariants };