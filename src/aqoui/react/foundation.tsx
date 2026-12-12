"use client";
import { Icon } from "@iconify/react";
import type { DOMAttributes, HTMLAttributes, ReactNode, Ref } from "react";
import { aqoGlyphs, aqoResolveIcon } from "../core/foundation";

/** DOM handlers for the main element: `onClick`, `onBlur`, `onFocus`, `onChange`… */
export type AqoEvents<E> = Omit<DOMAttributes<E>, "children" | "dangerouslySetInnerHTML">;
/** Plain HTML attributes: `id`, `title`, `aria-*`, `data-*`. Classes go in `extra`/`styles`, handlers in `events`. */
export type AqoAttrs<T extends HTMLAttributes<E>, E> = Omit<T, "className" | keyof DOMAttributes<E>> & {
  [key: `data-${string}`]: string | number | boolean | undefined;
};
/** Your own markup (replaces the default), or a function that receives the default parts so you can extend them. */
export type AqoChildren<Parts> = ReactNode | ((parts: Parts) => ReactNode);
export const aqoRenderChildren = <Parts,>(children: AqoChildren<Parts> | undefined, parts: Parts, fallback: ReactNode): ReactNode =>
  typeof children === "function" ? children(parts) : (children ?? fallback);

export const aqoMergeRefs =
  <T,>(...refs: Array<Ref<T> | undefined>) =>
  (node: T | null): void => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }
  };

export interface AqoIconProps {
  /** `"plus"` uses your default set, `"mdi:home"` picks any Iconify set, `"aqo:x"` is built in. */
  name: string;
  /** Tailwind classes, e.g. `"size-5 text-aqo-600"`. */
  className?: string;
}
/** **AqoIcon**: renders an icon from its name only (no `<>` tag needed). */
export function AqoIcon({ name, className }: AqoIconProps) {
  if (name.startsWith("aqo:")) {
    const d = aqoGlyphs[name.slice(4)];
    return d ? (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
        <path d={d} />
      </svg>
    ) : null;
  }
  return <Icon icon={aqoResolveIcon(name)} className={className} />;
}