const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/**
 * Planning transmis au coach. Forme enregistrée dans user_progress :
 * { plan: { days: [{ day, date, blocks: [{ id, label, … }] }] }, completedIds, inputs: { goal, deadlines } }.
 * `week_is_over` évite que le coach parle d'une semaine passée comme de la semaine en cours.
 */
export function planningForCoach(value: unknown, today: string) {
  const saved = value as { plan?: { days?: unknown }; completedIds?: unknown; inputs?: Record<string, unknown> } | null | undefined;
  const days = saved?.plan?.days;
  if (!Array.isArray(days) || !days.length) return null;
  const completed = new Set(Array.isArray(saved?.completedIds) ? saved.completedIds.map(String) : []);
  const dates = days.map((day) => text(day?.date, 30).match(/20\d{2}-\d{2}-\d{2}/)?.[0]);

  return {
    goal: text(saved?.inputs?.goal, 300),
    deadlines: text(saved?.inputs?.deadlines, 500),
    week_is_over: dates.every((date) => date !== undefined && date < today),
    days: days.slice(0, 7).map((day) => ({
      day: text(day?.day, 20),
      date: text(day?.date, 30),
      blocks: (Array.isArray(day?.blocks) ? day.blocks : []).slice(0, 8).map((block: Record<string, unknown> | null) => ({
        title: text(block?.label, 160),
        type: text(block?.type, 30),
        time: text(block?.time, 20),
        subject: text(block?.subject, 100),
        duration: Number(block?.duration) || 0,
        completed: completed.has(String(block?.id)),
      })),
    })),
  };
}
