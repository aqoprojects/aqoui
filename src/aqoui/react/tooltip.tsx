import { cloneElement, isValidElement, useEffect, useId, useRef, type ReactElement, type ReactNode, type Ref } from "react";
import {
  KitIcon,
  KitPage,
  KitSection,
  cx,
  kitMergeRefs,
  kitShows,
  useControllable,
  type KitShowDefault,
} from "./kit";

export type AqoTooltipPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "right";
export type AqoTooltipPart = "arrow" | "title" | "supporting" | "shortcut";

export interface AqoTooltipProps {
  /** The element that triggers the tooltip. A single element gets `aria-describedby` automatically. */
  children: ReactNode;
  /** Where the tooltip sits around the trigger; the arrow follows. @default "top" */
  placement?: AqoTooltipPlacement;
  /** `sm` is a one-line label; `md` is for a title plus supporting text. Defaults to `md` when `texts.supporting` is set. */
  size?: "sm" | "md";
  /** Each text is independent: `title` (bold), `supporting` (grey, below) and `shortcut` (small key chip like "⌘B"). */
  texts?: { title?: ReactNode; supporting?: ReactNode; shortcut?: ReactNode };
  /** Replaces the whole default body with your own content. */
  content?: ReactNode;
  /** `hover` (also opens on keyboard focus), `click`, or `manual` (you control `open`). @default "hover" */
  trigger?: "hover" | "click" | "manual";
  /** Controlled open state. Pair it with `events.onOpenChange`. */
  open?: boolean;
  /** Initial open state when you do not control it. */
  defaultOpen?: boolean;
  /** Milliseconds before showing (hover trigger). @default 120 */
  openDelay?: number;
  /** Milliseconds before hiding (hover trigger). @default 0 */
  closeDelay?: number;
  /** Never show the tooltip. */
  disabled?: boolean;
  /** `false` hides every default part, or choose per part: `{ arrow: false }`. */
  showDefault?: KitShowDefault<AqoTooltipPart>;
  /** Extra Tailwind classes for outer and inner elements. */
  extra?: Partial<Record<"root" | "tooltip" | "arrow", string>>;
  /** Tailwind classes for the text tags. */
  styles?: Partial<Record<"title" | "supporting" | "shortcut", string>>;
  /** `onOpenChange(open)` fires whenever the tooltip opens or closes. */
  events?: { onOpenChange?: (open: boolean) => void };
  /** Ref to the wrapper `<span>`. */
  ref?: Ref<HTMLSpanElement>;
}

const POSITION: Record<AqoTooltipPlacement, { box: string; arrow: string }> = {
  top: { box: "bottom-full left-1/2 mb-2 -translate-x-1/2", arrow: "-bottom-1 left-1/2 -translate-x-1/2" },
  "top-start": { box: "bottom-full left-0 mb-2", arrow: "-bottom-1 left-3" },
  "top-end": { box: "bottom-full right-0 mb-2", arrow: "-bottom-1 right-3" },
  bottom: { box: "top-full left-1/2 mt-2 -translate-x-1/2", arrow: "-top-1 left-1/2 -translate-x-1/2" },
  "bottom-start": { box: "top-full left-0 mt-2", arrow: "-top-1 left-3" },
  "bottom-end": { box: "top-full right-0 mt-2", arrow: "-top-1 right-3" },
  left: { box: "right-full top-1/2 mr-2 -translate-y-1/2", arrow: "-right-1 top-1/2 -translate-y-1/2" },
  right: { box: "left-full top-1/2 ml-2 -translate-y-1/2", arrow: "-left-1 top-1/2 -translate-y-1/2" },
};

