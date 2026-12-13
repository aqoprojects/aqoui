import { useState, type ElementType, type ReactNode, type Ref } from "react";
import {
  KitIcon,
  KitPage,
  KitSection,
  cx,
  kitRender,
  kitSample,
  kitShows,
  type KitChildren,
  type KitEvents,
  type KitShowDefault,
} from "./kit";

export type AqoTagSize = "sm" | "md" | "lg";
export type AqoTagDot = "success" | "danger" | "warning" | "neutral" | "brand";
export type AqoTagPart = "leading" | "close" | "count";

export interface AqoTagProps {
  /** @default "md" */
  size?: AqoTagSize;
  /** Small coloured dot before the label. `true` means green (`"success"`). */
  dot?: boolean | AqoTagDot;
  /** Puts a real checkbox before the label; the whole tag becomes clickable. */
  checkbox?: boolean;
  /** Controlled checkbox state. Pair it with `events.onCheckedChange`. */
  checked?: boolean;
  /** Initial checkbox state when you do not control it. */
  defaultChecked?: boolean;
  /** Shows a close "x" button after the label. */
  closable?: boolean;
  /** Small count chip after the label, e.g. `5`. */
  count?: ReactNode;
  disabled?: boolean;
  /** Each text is independent: the `label`, the `count` chip, and the screen-reader name of the close button. */
  texts?: { label?: ReactNode; count?: ReactNode; close?: string };
  /** `leading` is a round picture (flag, avatar) before the label. */
  images?: { leading?: string };
  /** Icon names: `leading` (before the label) and `close` (default `"aqo:x"`). Any Iconify name works. */
  icons?: { leading?: string; close?: string };
  /** `false` hides every default part, or choose per part: `{ close: false }`. */
  showDefault?: KitShowDefault<AqoTagPart>;
  /** Extra Tailwind classes for outer and inner elements. */
  extra?: Partial<Record<"root" | "leading" | "label" | "close" | "count" | "checkbox", string>>;
  /** Tailwind classes for the text, icon and image tags. */
  styles?: Partial<Record<"label" | "count" | "icon" | "image", string>>;
  /** DOM handlers for the tag, plus `onClose()` and `onCheckedChange(checked)`. */
  events?: KitEvents<
    HTMLElement,
    { onClose?: () => void; onCheckedChange?: (checked: boolean) => void }
  >;
  /**
   * Your own content. Pass elements to replace the label, or a function to
   * rearrange the default pieces: `{({ leading, label, trailing }) => …}`.
   */
  children?: KitChildren<"leading" | "label" | "trailing">;
  /** Ref to the outer element. */
  ref?: Ref<HTMLElement>;
}

const DOT: Record<AqoTagDot, string> = {
  success: "bg-green-500",
  danger: "bg-red-500",
  warning: "bg-amber-500",
  neutral: "bg-gray-400",
  brand: "bg-aqo-500",
};

const SIZE: Record<AqoTagSize, { root: string; media: string; icon: string; box: string }> = {
  sm: { root: "gap-1 rounded-md px-1.5 py-0.5 text-xs", media: "size-4", icon: "size-3", box: "size-3.5" },
  md: { root: "gap-1.5 rounded-md px-2 py-0.5 text-sm", media: "size-4", icon: "size-3.5", box: "size-4" },
  lg: { root: "gap-2 rounded-lg px-3 py-1 text-sm", media: "size-5", icon: "size-4", box: "size-4" },
};

/**
 * Small bordered label with optional leading picture, icon, dot or checkbox,
 * and an optional close button or count chip.
 *
 * @param size - `"sm"` | `"md"` | `"lg"`
 * @param dot - `true` or a colour name (`"success"`, `"danger"`, …)
 * @param checkbox / checked / defaultChecked - checkbox tag
 * @param closable / count - trailing close button or count chip
 * @param texts - `{ label, count, close }`
 * @param images - `{ leading }` round picture (flag or avatar)
 * @param icons - `{ leading, close }`
 * @param showDefault - `false` or `{ leading, close, count }`
 * @param extra - Tailwind for `root | leading | label | close | count | checkbox`
 * @param styles - Tailwind for `label | count | icon | image`
 * @param events - DOM handlers plus `onClose` and `onCheckedChange`
 * @param children - replace or rearrange the content
 *
 * @example
 * <AqoTag closable images={{ leading: "https://flagcdn.com/w40/ng.png" }} texts={{ label: "Nigeria" }} />
 */
