import { cn } from "@/lib/utils";

type GlassCardProps = {
  children: React.ReactNode;
  className?: string;
};

export function GlassCard({ children, className }: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass rounded-[4px] p-5 transition duration-300 hover:-translate-y-1 hover:border-line/30 hover:shadow-[0_22px_60px_rgba(var(--c-shade),0.13)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
