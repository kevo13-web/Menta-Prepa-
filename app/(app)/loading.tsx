/* Affiché instantanément au clic dans la barre latérale, pendant que la page lit ses données :
   la coquille reste en place, seul le contenu attend. */
export default function WorkspaceLoading() {
  return (
    <div className="app-page" aria-busy="true" aria-live="polite">
      <span className="sr-only">Chargement…</span>
      <div className="animate-pulse space-y-4" aria-hidden="true">
        <div className="h-4 w-28 rounded-[4px] bg-surface" />
        <div className="h-10 w-72 max-w-full rounded-[4px] bg-surface" />
        <div className="h-4 w-96 max-w-full rounded-[4px] bg-surface" />
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="h-40 rounded-[4px] border border-line bg-surface/70" />
          <div className="h-40 rounded-[4px] border border-line bg-surface/70" />
          <div className="h-28 rounded-[4px] border border-line bg-surface/70 md:col-span-2" />
        </div>
      </div>
    </div>
  );
}