/**
 * Dark tooltip with an arrow. Wrap any trigger element:
 * `<AqoTooltip texts={{ title: "Save" }}><button>…</button></AqoTooltip>`
 *
 * Positioning is pure CSS (no measuring), so a parent with `overflow: hidden`
 * can clip it. The tooltip does not flip near screen edges: pick a `placement` that fits.
 *
 * @param placement - 8 placements, e.g. `"top-start"`
 * @param size - `"sm"` label only, `"md"` title + supporting text
 * @param texts - `{ title, supporting, shortcut }`
 * @param content - replace the whole body with your own markup
 * @param trigger - `"hover"` | `"click"` | `"manual"`
 * @param open / defaultOpen - controlled or uncontrolled state
 * @param showDefault - `false` or `{ arrow, title, supporting, shortcut }`
 * @param extra - Tailwind for `root | tooltip | arrow`
 * @param styles - Tailwind for `title | supporting | shortcut`
 * @param events - `{ onOpenChange }`
 */
export function AqoTooltip({
  children,
  placement = "top",
  size,
  texts,
  content,
  trigger = "hover",
  open: openProp,
  defaultOpen = false,
  openDelay = 120,
  closeDelay = 0,
  disabled,
  showDefault,
  extra,
  styles,
  events,
  ref,
}: AqoTooltipProps) {
  const id = useId();
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useControllable<boolean>(openProp, defaultOpen, events?.onOpenChange);
  const visible = open && !disabled;
  const md = (size ?? (texts?.supporting ? "md" : "sm")) === "md";

  const schedule = (next: boolean) => {
    window.clearTimeout(timer.current);
    const delay = next ? openDelay : closeDelay;
    if (delay <= 0) setOpen(next);
    else timer.current = window.setTimeout(() => setOpen(next), delay);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open || trigger === "manual") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onPointer = (e: PointerEvent) => {
      if (trigger === "click" && !rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, trigger, setOpen]);

  const pos = POSITION[placement];
  const triggerEl = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, { "aria-describedby": id })
    : children;

  const body =
    content ??
    (
      <>
        {(texts?.title || texts?.shortcut) && (
          <span className="flex items-center gap-2">
            {texts?.title && kitShows(showDefault, "title") && (
              <span className={cx("block text-xs font-semibold leading-[18px] text-white", styles?.title)}>{texts.title}</span>
            )}
            {texts?.shortcut && kitShows(showDefault, "shortcut") && (
              <kbd
                className={cx(
                  "rounded bg-white/15 px-1.5 font-sans text-[10px] font-medium leading-4 text-gray-200",
                  styles?.shortcut,
                )}
              >
                {texts.shortcut}
              </kbd>
            )}
          </span>
        )}
        {texts?.supporting && kitShows(showDefault, "supporting") && (
          <span className={cx("mt-1 block text-xs font-medium leading-[18px] text-gray-300", styles?.supporting)}>
            {texts.supporting}
          </span>
        )}
      </>
    );

  return (
    <span
      ref={kitMergeRefs(rootRef, ref)}
      className={cx("relative inline-flex", extra?.root)}
      onMouseEnter={trigger === "hover" ? () => schedule(true) : undefined}
      onMouseLeave={trigger === "hover" ? () => schedule(false) : undefined}
      onFocus={trigger === "hover" ? () => schedule(true) : undefined}
      onBlur={trigger === "hover" ? () => schedule(false) : undefined}
      onClick={trigger === "click" ? () => setOpen(!open) : undefined}
    >
      {triggerEl}
      <span
        id={id}
        role="tooltip"
        data-open={visible || undefined}
        className={cx(
          "pointer-events-none absolute z-50 w-max max-w-[min(20rem,calc(100vw-2rem))] whitespace-normal rounded-lg bg-gray-950 text-left shadow-lg transition duration-150",
          md ? "p-3" : "px-3 py-2",
          visible ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0",
          pos.box,
          extra?.tooltip,
        )}
      >
        {body}
        {kitShows(showDefault, "arrow") && (
          <span aria-hidden="true" className={cx("absolute size-2 rotate-45 bg-gray-950", pos.arrow, extra?.arrow)} />
        )}
      </span>
    </span>
  );
}

export interface AqoHelpTipProps extends Omit<AqoTooltipProps, "children"> {
  /** Icon name for the little help button. @default "circle-help" */
  icons?: { trigger?: string };
  /** Tailwind classes for the icon (size, colour). */
  iconStyles?: string;
  /** Screen-reader name for the button. @default "Help" */
  "aria-label"?: string;
}

