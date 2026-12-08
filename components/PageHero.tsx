import { SectionHeader } from "@/components/SectionHeader";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function PageHero({ eyebrow, title, description }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden px-4 pb-10 pt-28 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(circle_at_20%_0%,rgba(198,243,107,0.07),transparent_55%)]" />
      <div className="pointer-events-none absolute -left-20 top-12 -z-10 h-64 w-64 rounded-full bg-[#181C24]/55 blur-3xl" />
      <div className="pointer-events-none absolute right-[8%] top-10 -z-10 h-56 w-80 rounded-full bg-[#161A22]/70 blur-3xl" />

      <div className="mx-auto max-w-7xl">
        <div className="max-w-4xl rounded-[28px] border border-[#2A303C] bg-[#161A22]/55 px-6 py-8 shadow-[0_18px_55px_rgba(53,82,110,0.07)] backdrop-blur-sm sm:px-8 sm:py-10">
          <SectionHeader
            eyebrow={eyebrow}
            title={title}
            description={description}
            className="max-w-3xl"
          />
          <div className="mt-7 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#929BAD]">
            <span className="h-px w-10 bg-[#242A36]" />
            Discipline · méthode · progression
          </div>
        </div>
      </div>
    </section>
  );
}
