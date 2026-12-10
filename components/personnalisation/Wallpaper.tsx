"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";
import type { Personnalisation, WallItem } from "@/lib/personnalisation/types";

type Props = {
  settings: Personnalisation;
  urls: Record<string, string>;
  editing: boolean;
  onChange: (items: WallItem[]) => void;
};

type Gesture =
  | { kind: "move"; id: string; dx: number; dy: number }
  | { kind: "scale"; id: string; cx: number; cy: number; d0: number; a0: number; size0: number; rot0: number };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Fond d'écran de l'élève : image plein écran (facultative) + stickers et images posés.
 * Derrière le contenu en temps normal ; au premier plan et manipulable en mode édition.
 */
export function Wallpaper({ settings, urls, editing, onChange }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const items = settings.items;
  const wall = settings.wallpaper ? urls[settings.wallpaper.imageId] : undefined;
  const hasContent = items.length > 0 || !!wall;

  if (!hasContent && !editing) return null;

  const patch = (id: string, p: Partial<WallItem>) => onChange(items.map((it) => (it.id === id ? { ...it, ...p } : it)));

  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g) return;
    const W = window.innerWidth, H = window.innerHeight;
    if (g.kind === "move") {
      patch(g.id, { x: clamp((e.clientX - g.dx) / W, 0, 1), y: clamp((e.clientY - g.dy) / H, 0, 1) });
    } else {
      const d = Math.hypot(e.clientX - g.cx, e.clientY - g.cy);
      const a = (Math.atan2(e.clientY - g.cy, e.clientX - g.cx) * 180) / Math.PI;
      patch(g.id, { size: clamp((g.size0 * d) / Math.max(g.d0, 1), 3, 90), rot: Math.round(g.rot0 + a - g.a0) });
    }
  };
  const end = () => { gesture.current = null; };

  const startMove = (e: React.PointerEvent, it: WallItem) => {
    if (!editing) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setSelected(it.id);
    gesture.current = { kind: "move", id: it.id, dx: e.clientX - it.x * window.innerWidth, dy: e.clientY - it.y * window.innerHeight };
  };

  const startScale = (e: React.PointerEvent, it: WallItem) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    const cx = it.x * window.innerWidth, cy = it.y * window.innerHeight;
    gesture.current = {
      kind: "scale", id: it.id, cx, cy,
      d0: Math.hypot(e.clientX - cx, e.clientY - cy),
      a0: (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI,
      size0: it.size, rot0: it.rot,
    };
  };

  const bringToFront = (id: string) => {
    const it = items.find((i) => i.id === id);
    if (it) onChange([...items.filter((i) => i.id !== id), it]);
  };

  return (
    <div
      className={`perso-ui perso-wall${editing ? " is-editing" : ""}`}
      aria-hidden={!editing}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onPointerDown={() => editing && setSelected(null)}
    >
      {wall && (
        <div className="perso-wall-image" style={{ backgroundImage: `url("${wall}")` }}>
          <div className="perso-wall-veil" style={{ opacity: settings.wallpaper?.veil ?? 0.45 }} />
        </div>
      )}
      {items.map((it) => {
        const url = it.kind === "image" && it.imageId ? urls[it.imageId] : undefined;
        if (it.kind === "image" && !url) return null;
        const isSel = editing && selected === it.id;
        return (
          <div
            key={it.id}
            className={`perso-item${isSel ? " is-selected" : ""}`}
            style={{ left: `${it.x * 100}vw`, top: `${it.y * 100}vh`, transform: `translate(-50%, -50%) rotate(${it.rot}deg)` }}
            onPointerDown={(e) => startMove(e, it)}
            onDoubleClick={() => editing && bringToFront(it.id)}
          >
            {it.kind === "sticker" ? (
              <span className="perso-sticker" style={{ fontSize: `${it.size}vmin` }}>{it.emoji}</span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="perso-photo" src={url} alt="" draggable={false} style={{ width: `${it.size * 1.6}vmin` }} />
            )}
            {isSel && (
              <>
                <button
                  type="button"
                  className="perso-handle perso-handle-del"
                  aria-label="Retirer"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => { e.stopPropagation(); onChange(items.filter((i) => i.id !== it.id)); setSelected(null); }}
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                </button>
                <span
                  className="perso-handle perso-handle-scale"
                  role="slider"
                  aria-label="Taille et rotation"
                  aria-valuenow={Math.round(it.size)}
                  onPointerDown={(e) => startScale(e, it)}
                />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
