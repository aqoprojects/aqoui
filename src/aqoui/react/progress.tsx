"use client";
import type { HTMLAttributes, ReactNode } from "react";
import { aqoCx, aqoShows, type AqoShowDefault } from "../core/foundation";
import { aqoProgressBarClasses, aqoProgressCircleClasses, type AqoProgressCircleSize, type AqoProgressLabel, type AqoProgressSize } from "../core/styles";
import { aqoRenderChildren, type AqoAttrs, type AqoChildren, type AqoEvents } from "./foundation";

const aqoPercent = (value: number, max: number) => (max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0);

export interface AqoProgressParts { label: ReactNode; bar: ReactNode; value: ReactNode }
export interface AqoProgressParams {
  /** Current value (0 to `max`). */
  value?: number;
  /** Value that counts as 100%. */
  max?: number;
  /** `sm` 6px · `md` 8px · `lg` 12px bar. */
  size?: AqoProgressSize;
  /** `none` · `right` of the bar · `bottom` right-aligned under it · `floating` bubble above the fill's end. */
  labelPosition?: AqoProgressLabel;
  /** `label`: heading above the bar (also its aria-label) · `value`: replaces the "40%" text. */
  texts?: { label?: string; value?: string };
  /** `track` / `fill`: classes for the grey track and coloured fill. */
  styles?: { label?: string; value?: string; track?: string; fill?: string };
  /** `root`: outer wrapper · `track`: the bar track. */
  extra?: { root?: string; track?: string };
  events?: AqoEvents<HTMLDivElement>;
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "value">;
  /** Your own markup, or `({ label, bar, value }) => …`. */
  children?: AqoChildren<AqoProgressParts>;
}

/**
 * **AqoProgress**: horizontal progress bar.
 * - `value` / `max` · progress
 * - `size` · sm, md, lg
 * - `labelPosition` · none, right, bottom, floating
 * - `texts` · `{ label, value }`
 * - `styles` · `{ label, value, track, fill }`
 * - `extra` · `{ root, track }`
 * - `events` / `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoProgress({ value = 0, max = 100, size = "md", labelPosition = "none", texts, styles, extra, events, attrs, showDefault, children }: AqoProgressParams) {
  const pct = aqoPercent(value, max);
  const valueText = texts?.value ?? `${Math.round(pct)}%`;
  const c = aqoProgressBarClasses({ size, label: labelPosition });
  const showValue = labelPosition !== "none" && aqoShows(showDefault, "value");
  const parts: AqoProgressParts = {
    label: texts?.label && aqoShows(showDefault, "label") ? <span className={aqoCx(c.heading, styles?.label)}>{texts.label}</span> : null,
    bar: (
      <div className={c.wrap}>
        <div role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={valueText} aria-label={texts?.label} className={aqoCx(c.track, styles?.track, extra?.track)}>
          <div className={aqoCx(c.fill, styles?.fill)} style={{ width: `${pct}%` }} />
        </div>
        {showValue && labelPosition === "floating" && (
          <span className={aqoCx(c.floating, styles?.value)} style={{ left: `clamp(1.5rem, ${pct}%, calc(100% - 1.5rem))` }}>{valueText}</span>
        )}
      </div>
    ),
    value: showValue && labelPosition !== "floating" ? <span className={aqoCx(c.value, styles?.value)}>{valueText}</span> : null,
  };
  return (
    <div {...attrs} {...events} className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
      {aqoRenderChildren(children, parts, (
        <>
          {parts.label}
          <div className={c.row}>{parts.bar}{labelPosition === "right" && parts.value}</div>
          {labelPosition === "bottom" && parts.value}
        </>
      ))}
    </div>
  );
}

export interface AqoProgressCircleParams {
  value?: number;
  max?: number;
  /** `xxs` 56px (value inside, label below) · `xs` 160 · `sm` 200 · `md` 240 · `lg` 320. All shrink on small screens. */
  size?: AqoProgressCircleSize;
  /** `circle` full ring · `half` semicircle gauge. */
  shape?: "circle" | "half";
  /** `label`: small text above the value (e.g. "Orders delivered") · `value`: replaces "40%". */
  texts?: { label?: string; value?: string };
  /** `track` / `fill`: classes for the arcs (use `text-*` colours, e.g. `"text-green-500"`). */
  styles?: { label?: string; value?: string; track?: string; fill?: string };
  /** `root`: outer wrapper · `dial`: the ring box. */
  extra?: { root?: string; dial?: string };
  events?: AqoEvents<HTMLDivElement>;
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "value">;
  children?: AqoChildren<{ ring: ReactNode; label: ReactNode; value: ReactNode }>;
}

/**
 * **AqoProgressCircle**: ring or half-ring progress with a centred value.
 * - `value` / `max` · progress
 * - `size` · xxs, xs, sm, md, lg
 * - `shape` · circle or half
 * - `texts` · `{ label, value }`
 * - `styles` · `{ label, value, track, fill }`
 * - `extra` · `{ root, dial }`
 * - `events` / `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoProgressCircle({ value = 0, max = 100, size = "md", shape = "circle", texts, styles, extra, events, attrs, showDefault, children }: AqoProgressCircleParams) {
  const pct = aqoPercent(value, max);
  const c = aqoProgressCircleClasses({ size, shape });
  const half = shape === "half";
  const r = 50 - c.stroke / 2;
  const valueText = texts?.value ?? `${Math.round(pct)}%`;
  const arc = `M ${c.stroke / 2} 50 A ${r} ${r} 0 0 1 ${100 - c.stroke / 2} 50`;
  const common = { fill: "none", stroke: "currentColor", strokeWidth: c.stroke, strokeLinecap: "round", pathLength: 100 } as const;
  const ring = (
    <svg viewBox={half ? `0 0 100 ${50 + c.stroke / 2}` : "0 0 100 100"} aria-hidden="true" className={c.svg}>
      {half
        ? <path d={arc} {...common} className={aqoCx(c.track, styles?.track)} />
        : <circle cx={50} cy={50} r={r} {...common} className={aqoCx(c.track, styles?.track)} />}
      {pct > 0 && (half
        ? <path d={arc} {...common} strokeDasharray={`${pct} 100`} className={aqoCx(c.fill, styles?.fill)} />
        : <circle cx={50} cy={50} r={r} {...common} strokeDasharray={`${pct} 100`} transform="rotate(-90 50 50)" className={aqoCx(c.fill, styles?.fill)} />)}
    </svg>
  );
  const parts = {
    ring,
    label: texts?.label && aqoShows(showDefault, "label") ? <span className={aqoCx(c.label, styles?.label)}>{texts.label}</span> : null,
    value: aqoShows(showDefault, "value") ? <span className={aqoCx(c.value, styles?.value)}>{valueText}</span> : null,
  };
  return (
    <div {...attrs} {...events} className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
      {aqoRenderChildren(children, parts, (
        <>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={valueText} aria-label={texts?.label} className={aqoCx(c.dial, extra?.dial)}>
            {parts.ring}
            <div className={c.center}>{size === "xxs" ? parts.value : <>{parts.label}{parts.value}</>}</div>
          </div>
          {size === "xxs" && parts.label}
        </>
      ))}
    </div>
  );
}