type LockableBlock = { id: string; type: string; time: string };
type LockableDay<B extends LockableBlock> = { day: string; date?: string; blocks: B[] };

function minutes(time: string) {
  const match = String(time || "").match(/(\d{1,2})\s*[:hH]\s*(\d{2})?/);
  return match ? Number(match[1]) * 60 + Number(match[2] || 0) : 24 * 60;
}

/**
 * Reprend la semaine proposée par l'IA en gardant à leur place les cours et les
 * séances terminées. Les jours sont rapprochés par leur nom, jamais par leur
 * position : l'IA peut les renvoyer dans un autre ordre. L'ordre et les dates
 * d'origine sont conservés. Renvoie null si un jour manque ou est en double.
 */
export function protectLockedBlocks<B extends LockableBlock, D extends LockableDay<B>>(
  candidateDays: D[],
  originalDays: D[],
  completedIds: string[],
): D[] | null {
  const name = (day: D) => String(day.day).trim().toLowerCase();
  const candidates = new Map(candidateDays.map((day) => [name(day), day]));
  if (
    candidateDays.length !== originalDays.length ||
    candidates.size !== originalDays.length ||
    new Set(originalDays.map(name)).size !== originalDays.length ||
    originalDays.some((day) => !candidates.has(name(day)))
  ) return null;

  const completed = new Set(completedIds);
  const isLocked = (block: B) => completed.has(block.id) || block.type === "cours";
  const lockedIds = new Set(originalDays.flatMap((day) => day.blocks.filter(isLocked).map((block) => block.id)));

  return originalDays.map((original) => {
    const candidate = candidates.get(name(original))!;
    const blocks = [
      ...(candidate.blocks || []).filter((block) => !lockedIds.has(block.id)),
      ...original.blocks.filter(isLocked),
    ].sort((a, b) => minutes(a.time) - minutes(b.time));
    return { ...candidate, day: original.day, date: original.date || candidate.date, blocks };
  });
}
