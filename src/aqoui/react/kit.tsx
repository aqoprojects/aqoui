import { Icon } from "@iconify/react";
import { clsx, type ClassValue } from "clsx";
import {
  useCallback,
  useRef,
  useState,
  type DOMAttributes,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { twMerge } from "tailwind-merge";

/* ------------------------------------------------------------------ */
/*  Shared helpers for the last six base components                    */
/*  (toggle, tooltip, slider, tag, text editor, video player).         */
/*  Internal: this file is NOT exported from index.ts.                 */
/* ------------------------------------------------------------------ */

/** Merge class names; when two Tailwind classes clash, the last one wins. */
export function cx(...values: ClassValue[]): string {
  return twMerge(clsx(values));
}

/** `true` / `false` for every part, or a per-part record (missing parts stay `true`). */
export type KitShowDefault<P extends string> = boolean | Partial<Record<P, boolean>>;

export function kitShows<P extends string>(value: KitShowDefault<P> | undefined, part: P): boolean {
  if (value === undefined) return true;
  if (typeof value === "boolean") return value;
  return value[part] ?? true;
}

/** DOM handlers for an element (onClick, onFocus, …) plus your own custom events `X`. */
export type KitEvents<E extends Element, X = object> = Omit<
  DOMAttributes<E>,
  "children" | "dangerouslySetInnerHTML"
> &
  X;

/** Plain children, or a function that receives the default parts so you can rearrange them. */
export type KitChildren<P extends string> = ReactNode | ((parts: Record<P, ReactNode>) => ReactNode);

export function kitRender<P extends string>(
  children: KitChildren<P> | undefined,
  parts: Record<P, ReactNode>,
  fallback: ReactNode = null,
): ReactNode {
  if (children === undefined) return fallback;
  return typeof children === "function" ? children(parts) : children;
}

/** Point several refs (callback or object) at one element. */
export function kitMergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as MutableRefObject<T | null>).current = node;
    }
  };
}

/** `value` given -> controlled; otherwise the hook keeps the state itself. */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
) {
  const [inner, setInner] = useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [current, set] as const;
}

export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** 75 -> "01:15", 3725 -> "1:02:05". */
export function kitFormatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const s = Math.floor(seconds % 60);
  const m = Math.floor((seconds / 60) % 60);
  const h = Math.floor(seconds / 3600);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/**
 * Pointer dragging along an element's width. Spread the result on the element
 * that `ref` points to. `onDrag` receives a 0..1 ratio on start, move and end.
 */
export function useRatioDrag(
  ref: RefObject<HTMLElement | null>,
  onDrag: (ratio: number, phase: "start" | "move" | "end", event: ReactPointerEvent<HTMLElement>) => void,
  disabled?: boolean,
) {
  const dragging = useRef(false);
  const ratioOf = (e: ReactPointerEvent<HTMLElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return clamp((e.clientX - rect.left) / rect.width, 0, 1);
  };
  const finish = (e: ReactPointerEvent<HTMLElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    onDrag(ratioOf(e), "end", e);
  };
  return {
    onPointerDown(e: ReactPointerEvent<HTMLElement>) {
      if (disabled || e.button !== 0) return;
      dragging.current = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      onDrag(ratioOf(e), "start", e);
    },
    onPointerMove(e: ReactPointerEvent<HTMLElement>) {
      if (dragging.current) onDrag(ratioOf(e), "move", e);
    },
    onPointerUp: finish,
    onPointerCancel: finish,
  };
}

/* ------------------------------ icons ------------------------------ */

const GLYPHS: Record<string, ReactNode> = {
  x: <path d="M18 6 6 18M6 6l12 12" />,
  check: <path d="M20 6 9 17l-5-5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  "arrow-right": <path d="M5 12h14M12 5l7 7-7 7" />,
  user: (
    <>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  spinner: <path d="M21 12a9 9 0 1 1-6.219-8.56" />,
};

/**
 * Icon by name only.
 * - `"plus"` -> default set (lucide)
 * - `"mdi:home"` -> any Iconify set
 * - `"aqo:x"` -> built-in glyph (x, check, plus, minus, arrow-right, user, spinner)
 */
export function KitIcon({ name, className }: { name: string; className?: string }) {
  if (name.startsWith("aqo:")) {
    const key = name.slice(4);
    const glyph = GLYPHS[key];
    if (!glyph) return null;
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cx("shrink-0", key === "spinner" && "animate-spin", className)}
      >
        {glyph}
      </svg>
    );
  }
  return (
    <Icon
      icon={name.includes(":") ? name : `lucide:${name}`}
      aria-hidden="true"
      className={cx("shrink-0", className)}
    />
  );
}

/* --------------------------- sample data --------------------------- */

export const kitSample = {
  people: [
    { name: "Adaeze Nwosu", email: "adaeze.nwosu@gmail.com", city: "Enugu", place: "Independence Layout", photo: "https://i.pravatar.cc/96?img=47" },
    { name: "Tunde Adeyemi", email: "tunde.adeyemi@yahoo.com", city: "Lagos", place: "Lekki Phase 1", photo: "https://i.pravatar.cc/96?img=12" },
    { name: "Zainab Yusuf", email: "zainab.yusuf@outlook.com", city: "Kano", place: "Nassarawa GRA", photo: "https://i.pravatar.cc/96?img=32" },
    { name: "Chinedu Okafor", email: "chinedu.okafor@gmail.com", city: "Port Harcourt", place: "Trans-Amadi", photo: "https://i.pravatar.cc/96?img=15" },
    { name: "Ngozi Eze", email: "ngozi.eze@gmail.com", city: "Abuja", place: "Wuse II", photo: "https://i.pravatar.cc/96?img=45" },
  ],
  cities: ["Lagos", "Abuja", "Port Harcourt", "Kano", "Ibadan", "Enugu", "Kaduna", "Benin City"],
  flags: {
    Nigeria: "https://flagcdn.com/w40/ng.png",
    Ghana: "https://flagcdn.com/w40/gh.png",
    Kenya: "https://flagcdn.com/w40/ke.png",
    "South Africa": "https://flagcdn.com/w40/za.png",
  },
} as const;

/* ------------------------ showcase page chrome --------------------- */

export function KitPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 p-4 sm:p-8">
      <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      {children}
    </div>
  );
}

export function KitSection({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      <div
        className={cx(
          "flex flex-wrap items-start gap-x-8 gap-y-6 rounded-xl border border-dashed border-aqo-300 p-4 sm:p-6",
          className,
        )}
      >
        {children}
      </div>
    </section>
  );
}