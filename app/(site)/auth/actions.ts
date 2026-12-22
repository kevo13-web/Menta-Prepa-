"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { studyTypeOptions, type StudyTypeKey } from "@/data/frenchStudyPrograms";
import { lyceeGeneralSpecialties, lyceeSchoolLevels } from "@/data/lyceePrograms";
import { allowedOptionsForCpgeTrack, getCpgeProgramByLabel, isKnownCpgeTrack } from "@/data/cpgePrograms";
import { authErrorCode } from "@/lib/notices";

/** Jeton du CAPTCHA Cloudflare Turnstile, présent quand NEXT_PUBLIC_TURNSTILE_SITE_KEY est défini. */
function captchaToken(formData: FormData) {
  const token = String(formData.get("cf-turnstile-response") ?? "").trim();
  return token ? token.slice(0, 4096) : undefined;
}

function siteUrl() {
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

function curriculumFromForm(formData: FormData) {
  const studyType = String(formData.get("study_type") ?? "").trim() as StudyTypeKey;
  const studyTrack = String(formData.get("study_track") ?? "").trim();
  const schoolLevel = String(formData.get("school_level") ?? "").trim();
  const specialties = Array.from(new Set(
    formData.getAll("specialties").map((value) => String(value).trim()).filter(Boolean),
  ));
  const submittedStudyOptions = Array.from(new Set(
    formData.getAll("study_options").map((value) => String(value).trim()).filter(Boolean),
  ));
  const localStudyOption = String(formData.get("local_study_option") ?? "").trim().slice(0, 220);

  if (!studyTypeOptions.some((item) => item.value === studyType)) {
    throw new Error("Choisis ton type d’études.");
  }

  let studyOptions: string[] = [];

  if (studyType === "lycee") {
    if (!lyceeSchoolLevels.includes(schoolLevel as (typeof lyceeSchoolLevels)[number])) {
      throw new Error("Choisis ta classe au lycée.");
    }
    if (!studyTrack) throw new Error("Précise ta voie ou ta filière au lycée.");
    if (specialties.some((item) => !lyceeGeneralSpecialties.includes(item as (typeof lyceeGeneralSpecialties)[number]))) {
      throw new Error("Une spécialité sélectionnée n’est pas reconnue.");
    }
    if (schoolLevel === "Première générale" && specialties.length !== 3) {
      throw new Error("En première générale, sélectionne exactement 3 spécialités.");
    }
    if (schoolLevel === "Terminale générale" && specialties.length !== 2) {
      throw new Error("En terminale générale, sélectionne exactement 2 spécialités.");
    }
    if (schoolLevel === "Seconde générale et technologique" && specialties.length > 3) {
      throw new Error("En seconde, tu peux indiquer au maximum 3 spécialités envisagées.");
    }
  } else if (studyType === "cpge") {
    if (!studyTrack || !isKnownCpgeTrack(studyTrack)) {
      throw new Error("Choisis précisément ta classe préparatoire.");
    }

    const program = getCpgeProgramByLabel(studyTrack);
    const allowed = allowedOptionsForCpgeTrack(studyTrack);
    if (submittedStudyOptions.some((item) => !allowed.has(item))) {
      throw new Error("Une option CPGE sélectionnée n’est pas reconnue pour cette filière.");
    }

    for (const group of program?.optionGroups || []) {
      const selected = submittedStudyOptions.filter((item) => group.options.includes(item));
      if (group.min && selected.length < group.min) {
        throw new Error(`Complète « ${group.label} » pour que Menta connaisse réellement ton cursus.`);
      }
      if (group.max && selected.length > group.max) {
        throw new Error(`Trop de choix ont été sélectionnés dans « ${group.label} ».`);
      }
      if (group.mode === "single" && selected.length > 1) {
        throw new Error(`Choisis une seule réponse dans « ${group.label} ».`);
      }
    }

    studyOptions = [...submittedStudyOptions];
    if (localStudyOption) studyOptions.push(`Option locale · ${localStudyOption}`);
  } else if (!studyTrack) {
    throw new Error("Précise ta filière et ton année.");
  }

  return {
    studyType,
    studyTrack,
    schoolLevel: studyType === "lycee" ? schoolLevel : "",
    specialties: studyType === "lycee" ? specialties : [],
    studyOptions,
  };
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken: captchaToken(formData) } });

  if (error) {
    redirect(`/auth?error=${authErrorCode(error)}`);
  }

  redirect("/dashboard");
}

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  let curriculum;
  try {
    curriculum = curriculumFromForm(formData);
  } catch (error) {
    redirect(`/auth?error=${encodeURIComponent(error instanceof Error ? error.message : "Cursus invalide")}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl()}/auth/callback`,
      captchaToken: captchaToken(formData),
      data: {
        study_type: curriculum.studyType,
        study_track: curriculum.studyTrack,
        school_level: curriculum.schoolLevel,
        specialties: curriculum.specialties,
        study_options: curriculum.studyOptions,
      },
    },
  });

  if (error) {
    redirect(`/auth?error=${authErrorCode(error)}`);
  }

  redirect("/auth?message=signup_ok");
}

/** Envoie le lien de réinitialisation. La réponse est la même que le compte existe ou non. */
export async function requestPasswordReset(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/auth/callback`,
    captchaToken: captchaToken(formData),
  });

  if (error) {
    const code = authErrorCode(error);
    redirect(`/auth/mot-de-passe-oublie?error=${code === "auth_failed" ? "reset_failed" : code}`);
  }

  redirect("/auth/mot-de-passe-oublie?message=reset_sent");
}

/** Enregistre le nouveau mot de passe (session ouverte par le lien reçu par email). */
export async function updatePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) redirect("/auth/nouveau-mot-de-passe?error=weak_password");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/mot-de-passe-oublie?error=reset_link_expired");

  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect(`/auth/nouveau-mot-de-passe?error=${authErrorCode(error)}`);

  // Les autres appareils connectés avec l'ancien mot de passe sont déconnectés.
  await supabase.auth.signOut({ scope: "others" });
  redirect("/account?motdepasse=updated");
}

export async function updateCurriculum(formData: FormData) {
  let curriculum;
  try {
    curriculum = curriculumFromForm(formData);
  } catch (error) {
    redirect(`/account/cursus?error=${encodeURIComponent(error instanceof Error ? error.message : "Cursus invalide")}`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const { error } = await supabase
    .from("profiles")
    .update({
      study_type: curriculum.studyType,
      study_track: curriculum.studyTrack,
      school_level: curriculum.schoolLevel || null,
      specialties: curriculum.specialties,
      study_options: curriculum.studyOptions,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    redirect("/account/cursus?error=curriculum_save_failed");
  }

  const { data: learner, error: learnerError } = await supabase
    .from("learner_profiles")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!learner && !learnerError) redirect("/account/profil-menta?welcome=1");

  redirect("/account?cursus=updated");
}

export async function signInWithGoogle() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${siteUrl()}/auth/callback`,
    },
  });

  if (error || !data.url) {
    redirect("/auth?error=google_failed");
  }

  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