/**
 * Small help icon that shows an `AqoTooltip` on hover, focus or tap
 * (it is a real button, so touch and keyboard users can open it too).
 *
 * @example
 * <AqoHelpTip placement="right" texts={{ title: "Why do we ask?", supporting: "We use your city to estimate delivery." }} />
 */
export function AqoHelpTip({ icons, iconStyles, "aria-label": ariaLabel = "Help", trigger = "hover", ...tooltip }: AqoHelpTipProps) {
  return (
    <AqoTooltip {...tooltip} trigger={trigger}>
      <button
        type="button"
        aria-label={ariaLabel}
        className="inline-flex rounded-full text-gray-400 outline-none transition hover:text-gray-600 focus-visible:ring-4 focus-visible:ring-aqo-100"
      >
        <KitIcon name={icons?.trigger ?? "circle-help"} className={cx("size-4", iconStyles)} />
      </button>
    </AqoTooltip>
  );
}

const PLACEMENTS: AqoTooltipPlacement[] = ["top", "top-start", "top-end", "bottom", "bottom-end", "left", "right"];

/** Every `AqoTooltip` variant on one page. Render it anywhere to see them in the browser. */
export function AqoTooltipShowcase() {
  return (
    <KitPage title="Tooltip">
      <KitSection title="Small: every placement (held open so you can see them)" className="gap-x-28 gap-y-14 px-24 py-16">
        {PLACEMENTS.map((p) => (
          <AqoTooltip key={p} trigger="manual" defaultOpen placement={p} texts={{ title: "This is a tooltip" }}>
            <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">{p}</span>
          </AqoTooltip>
        ))}
      </KitSection>

      <KitSection title="Medium: title + supporting text" className="gap-x-28 gap-y-24 px-24 py-20">
        {(["top", "top-start", "bottom-end", "right"] as const).map((p) => (
          <AqoTooltip
            key={p}
            trigger="manual"
            defaultOpen
            placement={p}
            texts={{
              title: "This is a tooltip",
              supporting: "Tooltips are used to describe or identify an element. In most scenarios, tooltips help the user understand meaning, function or alt-text.",
            }}
          >
            <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">{p}</span>
          </AqoTooltip>
        ))}
      </KitSection>

      <KitSection title="Real hover / focus (try the Tab key)" className="py-12">
        <AqoTooltip texts={{ title: "Save changes" }}>
          <button className="rounded-lg bg-aqo-600 px-4 py-2 text-sm font-semibold text-white focus-visible:ring-4 focus-visible:ring-aqo-100">Hover me</button>
        </AqoTooltip>
        <AqoTooltip placement="bottom" texts={{ title: "Bold", shortcut: "⌘B" }}>
          <button className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700">With shortcut</button>
        </AqoTooltip>
        <AqoTooltip trigger="click" placement="bottom" texts={{ title: "Opened by click", supporting: "Click outside or press Esc to close." }}>
          <button className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700">Click me</button>
        </AqoTooltip>
      </KitSection>

      <KitSection title="Help icon" className="py-12">
        <AqoHelpTip placement="top" texts={{ title: "This is a tooltip" }} />
        <AqoHelpTip placement="right" texts={{ title: "Why do we ask?", supporting: "We use your city (say Ibadan or Kaduna) to estimate delivery time." }} />
        <AqoHelpTip icons={{ trigger: "mdi:information-outline" }} placement="bottom-start" texts={{ title: "Any Iconify icon" }} />
      </KitSection>

      <KitSection title="Open/close tag: your own content" className="py-16">
        <AqoTooltip content={<span className="text-xs text-white">Delivery to <b>Lekki Phase 1</b> in 2 days</span>}>
          <span className="cursor-help underline decoration-dotted">Custom body</span>
        </AqoTooltip>
        <AqoTooltip showDefault={{ arrow: false }} texts={{ title: "No arrow" }}>
          <span className="cursor-help underline decoration-dotted">showDefault: arrow false</span>
        </AqoTooltip>
      </KitSection>
    </KitPage>
  );
}