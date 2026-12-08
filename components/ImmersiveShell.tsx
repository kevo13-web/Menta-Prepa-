"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";

/* Coquille immersive des rubriques :
   · défilement fluide (Lenis), comme sur l'accueil ;
   · apparition des blocs au défilement ;
   · transition « miel » entre rubriques : les éléments de la page sont aspirés
     vers la droite en se déformant comme un miel visqueux, une nappe de miel
     traverse l'écran, puis la nouvelle rubrique coule depuis la gauche. */

const EXIT_MS = 820;
const ENTER_MS = 900;
const REVEAL_SELECTOR =
  'h2, h3, [class*="border"], [class*="shadow"], img, .glass, form, table, ul, ol, p';

const easeIn = (t: number) => t * t * t;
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
  const sheetRef = useRef<HTMLDivElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const busy = useRef(false);
  const pendingEnter = useRef(false);
  const reducedRef = useRef(false);

  /* défilement fluide */
  useEffect(() => {
    reducedRef.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedRef.current) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, allowNestedScroll: true });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const setGoo = useCallback((amount: number) => {
    dispRef.current?.setAttribute("scale", String(Math.round(amount * 150)));
    blurRef.current?.setAttribute("stdDeviation", (amount * 5).toFixed(2));
    turbRef.current?.setAttribute("baseFrequency", `${(0.004 + amount * 0.004).toFixed(4)} ${(0.018 + amount * 0.01).toFixed(4)}`);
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
    items.forEach((el) => {
      el.classList.add("rv");
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  /* entrée d'une rubrique : la page coule depuis la gauche, la nappe de miel se retire */
  const enter = useCallback(async () => {
    const main = mainRef.current;
    const sheet = sheetRef.current;
    if (!main) return;
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    const blocks = blocksOf(main);
    main.classList.remove("honey-exit");
    main.classList.add("honey-enter");
    blocks.forEach((el, i) => {
      el.classList.add("honey-block");
      el.style.setProperty("--i", String(Math.min(i, 6)));
    });
    main.style.setProperty("--honey-p", "0");
    main.classList.remove("honey-wait");
    await animate(ENTER_MS, (t) => {
      const e = easeOut(t);
      setGoo((1 - e) * 0.6);
      main.style.setProperty("--honey-p", String(e));
      if (sheet) sheet.style.transform = `translateX(${e * 115}%)`;
    });
    main.classList.remove("honey-enter");
    main.style.removeProperty("--honey-p");
    blocks.forEach((el) => {
      el.classList.remove("honey-block");
      el.style.removeProperty("--i");
    });
    if (sheet) {
      sheet.style.transform = "translateX(-115%)";
      sheet.style.visibility = "hidden";
    }
    setGoo(0);
    busy.current = false;
  }, [setGoo]);

  /* sortie : les éléments sont aspirés vers la droite, la nappe de miel les suit */
  const exitTo = useCallback(
    async (href: string, hard: boolean) => {
      const main = mainRef.current;
      const sheet = sheetRef.current;
      if (!main || busy.current) return;
      busy.current = true;
      if (!hard) router.prefetch(href);
      const blocks = blocksOf(main);
      blocks.forEach((el, i) => {
        el.classList.add("honey-block");
        el.style.setProperty("--i", String(Math.min(i, 6)));
      });
      main.style.setProperty("--honey-p", "0");
      main.classList.add("honey-exit");
      if (sheet) {
        sheet.style.visibility = "visible";
        sheet.style.transform = "translateX(-115%)";
      }
      await animate(EXIT_MS, (t) => {
        const e = easeIn(t);
        setGoo(Math.min(1, t * 1.4));
        main.style.setProperty("--honey-p", String(e));
        if (sheet) sheet.style.transform = `translateX(${-115 + easeOut(Math.max(0, (t - 0.25) / 0.75)) * 115}%)`;
      });
      if (hard) {
        window.location.assign(href);
        return;
      }
      main.classList.add("honey-wait");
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
    [router, enter, setGoo],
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
  useEffect(() => {
    let cleanup: (() => void) | undefined;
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

  return (
    <>
      <svg className="honey-defs" aria-hidden="true" width="0" height="0">
        <filter id="honey" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0.004 0.018" numOctaves={2} seed={7} result="noise" />
          <feDisplacementMap ref={dispRef} in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" result="warp" />
          <feGaussianBlur ref={blurRef} in="warp" stdDeviation="0" result="soft" />
          <feColorMatrix in="soft" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 14 -5" result="goo" />
          <feComposite in="warp" in2="goo" operator="atop" />
        </filter>
        <filter id="honey-edge" x="-10%" y="-5%" width="125%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.03" numOctaves={2} seed={3} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="90" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <main ref={mainRef} className="honey-main">{children}</main>
      <div ref={sheetRef} className="honey-sheet" aria-hidden="true" style={{ visibility: "hidden", transform: "translateX(-115%)" }}>
        <div className="honey-sheet-body" />
      </div>
    </>
  );
}
