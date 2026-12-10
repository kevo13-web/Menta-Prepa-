"use client";

import { useMemo, useState } from "react";
import { GraduationCap, Sparkles } from "lucide-react";
import {
  getTrackSuggestions,
  studyTypeOptions,
  type StudyTypeKey,
} from "@/data/frenchStudyPrograms";
import {
  lyceeGeneralSpecialties,
  lyceeSchoolLevels,
  lyceeTechnologySeries,
  specialtyLimitForLevel,
} from "@/data/lyceePrograms";
import {
  cpgeFamilies,
  getCpgeProgramByLabel,
  getCpgePrograms,
  normalizeCpgeTrack,
  type CpgeOptionGroup,
} from "@/data/cpgePrograms";

const fieldClass = "min-h-11 w-full rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6] px-3 text-sm text-[#3D3A33] outline-none transition focus:border-[#E4DED2] focus:ring-4 focus:ring-[#E4DED2]/8";

type CurriculumFieldsProps = {
  defaultStudyType?: StudyTypeKey | string | null;
  defaultTrack?: string | null;
  defaultSchoolLevel?: string | null;
  defaultSpecialties?: string[] | null;
  defaultStudyOptions?: string[] | null;
};

export function CurriculumFields({
  defaultStudyType = "lycee",
  defaultTrack = "",
  defaultSchoolLevel = "Seconde générale et technologique",
  defaultSpecialties = [],
  defaultStudyOptions = [],
}: CurriculumFieldsProps) {
  const normalizedType = studyTypeOptions.some((item) => item.value === defaultStudyType)
    ? (defaultStudyType as StudyTypeKey)
    : "lycee";

  const allCpgePrograms = useMemo(() => getCpgePrograms(), []);
  const normalizedDefaultCpgeTrack = normalizedType === "cpge" ? normalizeCpgeTrack(defaultTrack) : "";
  const defaultCpgeProgram = getCpgeProgramByLabel(normalizedDefaultCpgeTrack);
  const initialCpgeTrack = normalizedDefaultCpgeTrack || allCpgePrograms.find((program) => program.family === "Littéraire")?.label || "";
  const initialTrack = normalizedType === "cpge" ? initialCpgeTrack : (defaultTrack || "");
  const initialLocalOption = (defaultStudyOptions || [])
    .find((item) => item.startsWith("Option locale · "))
    ?.replace(/^Option locale · /, "") || "";
  const initialStudyOptions = (defaultStudyOptions || []).filter((item) => !item.startsWith("Option locale · "));

  const [studyType, setStudyType] = useState<StudyTypeKey>(normalizedType);
  const [schoolLevel, setSchoolLevel] = useState(defaultSchoolLevel || "Seconde générale et technologique");
  const [track, setTrack] = useState(initialTrack);
  const [specialties, setSpecialties] = useState<string[]>(defaultSpecialties || []);
  const [studyOptions, setStudyOptions] = useState<string[]>(initialStudyOptions);
  const [localOption, setLocalOption] = useState(initialLocalOption);
  const [cpgeFamily, setCpgeFamily] = useState<(typeof cpgeFamilies)[number]>(defaultCpgeProgram?.family || "Littéraire");

  const suggestions = useMemo(() => getTrackSuggestions(studyType), [studyType]);
  const isLycee = studyType === "lycee";
  const isCpge = studyType === "cpge";
  const isGeneral = schoolLevel === "Première générale" || schoolLevel === "Terminale générale";
  const isSecondeGeneral = schoolLevel === "Seconde générale et technologique";
  const isTech = schoolLevel.includes("technologique") && !isSecondeGeneral;
  const isProfessional = schoolLevel.includes("professionnelle");
  const specialtyLimit = specialtyLimitForLevel(schoolLevel);

  const cpgePrograms = useMemo(
    () => allCpgePrograms.filter((program) => program.family === cpgeFamily),
    [allCpgePrograms, cpgeFamily],
  );
  const cpgeProgram = isCpge ? getCpgeProgramByLabel(track) : undefined;

  const submittedTrack = isLycee
    ? isTech
      ? track
      : isProfessional
        ? track
        : schoolLevel === "Seconde STHR"
          ? "STHR — sciences et technologies de l’hôtellerie et de la restauration"
          : schoolLevel
    : track;

  function changeStudyType(next: StudyTypeKey) {
    setStudyType(next);
    setSpecialties([]);
    setStudyOptions([]);
    setLocalOption("");
    if (next === "lycee") {
      setSchoolLevel("Seconde générale et technologique");
      setTrack("");
      return;
    }
    if (next === "cpge") {
      const first = allCpgePrograms.find((program) => program.family === "Littéraire");
      setCpgeFamily("Littéraire");
      setTrack(first?.label || "");
      return;
    }
    setTrack(getTrackSuggestions(next)[0] || "");
  }

  function changeLevel(next: string) {
    setSchoolLevel(next);
    setSpecialties([]);
    if (next.includes("technologique") && next !== "Seconde générale et technologique") {
      setTrack(lyceeTechnologySeries[0]);
    } else {
      setTrack("");
    }
  }

  function changeCpgeFamily(next: (typeof cpgeFamilies)[number]) {
    setCpgeFamily(next);
    setStudyOptions([]);
    setLocalOption("");
    const first = allCpgePrograms.find((program) => program.family === next);
    setTrack(first?.label || "");
  }

  function changeCpgeTrack(next: string) {
    setTrack(next);
    setStudyOptions([]);
    setLocalOption("");
  }

  function toggleSpecialty(value: string) {
    setSpecialties((previous) => {
      if (previous.includes(value)) return previous.filter((item) => item !== value);
      if (specialtyLimit && previous.length >= specialtyLimit) return previous;
      return [...previous, value];
    });
  }

  function toggleCpgeOption(group: CpgeOptionGroup, value: string) {
    setStudyOptions((previous) => {
      if (group.mode === "single") {
        const withoutGroup = previous.filter((item) => !group.options.includes(item));
        return previous.includes(value) ? withoutGroup : [...withoutGroup, value];
      }

      if (previous.includes(value)) return previous.filter((item) => item !== value);
      const selectedInGroup = previous.filter((item) => group.options.includes(item));
      if (group.max && selectedInGroup.length >= group.max) return previous;
      return [...previous, value];
    });
  }

  return (
    <div className="rounded-[4px] border border-[#E4DED2]/12 bg-gradient-to-br from-[#F9F7F4] to-[#FAF8F6] p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#676156]">
        <GraduationCap className="h-4 w-4" /> Ton cursus
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-[#413D36]">
          Type d’études
          <select name="study_type" value={studyType} onChange={(event) => changeStudyType(event.target.value as StudyTypeKey)} className={fieldClass} required>
            {studyTypeOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>

        {isLycee ? (
          <label className="grid gap-2 text-sm font-semibold text-[#413D36]">
            Classe / voie
            <select name="school_level" value={schoolLevel} onChange={(event) => changeLevel(event.target.value)} className={fieldClass} required>
              {lyceeSchoolLevels.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        ) : isCpge ? (
          <label className="grid gap-2 text-sm font-semibold text-[#413D36]">
            Grande famille de prépa
            <select value={cpgeFamily} onChange={(event) => changeCpgeFamily(event.target.value as (typeof cpgeFamilies)[number])} className={fieldClass} required>
              {cpgeFamilies.map((family) => <option key={family} value={family}>{family}</option>)}
            </select>
          </label>
        ) : (
          <label className="grid gap-2 text-sm font-semibold text-[#413D36]">
            Filière / année
            <input name="study_track" list="menta-signup-tracks" value={track} onChange={(event) => setTrack(event.target.value)} className={fieldClass} placeholder="Ex. L2 — Droit" required />
            <datalist id="menta-signup-tracks">{suggestions.map((item) => <option key={item} value={item} />)}</datalist>
          </label>
        )}
      </div>

      {isCpge ? (
        <div className="mt-4 rounded-[4px] border border-[#E4DED2]/12 bg-[#FFFFFF]/72 p-4">
          <div className="flex items-start gap-2">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#3150C2]" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.13em] text-[#676156]">Menta connaît ta prépa exacte</p>
              <p className="mt-1 text-[11px] leading-5 text-[#5D584E]">Voie, année, options, spécialité de khâgne et langues : Menta conserve le profil académique qui correspond réellement à ta classe.</p>
            </div>
          </div>

          <label className="mt-4 grid gap-2 text-sm font-semibold text-[#413D36]">
            Classe / voie exacte
            <select value={track} onChange={(event) => changeCpgeTrack(event.target.value)} className={fieldClass} required>
              {cpgePrograms.map((program) => <option key={program.id} value={program.label}>{program.label}</option>)}
            </select>
          </label>
          <input type="hidden" name="study_track" value={track} />

          {defaultTrack && normalizedType === "cpge" && normalizedDefaultCpgeTrack && defaultTrack !== normalizedDefaultCpgeTrack ? (
            <p className="mt-2 rounded-[4px] bg-[#FAF8F6] px-3 py-2 text-[10px] leading-4 text-[#676156]">Ton ancien intitulé de prépa a été automatiquement rapproché de la nouvelle nomenclature Menta. Vérifie simplement les options ci-dessous.</p>
          ) : null}

          {cpgeProgram?.note ? <p className="mt-2 rounded-[4px] bg-[#FBFAF8] px-3 py-2 text-[10px] leading-4 text-[#AB7D13]">{cpgeProgram.note}</p> : null}

          {cpgeProgram?.optionGroups?.map((group) => {
            const selectedInGroup = studyOptions.filter((item) => group.options.includes(item));
            return (
              <div key={group.id} className="mt-5 border-t border-[#E4DED2] pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#413D36]">{group.label}</p>
                  <span className="rounded-full bg-[#FAF8F6] px-2.5 py-1 text-[10px] font-bold text-[#676156]">
                    {group.mode === "single" ? (group.min ? "1 choix requis" : "facultatif") : group.min === group.max ? `${selectedInGroup.length}/${group.max} requis` : group.max ? `${selectedInGroup.length}/${group.max} max.` : `${selectedInGroup.length} sélectionnée(s)`}
                  </span>
                </div>
                {group.help ? <p className="mt-1 text-[10px] leading-4 text-[#655F54]">{group.help}</p> : null}
                <div className="mt-3 grid max-h-64 gap-2 overflow-y-auto sm:grid-cols-2">
                  {group.options.map((option) => {
                    const checked = studyOptions.includes(option);
                    const disabled = group.mode === "multiple" && !checked && Boolean(group.max) && selectedInGroup.length >= (group.max || 99);
                    return (
                      <label key={option} className={`flex cursor-pointer items-start gap-2 rounded-[4px] border px-3 py-2.5 text-xs leading-5 transition ${checked ? "border-[#E4DED2]/25 bg-[#FAF8F6] text-[#5E594F]" : "border-[#E4DED2] bg-[#FFFFFF]/80 text-[#545047] hover:border-[#E4DED2]"} ${disabled ? "cursor-not-allowed opacity-45" : ""}`}>
                        <input type="checkbox" name="study_options" value={option} checked={checked} disabled={disabled} onChange={() => toggleCpgeOption(group, option)} className="mt-1" />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <label className="mt-5 grid gap-2 border-t border-[#E4DED2] pt-4 text-sm font-semibold text-[#413D36]">
            Option locale ou particularité de ton lycée <span className="font-normal text-[#656055]">(facultatif)</span>
            <input name="local_study_option" value={localOption} onChange={(event) => setLocalOption(event.target.value)} className={fieldClass} placeholder="Ex. préparation Chartes B, LV rare, option spécifique proposée par mon lycée…" />
            <span className="text-[10px] font-normal leading-4 text-[#655F54]">La réglementation est nationale, mais l’offre d’options varie réellement selon les lycées : Menta te laisse donc enregistrer aussi ton cas précis.</span>
          </label>
        </div>
      ) : null}

      {isLycee && isTech ? (
        <label className="mt-4 grid gap-2 text-sm font-semibold text-[#413D36]">
          Série technologique
          <select value={track} onChange={(event) => setTrack(event.target.value)} className={fieldClass} required>
            {lyceeTechnologySeries.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      ) : null}

      {isLycee && isProfessional ? (
        <label className="mt-4 grid gap-2 text-sm font-semibold text-[#413D36]">
          Spécialité du bac professionnel
          <input value={track} onChange={(event) => setTrack(event.target.value)} className={fieldClass} placeholder="Ex. Métiers du commerce et de la vente" required />
        </label>
      ) : null}

      {isLycee ? <input type="hidden" name="study_track" value={submittedTrack} /> : null}

      {isLycee && (isGeneral || isSecondeGeneral) ? (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-semibold text-[#413D36]">
              {isSecondeGeneral ? "Spécialités envisagées" : "Enseignements de spécialité"}
            </label>
            <span className="rounded-full bg-[#FFFFFF] px-2.5 py-1 text-[10px] font-bold text-[#5D584E]">
              {specialties.length}/{specialtyLimit} {isSecondeGeneral ? "max." : "sélectionnées"}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-5 text-[#625C52]">
            {isSecondeGeneral
              ? "Facultatif en seconde : indique jusqu’à 3 spécialités que tu envisages pour que Menta prépare déjà ton parcours."
              : schoolLevel === "Première générale"
                ? "Choisis exactement les 3 spécialités suivies en première."
                : "Choisis exactement les 2 spécialités conservées en terminale."}
          </p>

          <div className="mt-3 grid max-h-72 gap-2 overflow-y-auto rounded-[4px] border border-[#E4DED2] bg-[#FFFFFF]/70 p-3 sm:grid-cols-2">
            {lyceeGeneralSpecialties.map((specialty) => {
              const checked = specialties.includes(specialty);
              const disabled = !checked && Boolean(specialtyLimit) && specialties.length >= specialtyLimit;
              return (
                <label key={specialty} className={`flex cursor-pointer items-start gap-2 rounded-[4px] border px-3 py-2 text-xs leading-5 transition ${checked ? "border-[#E4DED2]/25 bg-[#FAF8F6] text-[#5E594F]" : "border-transparent bg-[#FFFFFF]/70 text-[#545047] hover:border-[#E4DED2]"} ${disabled ? "cursor-not-allowed opacity-45" : ""}`}>
                  <input type="checkbox" name="specialties" value={specialty} checked={checked} disabled={disabled} onChange={() => toggleSpecialty(specialty)} className="mt-1" />
                  <span>{specialty}</span>
                </label>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
