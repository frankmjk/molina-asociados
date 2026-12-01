"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { handleAnchorClick } from "@/lib/scroll";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "pressable relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-sans font-medium disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-on-accent shadow-[0_1px_0_rgb(255_255_255/0.25)_inset,0_10px_30px_-12px_rgb(202_154_86/0.6)] hover:bg-accent-hover",
  outline:
    "border border-line-gold text-fg hover:border-accent hover:shadow-[0_0_0_1px_var(--accent),0_0_24px_-8px_rgb(202_154_86/0.55)]",
  ghost: "text-fg hover:bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]",
};

const sizes: Record<Size, string> = {
  // Todas las áreas táctiles miden 44px o más
  sm: "h-11 px-5 text-sm",
  md: "h-12 px-6 text-[0.9375rem]",
  lg: "h-14 px-7 text-base",
};

export const buttonClasses = (variant: Variant = "primary", size: Size = "md", className?: string) =>
  cn(base, variants[variant], sizes[size], className);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, className, type = "button", ...props },
  ref,
) {
  return <button ref={ref} type={type} className={buttonClasses(variant, size, className)} {...props} />;
});

type ButtonLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: Variant;
  size?: Size;
};

export function ButtonLink({ variant, size, className, href, onClick, ...props }: ButtonLinkProps) {
  // Ancla de la misma página: <a> nativo + scroll suave que funciona en cada clic
  if (href.startsWith("#")) {
    return (
      <a
        href={href}
        onClick={(e) => {
          onClick?.(e);
          handleAnchorClick(e);
        }}
        className={buttonClasses(variant, size, className)}
        {...props}
      />
    );
  }
  const external = /^https?:\/\//.test(href);
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={buttonClasses(variant, size, className)}
        {...props}
      />
    );
  }
  return <Link href={href} onClick={onClick} className={buttonClasses(variant, size, className)} {...props} />;
}
