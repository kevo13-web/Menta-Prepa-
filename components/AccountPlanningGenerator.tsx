"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { GraduationCap, Sparkles } from "lucide-react";
import { PersonalizedPlanningGenerator } from "@/components/PersonalizedPlanningGenerator";
import { createClient } from "@/lib/supabase/client";
import { studyTypeLabel, type StudyTypeKey } from "@/data/frenchStudyPrograms";
import { suggestedSubjectsForProfile } from "@/data/academicSubjectSuggestions";

type AcademicProfile = {
  user_id: string;
  study_type: string | null;
  study_track: string | null;
  school_level: string | null;
  specialties: string[] | null;
  study_options: string[] | null;
};

export function AccountPlanningGenerator() {
  const [profile, setProfile] = useState<AcademicProfile | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadProfile = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("study_type, study_track, school_level, specialties, study_options")
        .eq("id", user.id)
        .maybeSingle();
      if (!cancelled && data) setProfile({ ...(data as Omit<AcademicProfile, "user_id">), user_id: user.id });
    };
    void loadProfile();
    return () => { cancelled = true; };
  }, []);

  const profileType = profile?.study_type
    ? studyTypeLabel(profile.study_type as StudyTypeKey)
    : "Cursus à compléter";
  const options = Array.isArray(profile?.study_options) ? profile.study_options : [];
  const specialties = Array.isArray(profile?.specialties) ? profile.specialties : [];
  const suggestedSubjects = useMemo(
    () => profile ? suggestedSubjectsForProfile(profile) : [],
    [profile],
  );

  return (
    <div className="account-planning-generator">
      {profile ? (
        <>
          <div className="mb-5 overflow-hidden rounded-[4px] border border-[#E4DED2]/14 bg-gradient-to-br from-[#FAF8F6] via-[#FFFFFF] to-[#FBFAF9] p-5 shadow-[0_16px_48px_rgba(40, 34, 24, .07)] sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[4px] bg-[#1F6B56] text-ink shadow-[0_9px_22px_rgba(49, 80, 194, .22)]"><GraduationCap className="h-5 w-5" /></span>
                  <div>
                    <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.17em] text-[#676156]"><Sparkles className="h-3.5 w-3.5" /> Cursus utilisé par Menta AI</p>
                    <h2 className="mt-1 display-serif text-xl font-semibold text-[#37342E]">{profileType}</h2>
                  </div>
                </div>
                <p className="mt-4 text-sm font-semibold text-[#48443C]">{[profile.school_level, profile.study_track].filter(Boolean).join(" · ") || "Profil académique non précisé"}</p>
                {(specialties.length || options.length) ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {specialties.map((item) => <span key={`specialty-${item}`} className="rounded-full border border-[#1C8468]/20 bg-[#FBFAF9] px-2.5 py-1 text-[11px] font-semibold text-[#47433B]">{item}</span>)}
                    {options.map((item) => <span key={`option-${item}`} className="rounded-full border border-[#E4DED2]/14 bg-[#FFFFFF]/85 px-2.5 py-1 text-[11px] font-semibold text-[#656055]">{item}</span>)}
                  </div>
                ) : null}
                {suggestedSubjects.length ? (
                  <p className="mt-3 max-w-4xl text-xs leading-5 text-[#58544A]"><strong className="text-[#48443C]">Matières reconnues :</strong> {suggestedSubjects.join(" · ")}</p>
                ) : null}
                <p className="mt-3 max-w-3xl text-xs leading-5 text-[#5F5A4F]">Le Planning IA utilise ce profil comme source de vérité : voie, année, spécialités, langues et options influencent les méthodes et priorités proposées.</p>
              </div>
              <Link href="/account/cursus" className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-[4px] border border-[#E4DED2]/15 bg-[#FFFFFF]/85 px-4 text-xs font-bold text-[#676156] shadow-sm transition hover:bg-[#FFFFFF]">Modifier mon cursus</Link>
            </div>
          </div>

          <PersonalizedPlanningGenerator profile={profile} />
        </>
      ) : (
        <div className="rounded-[4px] border border-[#E4DED2]/12 bg-[#FFFFFF]/75 p-6 text-sm text-[#5D584E] shadow-sm">Menta charge ton profil académique…</div>
      )}
    </div>
  );
}