export function AqoTag({
  size = "md",
  dot,
  checkbox,
  checked,
  defaultChecked,
  closable,
  count,
  disabled,
  texts,
  images,
  icons,
  showDefault,
  extra,
  styles,
  events,
  children,
  ref,
}: AqoTagProps) {
  const { onClose, onCheckedChange, ...dom } = events ?? {};
  const s = SIZE[size];
  const Root = (checkbox ? "label" : "span") as ElementType;
  const showLeading = kitShows(showDefault, "leading");

  const leading = !showLeading ? null : checkbox ? (
    <span className={cx("relative inline-flex shrink-0", s.box, extra?.checkbox)}>
      <input
        type="checkbox"
        disabled={disabled}
        checked={checked}
        defaultChecked={checked === undefined ? defaultChecked : undefined}
        onChange={(e) => onCheckedChange?.(e.target.checked)}
        className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <span
        aria-hidden="true"
        className={cx(
          "pointer-events-none absolute inset-0 rounded-[4px] border border-gray-300 bg-white transition-colors",
          "peer-checked:border-aqo-600 peer-checked:bg-aqo-600",
          "peer-focus-visible:ring-4 peer-focus-visible:ring-aqo-100",
          "peer-disabled:bg-gray-100",
        )}
      />
      <svg
        viewBox="0 0 12 12"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 m-auto size-3 text-white opacity-0 transition-opacity peer-checked:opacity-100"
      >
        <path d="M2.5 6.5 5 9l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  ) : images?.leading ? (
    <img
      src={images.leading}
      alt=""
      className={cx("shrink-0 rounded-full object-cover", s.media, styles?.image, extra?.leading)}
    />
  ) : icons?.leading ? (
    <KitIcon name={icons.leading} className={cx("text-gray-500", s.icon, styles?.icon, extra?.leading)} />
  ) : dot ? (
    <span
      aria-hidden="true"
      className={cx("size-2 shrink-0 rounded-full", DOT[dot === true ? "success" : dot], extra?.leading)}
    />
  ) : null;

  const label =
    texts?.label !== undefined ? (
      <span className={cx("min-w-0 truncate text-gray-700", styles?.label, extra?.label)}>{texts.label}</span>
    ) : null;

  const trailing = (
    <>
      {(count !== undefined || texts?.count !== undefined) && kitShows(showDefault, "count") && (
        <span
          className={cx(
            "rounded-[4px] bg-gray-100 px-1.5 text-xs font-medium leading-5 text-gray-700",
            styles?.count,
            extra?.count,
          )}
        >
          {texts?.count ?? count}
        </span>
      )}
      {closable && kitShows(showDefault, "close") && (
        <button
          type="button"
          disabled={disabled}
          aria-label={texts?.close ?? "Remove"}
          onClick={(e) => {
            e.stopPropagation();
            onClose?.();
          }}
          className={cx(
            "-mr-0.5 inline-flex rounded p-0.5 text-gray-400 outline-none transition-colors",
            "hover:bg-gray-100 hover:text-gray-600 focus-visible:ring-2 focus-visible:ring-aqo-300",
            extra?.close,
          )}
        >
          <KitIcon name={icons?.close ?? "aqo:x"} className={cx(s.icon, styles?.icon)} />
        </button>
      )}
    </>
  );

  return (
    <Root
      {...dom}
      ref={ref}
      aria-disabled={disabled || undefined}
      className={cx(
        "inline-flex max-w-full items-center border border-gray-300 bg-white font-medium shadow-xs",
        s.root,
        disabled && "pointer-events-none opacity-60",
        extra?.root,
      )}
    >
      {kitRender(children, { leading, label, trailing }, (
        <>
          {leading}
          {label}
          {trailing}
        </>
      ))}
    </Root>
  );
}

