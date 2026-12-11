"use client";

import { useEffect, useRef } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Comportement clavier commun aux fenêtres et panneaux :
 * - Échap ferme ;
 * - le focus entre dans le panneau à l'ouverture ;
 * - Tab reste dans le panneau quand `trap` est vrai (fenêtre modale) ;
 * - le focus revient sur l'élément d'origine à la fermeture.
 */
export function useDialog<T extends HTMLElement>(open: boolean, onClose: () => void, { trap = true } = {}) {
  const ref = useRef<T>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const node = ref.current;
    const items = () => Array.from(node?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter((el) => el.offsetParent !== null || el === document.activeElement);

    const first = node?.querySelector<HTMLElement>("[data-autofocus]") ?? items()[0] ?? node;
    first?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      /* un composant intérieur a déjà traité la touche (ex. Échap sur un sticker) */
      if (event.defaultPrevented) return;
      if (event.key === "Escape") {
        event.stopPropagation();
        closeRef.current();
        return;
      }
      if (!trap || event.key !== "Tab" || !node) return;
      const list = items();
      if (list.length === 0) {
        event.preventDefault();
        return;
      }
      const head = list[0];
      const tail = list[list.length - 1];
      if (event.shiftKey && (document.activeElement === head || !node.contains(document.activeElement))) {
        event.preventDefault();
        tail.focus();
      } else if (!event.shiftKey && document.activeElement === tail) {
        event.preventDefault();
        head.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (previous && document.contains(previous)) previous.focus({ preventScroll: true });
    };
  }, [open, trap]);

  return ref;
}
