import { cn } from "@/lib/utils";

type AppPageProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** actions principales de la page, alignées à droite du titre */
  actions?: React.ReactNode;
  /** largeur du contenu : « read » pour les pages de lecture, « wide » pour les outils */
  width?: "read" | "wide";
  className?: string;
  children: React.ReactNode;
};

/* En-tête compact des pages de l'espace de travail : titre en serif, une phrase
   qui dit à quoi sert la page, et les actions à portée de main. */
export function AppPage({ title, description, actions, width = "wide", className, children }: AppPageProps) {
  return (
    <div className={cn("app-page", width === "read" && "is-read", className)}>
      <header className="app-page-head">
        <div className="min-w-0">
          <h1 className="app-page-title">{title}</h1>
          {description ? <p className="app-page-desc">{description}</p> : null}
        </div>
        {actions ? <div className="app-page-actions">{actions}</div> : null}
      </header>
      {children}
    </div>
  );
}
