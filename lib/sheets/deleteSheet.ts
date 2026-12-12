import { createClient } from "@/lib/supabase/client";

type SheetFiles = { source_path?: string | null; content?: { sources?: Array<{ path?: unknown }> } | null };

/** Chemins des fichiers importés d'une fiche (cours PDF, photo), dans le dossier de l'élève. */
export function sheetFilePaths(sheet: SheetFiles, userId: string): string[] {
  const paths = new Set<string>();
  if (typeof sheet.source_path === "string") paths.add(sheet.source_path);
  for (const source of sheet.content?.sources || []) if (typeof source?.path === "string") paths.add(source.path);
  return [...paths].filter((path) => path.startsWith(`${userId}/`) && !path.includes(".."));
}

/**
 * Supprime une fiche et les fichiers importés qui ont servi à la créer.
 * Les fichiers d'abord : si la ligne disparaissait avant, on perdrait leur trace.
 */
export async function deleteSheet(sheetId: string): Promise<boolean> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  const userId = session?.user?.id;
  if (!userId) return false;
  const { data: sheet } = await supabase.from("study_sheets").select("id, source_path, content").eq("id", sheetId).maybeSingle();
  if (!sheet) return false;
  const paths = sheetFilePaths(sheet as SheetFiles, userId);
  if (paths.length) await supabase.storage.from("study-sources").remove(paths);
  const { error } = await supabase.from("study_sheets").delete().eq("id", sheetId);
  return !error;
}
