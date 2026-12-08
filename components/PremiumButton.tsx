"use client";

import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type PremiumButtonProps = {
  children: React.ReactNode;
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
  icon?: LucideIcon;
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
};

const variantClasses = {
  primary:
    "bg-[#C6F36B] text-[#0D0F14] shadow-[0_10px_28px_rgba(198,243,107,0.18)] hover:bg-[#D4F78A]",
  secondary:
    "border border-[#E7E9F0]/25 bg-[#161A22]/70 text-[#C3C8D1] hover:border-[#E7E9F0]/45 hover:bg-[#161A22]",
  ghost: "text-[#C3C8D1] hover:bg-[#15181F]/70",
};

export function PremiumButton({
  children,
  href,
  variant = "primary",
  icon: Icon = ArrowRight,
  className,
  type = "button",
  onClick,
}: PremiumButtonProps) {
  const classes = cn(
    "group inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-300",
    variantClasses[variant],
    className,
  );

  const content = (
    <>
      <span>{children}</span>
      <Icon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
    </>
  );

  if (href) {
    return (
      <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
        <Link href={href} className={classes}>
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button type={type} onClick={onClick} className={classes} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
      {content}
    </motion.button>
  );
}
