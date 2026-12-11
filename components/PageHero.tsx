"use client";

import { Fragment, useRef } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
};

/* Photos Unsplash par rubrique (même registre que l'accueil immersif). */
const HERO_IMAGES: Record<string, { id: string; alt: string }> = {
  "/planning": { id: "photo-1639300505533-9921527d6a50", alt: "Étudiant à son bureau sous une lampe" },
  "/fiches": { id: "photo-1769794371055-54436b54577e", alt: "Bureau avec livre ouvert et notes" },
  "/coaching": { id: "photo-1768501324377-879ba189d346", alt: "Étudiant qui écrit dans un carnet" },
  "/dashboard": { id: "photo-1690788210614-9052cffd8a14", alt: "Étudiant devant son ordinateur" },
  "/conseils": { id: "photo-1741699428220-65f37f3fbbcb", alt: "Étudiants qui travaillent dans une bibliothèque" },
};
const FALLBACK = { id: "photo-1722248540590-ba8b7af1d7b2", alt: "Grande salle de lecture d’une bibliothèque" };
const src = (id: string, w = 1800) => `https://images.unsplash.com/${id}?w=${w}&h=${Math.round(w * 2 / 3)}&fit=crop&crop=entropy&q=75&fm=jpg`;
/* sur téléphone, une photo plus légère et cadrée en hauteur */
const srcMobile = (id: string) => `https://images.unsplash.com/${id}?w=800&h=1400&fit=crop&crop=entropy&q=72&fm=jpg`;

/* Héros immersif : titre révélé mot à mot, puis au défilement la photo
   naît sous le titre et grandit jusqu'au plein écran (scène épinglée). */
export function PageHero({ eyebrow, title, description }: PageHeroProps) {
  const pathname = usePathname();
  const image = HERO_IMAGES[pathname] ?? FALLBACK;
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const clip = useTransform(scrollYProgress, [0, 0.75], ["inset(58% 5% 6% 52%)", "inset(0% 0% 0% 0%)"]);
  const scale = useTransform(scrollYProgress, [0, 0.75], [1.25, 1]);
  const copyOpacity = useTransform(scrollYProgress, [0.05, 0.4], [1, 0]);
  const copyY = useTransform(scrollYProgress, [0, 0.4], ["0vh", "-12vh"]);
  const veil = useTransform(scrollYProgress, [0.55, 0.95], [0, 0.55]);
  const words = title.split(" ");

  return (
    <section ref={ref} className="menta-hero" data-no-reveal style={reduced ? { height: "auto" } : undefined}>
      <div className="menta-hero-pin">
        <motion.div className="menta-hero-media" style={reduced ? { clipPath: "inset(60% 0 0 0)" } : { clipPath: clip }}>
          <picture>
            <source media="(max-width: 700px)" srcSet={srcMobile(image.id)} />
            <source media="(max-width: 1300px)" srcSet={src(image.id, 1300)} />
            <motion.img src={src(image.id)} alt={image.alt} width={1800} height={1200} {...{ fetchpriority: "high" }} style={reduced ? undefined : { scale }} decoding="async" />
          </picture>
          <motion.div className="menta-hero-veil" style={{ opacity: veil }} />
        </motion.div>

        <motion.div className="menta-hero-copy" style={reduced ? undefined : { opacity: copyOpacity, y: copyY }}>
          <motion.p
            className="menta-mono text-muted"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
          >
            {eyebrow.toUpperCase()} — MENTA PRÉPA
          </motion.p>
          <h1 className="menta-hero-title">
            {words.map((word, i) => (
              <Fragment key={`${word}-${i}`}>
              <span className="menta-hero-word">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.9, delay: 0.1 + i * 0.05, ease: [0.19, 1, 0.22, 1] }}
                >
                  {word}
                </motion.span>
              </span>{" "}
              </Fragment>
            ))}
          </h1>
          <motion.p
            className="menta-hero-desc"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35 + words.length * 0.05, ease: [0.19, 1, 0.22, 1] }}
          >
            {description}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
