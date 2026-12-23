import { Lock, Mail } from "lucide-react";
import { PasswordInput } from "@/components/PasswordInput";

export function EmailField({ name = "email", autoComplete = "email" }: { name?: string; autoComplete?: string }) {
  return (
    <label className="grid gap-2 text-sm text-frost">
      Email
      <span className="flex items-center gap-2 rounded-[4px] border border-line bg-paper px-3 focus-within:border-mint/60">
        <Mail className="h-4 w-4 text-muted" />
        <input name={name} type="email" required autoComplete={autoComplete} spellCheck={false} autoCapitalize="none" inputMode="email" placeholder="toi@ecole.fr" className="min-h-12 flex-1 bg-transparent text-sm text-frost outline-none placeholder:text-muted" />
      </span>
    </label>
  );
}

export function PasswordField({ autoComplete, label = "Mot de passe" }: { autoComplete: string; label?: string }) {
  return (
    <div className="grid gap-2 text-sm text-frost">
      <label htmlFor={`password-${autoComplete}`}>{label}</label>
      <span className="flex items-center gap-2 rounded-[4px] border border-line bg-paper px-3 focus-within:border-mint/60">
        <Lock className="h-4 w-4 text-muted" />
        <PasswordInput id={`password-${autoComplete}`} autoComplete={autoComplete} />
      </span>
    </div>
  );
}
