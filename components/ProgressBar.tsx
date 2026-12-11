import { cn } from "@/lib/utils";

type ProgressBarProps = {
  /** valeur de 0 à 100 */
  value: number;
  /** nom lu par les lecteurs d'écran, ex. « Maîtrise de la fiche » */
  label: string;
  className?: string;
  barClassName?: string;
};

/* Barre de progression accessible : rôle progressbar, et animation de
   `transform` (composée par le GPU) plutôt que de `width`. */
export function ProgressBar({ value, label, className, barClassName }: ProgressBarProps) {
  const v = Math.max(0, Math.min(100, Math.round(value || 0)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      aria-valuetext={`${v} %`}
      className={cn("overflow-hidden rounded-full bg-line", /\bh-/.test(className ?? "") ? "" : "h-2", className)}
    >
      <div
        className={cn("h-full w-full origin-left rounded-full transition-transform duration-500 ease-out", barClassName ?? "bg-success")}
        style={{ transform: `scaleX(${v / 100})` }}
      />
    </div>
  );
}
