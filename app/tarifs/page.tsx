import { Check } from "lucide-react";
import { PremiumButton } from "@/components/PremiumButton";
import { CheckoutButton } from "@/components/CheckoutButton";
import { Reveal } from "@/components/Reveal";
import { SectionHeader } from "@/components/SectionHeader";
import { pricingPlans } from "@/data/siteData";

export const metadata = { title: "Tarifs | Menta Prépa" };

export default function TarifsPage() {
  return (
    <>
      <section id="tarifs" className="scroll-mt-24 px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Reveal><SectionHeader eyebrow="Abonnements" title="Choisis le rythme qui te convient." align="center" /></Reveal>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {pricingPlans.map((plan, index) => (
              <Reveal key={plan.name} delay={index * 0.06}>
                <div className={`h-full rounded-[4px] border p-6 shadow-sm ${plan.featured ? "border-[#181714]/35 bg-[#FCFBF9]" : "border-[#E4DED2]/10 bg-[#FCFBF9]/60"}`}>
                  <div className="flex items-start justify-between gap-4"><div><h3 className="text-xl font-semibold text-frost">{plan.name}</h3><p className="mt-2 text-sm text-muted">{plan.description}</p></div>{plan.featured ? <span className="rounded-full bg-[#FCFBF9] px-3 py-1 text-xs font-semibold text-frost">Conseillé</span> : null}</div>
                  <p className="mt-8 text-4xl font-semibold text-frost">{plan.price}<span className="text-sm font-medium text-muted"> / mois</span></p>
                  <div className="mt-8 grid gap-3">{plan.features.map((feature) => <div key={feature} className="flex items-center gap-3 text-sm text-frost/85"><Check className="h-4 w-4 text-mint" />{feature}</div>)}</div>
                  {plan.name === "Gratuit" ? (
                    <PremiumButton href="/auth" variant="secondary" className="mt-8 w-full">Créer mon compte</PremiumButton>
                  ) : (
                    <CheckoutButton plan={plan.name === "Étudiant Plus" ? "etudiant_plus" : "prepa_pro"} featured={Boolean(plan.featured)} />
                  )}
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal><p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-6 text-muted">Le planning, les fiches, les quiz et le mode Focus sont inclus dans toutes les offres. Seul le nombre de messages au coach IA change ; le compteur repart à zéro chaque mois.</p></Reveal>
        </div>
      </section>
    </>
  );
}
