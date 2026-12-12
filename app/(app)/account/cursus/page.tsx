import type { Metadata } from "next";
import { noticeText } from "@/lib/notices";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { CurriculumFields } from "@/components/CurriculumFields";
import { createClient } from "@/lib/supabase/server";
import { updateCurriculum } from "@/app/(site)/auth/actions";

export const metadata: Metadata = {
  title: "Mon cursus | Menta Prépa",
};

type CursusPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function CursusPage({ searchParams }: CursusPageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const { data: profile } = await supabase
    .from("profiles")
    .select("study_type, study_track, school_level, specialties, study_options")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <section className="app-page">
      <div className="max-w-3xl">
        <Link href="/account" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-fg2">
          <ArrowLeft className="h-4 w-4" /> Retour au compte
        </Link>

        <div className="mt-6 rounded-[4px] border border-line/14 bg-surface/80 p-6 shadow-[0_22px_70px_rgba(var(--c-shade),.1)] backdrop-blur-xl sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-[4px] bg-paper text-info"><GraduationCap className="h-5 w-5" /></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-info">Profil académique</p>
              <h1 className="display-serif mt-1 text-3xl font-semibold text-fg2">Ton cursus Menta</h1>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-muted">Ce cursus est utilisé automatiquement par le Planning IA, les recommandations et les prochaines fonctions de personnalisation. En CPGE, Menta mémorise aussi ta voie exacte, tes options, ta spécialité et tes langues.</p>

          {noticeText(params.error) ? <p className="mt-5 rounded-[4px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{noticeText(params.error)}</p> : null}

          <form action={updateCurriculum} className="mt-6 grid gap-5">
            <CurriculumFields
              defaultStudyType={profile?.study_type}
              defaultTrack={profile?.study_track}
              defaultSchoolLevel={profile?.school_level}
              defaultSpecialties={Array.isArray(profile?.specialties) ? profile.specialties : []}
              defaultStudyOptions={Array.isArray(profile?.study_options) ? profile.study_options : []}
            />
            <button type="submit" className="min-h-12 rounded-[4px] bg-accent px-5 py-3 text-sm font-bold text-on-accent shadow-[0_12px_30px_rgba(var(--c-info),.22)] transition hover:-translate-y-0.5 hover:bg-accent-strong">
              Enregistrer mon cursus
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
