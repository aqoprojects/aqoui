import { useId, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from "react";
import {
  KitPage,
  KitSection,
  clamp,
  cx,
  kitShows,
  useControllable,
  useRatioDrag,
  type KitEvents,
  type KitShowDefault,
} from "./kit";

/** A single number, or a `[min, max]` pair for a range slider. */
export type AqoSliderValue = number | readonly [number, number];
export type AqoSliderLabelPosition = "none" | "bottom" | "floating";
export type AqoSliderPart = "label" | "value";

/** What a custom label (`children`) receives for each handle. */
export interface AqoSliderLabelContext {
  value: number;
  /** 0 for the single / lower handle, 1 for the upper handle. */
  index: number;
  /** The value after `formatValue`. */
  formatted: ReactNode;
}

export interface AqoSliderProps {
  /** Controlled value: a number, or `[from, to]` for a range. Pair it with `events.onValueChange`. */
  value?: AqoSliderValue;
  /** Initial value when you do not control it. An array makes it a range slider. */
  defaultValue?: AqoSliderValue;
  /** Two handles. Optional when `value` or `defaultValue` is an array. */
  range?: boolean;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** @default 1 */
  step?: number;
  /** Smallest gap allowed between the two handles (range only). @default 0 */
  minDistance?: number;
  disabled?: boolean;
  /** Form name. A range posts `name_min` and `name_max`. */
  name?: string;
  id?: string;
  /** `none`, `bottom` (value under each handle) or `floating` (bubble above each handle). @default "none" */
  labelPosition?: AqoSliderLabelPosition;
  /** Turns a number into what is shown (bubble, bottom text, screen readers). @default (v) => String(v) */
  formatValue?: (value: number) => ReactNode;
  /** Each text is independent: a `label` above the slider and the names read by screen readers for the handles. */
  texts?: { label?: ReactNode; minHandle?: string; maxHandle?: string; handle?: string };
  /** `false` hides every default part, or choose per part: `{ value: false }`. */
  showDefault?: KitShowDefault<AqoSliderPart>;
  /** Extra Tailwind classes for outer and inner elements. */
  extra?: Partial<Record<"root" | "label" | "track" | "fill" | "handle" | "bubble" | "valueText", string>>;
  /** Tailwind classes for the text tags. */
  styles?: Partial<Record<"label" | "bubble" | "valueText", string>>;
  /** DOM handlers for the slider area, plus `onValueChange(value)` (on every move) and `onValueCommit(value)` (when the user lets go). */
  events?: KitEvents<
    HTMLDivElement,
    {
      onValueChange?: (value: AqoSliderValue) => void;
      onValueCommit?: (value: AqoSliderValue) => void;
    }
  >;
  /** Your own label for every handle, replacing the formatted value. Pass elements or a function `({ value, index, formatted }) => …`. */
  children?: ReactNode | ((ctx: AqoSliderLabelContext) => ReactNode);
  /** Ref to the outer element. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Slider with one handle, or two for a range. Drag, click the track, or use the
 * keyboard (arrows, PageUp/PageDown, Home/End).
 *
 * @param value / defaultValue - a number, or `[from, to]` for a range
 * @param min / max / step - numeric limits
 * @param minDistance - smallest gap between the two range handles
 * @param labelPosition - `"none"` | `"bottom"` | `"floating"`
 * @param formatValue - turns a number into text, e.g. `(v) => "₦" + v.toLocaleString("en-NG")`
 * @param texts - `{ label, minHandle, maxHandle, handle }`
 * @param showDefault - `false` or `{ label, value }`
 * @param extra - Tailwind for `root | label | track | fill | handle | bubble | valueText`
 * @param styles - Tailwind for `label | bubble | valueText`
 * @param events - DOM handlers plus `onValueChange` and `onValueCommit`
 * @param children - custom label content for each handle
 */
export function AqoSlider({
  value,
  defaultValue,
  range,
  min = 0,
  max = 100,
  step = 1,
  minDistance = 0,
  disabled,
  name,
  id,
  labelPosition = "none",
  formatValue = (v) => String(v),
  texts,
  showDefault,
  extra,
  styles,
  events,
  children,
  ref,
}: AqoSliderProps) {
  const labelId = useId();
  const { onValueChange, onValueCommit, ...dom } = events ?? {};
  const isRange = Boolean(range) || Array.isArray(value) || Array.isArray(defaultValue);
  const initial: AqoSliderValue = defaultValue ?? (isRange ? [min, max] : min);
  const [current, setCurrent] = useControllable<AqoSliderValue>(value, initial, onValueChange);

  const vals: number[] = Array.isArray(current)
    ? [...(current as readonly number[])]
    : isRange
      ? [current as number, max]
      : [current as number];
  const latest = useRef<AqoSliderValue>(current);
  latest.current = current;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const handleRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeIndex = useRef(0);
  const [dragging, setDragging] = useState<number | null>(null);
  const [raised, setRaised] = useState(0);

  const places = (n: number) => (String(n).split(".")[1] ?? "").length;
  const decimals = Math.max(places(step), places(min));
  const snap = (raw: number) =>
    clamp(Number((Math.round((raw - min) / step) * step + min).toFixed(decimals)), min, max);
  const pct = (v: number) => (max === min ? 0 : ((v - min) / (max - min)) * 100);

  const setHandle = (index: number, raw: number) => {
    let next = snap(raw);
    if (isRange) {
      next = index === 0 ? Math.min(next, vals[1] - minDistance) : Math.max(next, vals[0] + minDistance);
      next = clamp(next, min, max);
    }
    if (next === vals[index]) return;
    const out: AqoSliderValue = isRange
      ? index === 0
        ? [next, vals[1]]
        : [vals[0], next]
      : next;
    latest.current = out;
    setCurrent(out);
  };

  const drag = useRatioDrag(
    trackRef,
    (ratio, phase, e) => {
      const raw = min + ratio * (max - min);
      if (phase === "start") {
        const onHandle = (e.target as HTMLElement).closest<HTMLElement>("[data-handle]");
        let index = onHandle ? Number(onHandle.dataset.handle) : 0;
        if (!onHandle && isRange) {
          const d0 = Math.abs(raw - vals[0]);
          const d1 = Math.abs(raw - vals[1]);
          index = d0 === d1 ? (raw > vals[0] ? 1 : 0) : d0 < d1 ? 0 : 1;
        }
        activeIndex.current = index;
        setDragging(index);
        setRaised(index);
        handleRefs.current[index]?.focus({ preventScroll: true });
        if (!onHandle) setHandle(index, raw);
      } else if (phase === "move") {
        setHandle(activeIndex.current, raw);
      } else {
        setDragging(null);
        onValueCommit?.(latest.current);
      }
    },
    disabled,
  );

  const onKeyDown = (index: number, e: KeyboardEvent<HTMLElement>) => {
    const big = Math.max(step, (max - min) / 10);
    const v = vals[index];
    let raw: number;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        raw = v + step;
        break;
      case "ArrowLeft":
      case "ArrowDown":
        raw = v - step;
        break;
      case "PageUp":
        raw = v + big;
        break;
      case "PageDown":
        raw = v - big;
        break;
      case "Home":
        raw = min;
        break;
      case "End":
        raw = max;
        break;
      default:
        return;
    }
    e.preventDefault();
    setHandle(index, raw);
    onValueCommit?.(latest.current);
  };

  const showValue = labelPosition !== "none" && kitShows(showDefault, "value");
  const fillStart = isRange ? pct(vals[0]) : 0;
  const fillEnd = isRange ? pct(vals[1]) : pct(vals[0]);

  const renderLabel = (v: number, index: number) => {
    const formatted = formatValue(v);
    if (typeof children === "function") return children({ value: v, index, formatted });
    return children ?? formatted;
  };

  const handleName = (i: number) =>
    isRange ? (i === 0 ? texts?.minHandle ?? "Minimum" : texts?.maxHandle ?? "Maximum") : texts?.handle;

  return (
    <div ref={ref} id={id} className={cx("w-full", disabled && "opacity-50", extra?.root)}>
      {texts?.label && kitShows(showDefault, "label") && (
        <div id={labelId} className={cx("mb-2 text-sm font-medium text-gray-700", styles?.label, extra?.label)}>
          {texts.label}
        </div>
      )}
      <div className={cx("px-3", labelPosition === "floating" && "pt-12", labelPosition === "bottom" && "pb-8")}>
        <div
          {...dom}
          ref={trackRef}
          {...drag}
          className={cx("relative h-6 touch-none select-none", disabled ? "cursor-not-allowed" : "cursor-pointer")}
        >
          <div
            className={cx("pointer-events-none absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-gray-200", extra?.track)}
          >
            <div
              className={cx("absolute inset-y-0 rounded-full bg-aqo-600", extra?.fill)}
              style={{ left: `${fillStart}%`, width: `${fillEnd - fillStart}%` }}
            />
          </div>

          {vals.map((v, i) => (
            <div
              key={i}
              ref={(node) => {
                handleRefs.current[i] = node;
              }}
              data-handle={i}
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-orientation="horizontal"
              aria-valuemin={isRange && i === 1 ? vals[0] : min}
              aria-valuemax={isRange && i === 0 ? vals[1] : max}
              aria-valuenow={v}
              aria-valuetext={typeof formatValue(v) === "string" ? (formatValue(v) as string) : undefined}
              aria-disabled={disabled || undefined}
              aria-label={handleName(i)}
              aria-labelledby={texts?.label ? labelId : undefined}
              onKeyDown={(e) => !disabled && onKeyDown(i, e)}
              onFocus={() => setRaised(i)}
              style={{ left: `${pct(v)}%` }}
              className={cx(
                "absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-aqo-600 bg-white shadow-sm outline-none transition-shadow",
                "hover:ring-4 hover:ring-aqo-100 focus-visible:ring-4 focus-visible:ring-aqo-100",
                dragging === i && "ring-4 ring-aqo-100",
                raised === i ? "z-20" : "z-10",
                extra?.handle,
              )}
            >
              {showValue && labelPosition === "floating" && (
                <span
                  className={cx(
                    "pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 whitespace-nowrap rounded-lg border border-gray-100 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-lg",
                    styles?.bubble,
                    extra?.bubble,
                  )}
                >
                  {renderLabel(v, i)}
                  <span className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 border-b border-r border-gray-100 bg-white" />
                </span>
              )}
              {showValue && labelPosition === "bottom" && (
                <span
                  className={cx(
                    "pointer-events-none absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap text-sm font-medium text-gray-700",
                    styles?.valueText,
                    extra?.valueText,
                  )}
                >
                  {renderLabel(v, i)}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {name &&
        (isRange ? (
          <>
            <input type="hidden" name={`${name}_min`} value={vals[0]} />
            <input type="hidden" name={`${name}_max`} value={vals[1]} />
          </>
        ) : (
          <input type="hidden" name={name} value={vals[0]} />
        ))}
    </div>
  );
}

const naira = (v: number) => `₦${v.toLocaleString("en-NG")}`;

/** Every `AqoSlider` variant on one page. Render it anywhere to see them in the browser. */
export function AqoSliderShowcase() {
  const [rent, setRent] = useState<AqoSliderValue>([150_000, 600_000]);
  const width = "w-full max-w-sm";
  return (
    <KitPage title="Slider">
      <KitSection title="Single handle, label modes">
        <AqoSlider defaultValue={40} extra={{ root: width }} texts={{ label: "No label" }} />
        <AqoSlider defaultValue={40} labelPosition="bottom" formatValue={(v) => `${v}%`} extra={{ root: width }} texts={{ label: "Value at the bottom" }} />
        <AqoSlider defaultValue={40} labelPosition="floating" formatValue={(v) => `${v}%`} extra={{ root: width }} texts={{ label: "Floating bubble" }} />
      </KitSection>

      <KitSection title="Range: two handles">
        <AqoSlider defaultValue={[25, 75]} extra={{ root: width }} />
        <AqoSlider defaultValue={[25, 75]} labelPosition="bottom" formatValue={(v) => `${v}%`} extra={{ root: width }} />
        <AqoSlider defaultValue={[0, 100]} labelPosition="floating" formatValue={(v) => `${v}%`} extra={{ root: width }} />
      </KitSection>

      <KitSection title="Controlled: rent budget in Lekki (step ₦5,000, gap ₦50,000)">
        <AqoSlider
          value={rent}
          min={50_000}
          max={1_000_000}
          step={5_000}
          minDistance={50_000}
          labelPosition="floating"
          formatValue={naira}
          events={{ onValueChange: setRent }}
          texts={{ label: "Monthly rent", minHandle: "Lowest rent", maxHandle: "Highest rent" }}
          extra={{ root: "w-full max-w-lg" }}
        />
        <p className="text-sm text-gray-600">
          {Array.isArray(rent) ? `${naira(rent[0])} to ${naira(rent[1])}` : null}
        </p>
      </KitSection>

      <KitSection title="Distance from Wuse II (km), decimals and a unit">
        <AqoSlider defaultValue={2.5} min={0} max={10} step={0.5} labelPosition="bottom" formatValue={(v) => `${v} km`} extra={{ root: width }} />
      </KitSection>

      <KitSection title="Disabled">
        <AqoSlider disabled defaultValue={[20, 60]} labelPosition="bottom" extra={{ root: width }} />
      </KitSection>

      <KitSection title="Open/close tag: your own handle label">
        <AqoSlider defaultValue={3} min={1} max={5} labelPosition="floating" extra={{ root: width }}>
          {({ value }) => <span>{"★".repeat(value)}</span>}
        </AqoSlider>
      </KitSection>
    </KitPage>
  );
}