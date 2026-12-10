import { cn } from "@/lib/utils";

type GlassCardProps = {
  children: React.ReactNode;
  className?: string;
};

export function GlassCard({ children, className }: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass rounded-[4px] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#E4DED2]/30 hover:shadow-[0_22px_60px_rgba(40, 34, 24, 0.13)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
