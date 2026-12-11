"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import { navItems } from "@/data/siteData";

/* Coquille immersive des rubriques :
   · défilement fluide (Lenis), comme sur l'accueil ;
   · apparition des blocs au défilement ;
   · transition fluide entre rubriques : les blocs de la page glissent et
     s'effacent en cascade, puis ceux de la nouvelle rubrique arrivent du côté
     opposé. Le sens suit l'ordre du menu : vers une rubrique placée plus à
     gauche, la page part vers la droite ; vers une rubrique plus à droite,
     elle part vers la gauche (comme un carrousel). */

const EXIT_MS = 620;
const ENTER_MS = 950;

/* ordre des rubriques tel qu'affiché dans la barre de navigation */
const ORDER = [...navItems.map((item) => item.href), "/focus", "/account"];
function rank(path: string) {
  let best = -1;
  let len = -1;
  ORDER.forEach((href, i) => {
    const match = href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
    if (match && href.length > len) {
      best = i;
      len = href.length;
    }
  });
  return best === -1 ? ORDER.length : best;
}
const REVEAL_SELECTOR =
  'h2, h3, [class*="border"], [class*="shadow"], img, .glass, form, table, ul, ol, p';

const easeIn = (t: number) => t * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function animate(ms: number, step: (t: number) => void) {
  return new Promise<void>((resolve) => {
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      step(t);
      if (t < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

function blocksOf(main: HTMLElement) {
  let blocks = Array.from(main.children) as HTMLElement[];
  if (blocks.length === 1) blocks = Array.from(blocks[0].children) as HTMLElement[];
  return blocks.filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);
}

function topMost(list: HTMLElement[]) {
  const set = new Set(list);
  return list.filter((el) => {
    let p = el.parentElement;
    while (p) {
      if (set.has(p)) return false;
      p = p.parentElement;
    }
    return true;
  });
}

export function ImmersiveShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const busy = useRef(false);
  const pendingEnter = useRef(false);
  const reducedRef = useRef(false);

  /* défilement fluide */
  useEffect(() => {
    reducedRef.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedRef.current) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, allowNestedScroll: true, anchors: true });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  /* apparition des blocs au défilement */
  const reveal = useCallback(() => {
    const main = mainRef.current;
    if (!main || reducedRef.current) return;
    const candidates = Array.from(main.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)).filter(
      (el) => !el.closest("[data-no-reveal]") && !el.closest(".rv-done") && el.getBoundingClientRect().height > 0,
    );
    const items = topMost(candidates);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        visible.forEach((entry, i) => {
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          el.style.transitionDelay = `${Math.min(i, 8) * 70}ms`;
          el.classList.add("rv-in");
          window.setTimeout(() => {
            el.classList.remove("rv", "rv-in");
            el.classList.add("rv-done");
            el.style.transitionDelay = "";
          }, 1300 + Math.min(i, 8) * 70);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    /* ce qui est déjà à l'écran vient d'arriver avec la transition : on ne le cache pas */
    const fold = window.innerHeight * 0.92;
    items.forEach((el) => {
      if (el.getBoundingClientRect().top < fold) return;
      el.classList.add("rv");
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  /* direction courante : +1 = la page part vers la droite, -1 = vers la gauche */
  const dirRef = useRef(1);

  /* entrée d'une rubrique : les blocs arrivent du côté opposé, en cascade */
  const enter = useCallback(async () => {
    const main = mainRef.current;
    if (!main) return;
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    const blocks = blocksOf(main);
    main.style.setProperty("--dir", String(dirRef.current));
    main.classList.remove("slide-exit");
    blocks.forEach((el, i) => {
      el.classList.add("slide-block");
      el.style.setProperty("--i", String(Math.min(i, 6)));
    });
    main.style.setProperty("--slide-p", "0");
    main.classList.add("slide-enter");
    main.classList.remove("slide-wait");
    await animate(ENTER_MS, (t) => {
      main.style.setProperty("--slide-p", String(easeOut(t)));
    });
    main.classList.remove("slide-enter");
    main.style.removeProperty("--slide-p");
    blocks.forEach((el) => {
      el.classList.remove("slide-block");
      el.style.removeProperty("--i");
    });
    busy.current = false;
  }, []);

  /* sortie : les blocs glissent et s'effacent dans le sens de la navigation */
  const exitTo = useCallback(
    async (href: string, hard: boolean) => {
      const main = mainRef.current;
      if (!main) return;
      /* un clic pendant une transition n'est jamais perdu : on navigue tout de suite */
      if (busy.current) {
        if (hard) window.location.assign(href);
        else router.push(href, { scroll: false });
        return;
      }
      busy.current = true;
      const target = new URL(href, window.location.href).pathname;
      dirRef.current = rank(target) < rank(window.location.pathname) ? 1 : -1;
      if (!hard) router.prefetch(href);
      const blocks = blocksOf(main);
      main.style.setProperty("--dir", String(dirRef.current));
      blocks.forEach((el, i) => {
        el.classList.add("slide-block");
        el.style.setProperty("--i", String(Math.min(i, 6)));
      });
      main.style.setProperty("--slide-p", "0");
      main.classList.add("slide-exit");
      await animate(EXIT_MS, (t) => {
        main.style.setProperty("--slide-p", String(easeIn(t)));
      });
      if (hard) {
        window.location.assign(href);
        return;
      }
      main.classList.add("slide-wait");
      pendingEnter.current = true;
      router.push(href, { scroll: false });
      /* filet de sécurité si la navigation n'aboutit pas */
      window.setTimeout(() => {
        if (pendingEnter.current) {
          pendingEnter.current = false;
          void enter();
        }
      }, 6000);
    },
    [router, enter],
  );

  /* interception des liens internes */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (reducedRef.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a || a.target || a.hasAttribute("download")) return;
      const raw = a.getAttribute("href");
      if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return;
      const url = new URL(raw, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname.startsWith("/api") || url.pathname.startsWith("/auth/callback")) return;
      if (url.pathname === window.location.pathname) return;
      e.preventDefault();
      void exitTo(url.pathname + url.search + url.hash, url.pathname === "/");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [exitTo]);

  /* changement de rubrique effectif : entrée + apparitions */
  const firstRender = useRef(true);
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    /* après une navigation, le focus va au titre de la nouvelle page
       (sinon il reste sur le lien cliqué, qui n'existe plus) */
    if (firstRender.current) firstRender.current = false;
    else {
      const main = mainRef.current;
      const heading = main?.querySelector<HTMLElement>("h1");
      if (heading) {
        if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      } else main?.focus({ preventScroll: true });
    }
    const run = async () => {
      if (pendingEnter.current) {
        pendingEnter.current = false;
        await enter();
      }
      cleanup = reveal();
    };
    const id = requestAnimationFrame(() => void run());
    return () => {
      cancelAnimationFrame(id);
      cleanup?.();
    };
  }, [pathname, enter, reveal]);

  return <main ref={mainRef} id="contenu" tabIndex={-1} className="slide-main">{children}</main>;
}
