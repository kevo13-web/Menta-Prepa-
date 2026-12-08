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
    "bg-[#C6F36B] text-[#141311] shadow-[0_10px_28px_rgba(198,243,107,0.18)] hover:bg-[#D4F78A]",
  secondary:
    "border border-[#F2F1EC]/25 bg-[#201F1C]/70 text-[#CDCBC7] hover:border-[#F2F1EC]/45 hover:bg-[#201F1C]",
  ghost: "text-[#CDCBC7] hover:bg-[#1C1B18]/70",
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
    "group inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] px-5 py-2.5 text-sm font-semibold transition-all duration-300",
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