export interface AqoTagGroupProps {
  /** Tags to show: plain strings, or full `AqoTag` props. */
  items?: ReadonlyArray<string | AqoTagProps>;
  /** Size applied to every tag that does not set its own. */
  size?: AqoTagSize;
  /** Adds a close button to every tag that does not decide itself. */
  closable?: boolean;
  /** `onItemClose(item, index)` fires when a tag's close button is pressed. You remove it from your own list. */
  events?: { onItemClose?: (item: string | AqoTagProps, index: number) => void };
  /** Extra Tailwind classes for the wrapper. */
  extra?: { root?: string };
  /** More tags (or anything else) placed after `items`. */
  children?: ReactNode;
}

/**
 * Wrapping row of tags with even spacing.
 *
 * @param items - strings or `AqoTag` props
 * @param size / closable - defaults for every tag
 * @param events - `{ onItemClose }`
 * @param extra - `{ root }`
 */
export function AqoTagGroup({ items = [], size, closable, events, extra, children }: AqoTagGroupProps) {
  return (
    <div className={cx("flex flex-wrap items-center gap-2", extra?.root)}>
      {items.map((item, index) => {
        const props: AqoTagProps = typeof item === "string" ? { texts: { label: item } } : item;
        return (
          <AqoTag
            key={typeof item === "string" ? item : String(props.texts?.label ?? index)}
            size={size}
            closable={closable}
            {...props}
            events={{ ...props.events, onClose: () => events?.onItemClose?.(item, index) }}
          />
        );
      })}
      {children}
    </div>
  );
}

/** Every `AqoTag` variant on one page. Render it anywhere to see them in the browser. */
export function AqoTagShowcase() {
  const [cities, setCities] = useState<string[]>([...kitSample.cities.slice(0, 5)]);
  const [picked, setPicked] = useState(true);
  const person = kitSample.people[0];
  return (
    <KitPage title="Tags">
      <KitSection title="Sizes: sm, md, lg">
        <AqoTag size="sm" texts={{ label: "Label" }} />
        <AqoTag size="md" texts={{ label: "Label" }} />
        <AqoTag size="lg" texts={{ label: "Label" }} />
      </KitSection>

      <KitSection title="Leading: flag, avatar, dot, icon">
        <AqoTag images={{ leading: kitSample.flags.Nigeria }} texts={{ label: "Nigeria" }} />
        <AqoTag images={{ leading: person.photo }} texts={{ label: person.name }} />
        <AqoTag dot texts={{ label: "Online" }} />
        <AqoTag dot="danger" texts={{ label: "Offline" }} />
        <AqoTag dot="warning" texts={{ label: "Pending" }} />
        <AqoTag icons={{ leading: "map-pin" }} texts={{ label: "Lekki Phase 1" }} />
        <AqoTag icons={{ leading: "mdi:silverware-fork-knife" }} texts={{ label: "Any Iconify icon" }} />
      </KitSection>

      <KitSection title="Trailing: close button, count chip">
        <AqoTag closable texts={{ label: "Lagos" }} />
        <AqoTag count={5} texts={{ label: "Messages" }} />
        <AqoTag closable count={12} images={{ leading: kitSample.flags.Ghana }} texts={{ label: "Ghana" }} />
      </KitSection>

      <KitSection title="Checkbox: unchecked, checked, controlled, disabled">
        <AqoTag checkbox texts={{ label: "Abuja" }} />
        <AqoTag checkbox defaultChecked texts={{ label: "Kano" }} />
        <AqoTag checkbox checked={picked} events={{ onCheckedChange: setPicked }} texts={{ label: picked ? "Picked: Enugu" : "Pick Enugu" }} />
        <AqoTag checkbox disabled texts={{ label: "Disabled" }} />
      </KitSection>

      <KitSection title="Group: remove tags by closing them">
        <AqoTagGroup
          closable
          items={cities}
          events={{ onItemClose: (item) => setCities((list) => list.filter((c) => c !== item)) }}
        >
          {cities.length === 0 && <span className="text-sm text-gray-500">All cities removed. Reload to bring them back.</span>}
        </AqoTagGroup>
      </KitSection>

      <KitSection title="Open/close tag: your own content">
        <AqoTag>
          <span className="text-gray-700">
            Delivery to <b>Wuse II</b>
          </span>
        </AqoTag>
        <AqoTag closable texts={{ label: "Label moved to the end" }}>
          {({ leading, label, trailing }) => (
            <>
              {trailing}
              {leading}
              {label}
            </>
          )}
        </AqoTag>
      </KitSection>
    </KitPage>
  );
}