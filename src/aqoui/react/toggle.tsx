import { useId, useState, type ReactNode, type Ref } from "react";
import {
  KitIcon,
  KitPage,
  KitSection,
  cx,
  kitRender,
  kitShows,
  type KitChildren,
  type KitEvents,
  type KitShowDefault,
} from "./kit";

export type AqoToggleSize = "sm" | "md";
export type AqoTogglePart = "track" | "label" | "supporting";

export interface AqoToggleProps {
  /** Controlled on/off state. Pair it with `events.onCheckedChange`. */
  checked?: boolean;
  /** Initial state when you do not control it. */
  defaultChecked?: boolean;
  /** `sm` is 36x20, `md` is 44x24 (text sizes follow). @default "md" */
  size?: AqoToggleSize;
  /** Greys the toggle out and blocks interaction. */
  disabled?: boolean;
  /** Form field name. */
  name?: string;
  /** Form field value sent when on. */
  value?: string;
  /** Id of the real input (a unique one is generated when omitted). */
  id?: string;
  required?: boolean;
  /** Which side of the switch the text sits on. @default "right" */
  textSide?: "right" | "left";
  /** Each text is independent. `label` is the title, `supporting` the grey line under it. */
  texts?: { label?: ReactNode; supporting?: ReactNode };
  /** Icon names shown inside the thumb: `{ on: "check", off: "x" }`. Works with any Iconify name. */
  icons?: { on?: string; off?: string };
  /** `false` hides every default part, or choose per part: `{ supporting: false }`. */
  showDefault?: KitShowDefault<AqoTogglePart>;
  /** Extra Tailwind classes for outer and inner elements. */
  extra?: Partial<Record<"root" | "input" | "track" | "thumb" | "text", string>>;
  /** Tailwind classes for the text and icon tags. */
  styles?: Partial<Record<"label" | "supporting" | "icon", string>>;
  /** DOM handlers for the real input, plus `onCheckedChange(checked)`. */
  events?: KitEvents<HTMLInputElement, { onCheckedChange?: (checked: boolean) => void }>;
  /**
   * Your own text block. Pass elements to replace the default label and
   * supporting text, or a function to rearrange the defaults:
   * `{({ label, supporting }) => <>{supporting}{label}</>}`
   */
  children?: KitChildren<"label" | "supporting">;
  /** Ref to the real `<input type="checkbox" role="switch">`. */
  ref?: Ref<HTMLInputElement>;
  /** Needed for screen readers when there is no visible label. */
  "aria-label"?: string;
}

/**
 * On/off switch built on a real checkbox (`role="switch"`), so it works in forms
 * and with the keyboard.
 *
 * @param checked / defaultChecked - controlled or uncontrolled state
 * @param size - `"sm"` | `"md"`
 * @param texts - `{ label, supporting }`
 * @param icons - `{ on, off }` icon names inside the thumb
 * @param showDefault - `false` or `{ track, label, supporting }`
 * @param extra - Tailwind for `root | input | track | thumb | text`
 * @param styles - Tailwind for `label | supporting | icon`
 * @param events - DOM handlers plus `onCheckedChange`
 * @param children - replace or rearrange the text block
 *
 * @example
 * <AqoToggle texts={{ label: "Remember me", supporting: "Save my login details for next time." }} />
 */
export function AqoToggle({
  checked,
  defaultChecked,
  size = "md",
  disabled,
  name,
  value,
  id,
  required,
  textSide = "right",
  texts,
  icons,
  showDefault,
  extra,
  styles,
  events,
  children,
  ref,
  ...aria
}: AqoToggleProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const { onCheckedChange, onChange, ...dom } = events ?? {};
  const sm = size === "sm";

  const label =
    texts?.label && kitShows(showDefault, "label") ? (
      <span className={cx("block font-medium text-gray-700", sm ? "text-sm leading-5" : "text-base leading-6", styles?.label)}>
        {texts.label}
      </span>
    ) : null;
  const supporting =
    texts?.supporting && kitShows(showDefault, "supporting") ? (
      <span className={cx("block font-normal text-gray-500", sm ? "text-sm leading-5" : "text-base leading-6", styles?.supporting)}>
        {texts.supporting}
      </span>
    ) : null;

  const body = kitRender(children, { label, supporting }, (
    <>
      {label}
      {supporting}
    </>
  ));
  const hasText = children !== undefined || label !== null || supporting !== null;
  const iconClass = cx("pointer-events-none", sm ? "size-2.5" : "size-3", styles?.icon);

  return (
    <label
      htmlFor={inputId}
      className={cx(
        "group/toggle inline-flex max-w-full items-start gap-3",
        textSide === "left" && "flex-row-reverse justify-between text-left",
        disabled ? "pointer-events-none opacity-60" : "cursor-pointer",
        extra?.root,
      )}
    >
      <span className={cx("relative inline-flex shrink-0", sm ? "h-5 w-9" : "h-6 w-11")}>
        <input
          {...dom}
          {...aria}
          ref={ref}
          id={inputId}
          type="checkbox"
          role="switch"
          name={name}
          value={value}
          required={required}
          disabled={disabled}
          checked={checked}
          defaultChecked={checked === undefined ? defaultChecked : undefined}
          onChange={(e) => {
            onChange?.(e);
            onCheckedChange?.(e.target.checked);
          }}
          className={cx("peer absolute inset-0 z-10 m-0 size-full cursor-[inherit] opacity-0", extra?.input)}
        />
        {kitShows(showDefault, "track") && (
          <>
            <span
              aria-hidden="true"
              className={cx(
                "pointer-events-none absolute inset-0 rounded-full bg-gray-100 transition-colors duration-200",
                "peer-hover:bg-gray-200 peer-checked:bg-aqo-600 peer-checked:peer-hover:bg-aqo-700",
                "peer-focus-visible:ring-4 peer-focus-visible:ring-aqo-100",
                extra?.track,
              )}
            />
            <span
              aria-hidden="true"
              className={cx(
                "pointer-events-none absolute left-0.5 top-0.5 flex items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200",
                sm ? "size-4 peer-checked:translate-x-4" : "size-5 peer-checked:translate-x-5",
                extra?.thumb,
              )}
            >
              {icons?.off && (
                <KitIcon name={icons.off} className={cx(iconClass, "text-gray-400 group-has-[:checked]/toggle:hidden")} />
              )}
              {icons?.on && (
                <KitIcon name={icons.on} className={cx(iconClass, "hidden text-aqo-600 group-has-[:checked]/toggle:block")} />
              )}
            </span>
          </>
        )}
      </span>
      {hasText && <span className={cx("min-w-0 flex-1", extra?.text)}>{body}</span>}
    </label>
  );
}

/** Every `AqoToggle` variant on one page. Render it anywhere to see them in the browser. */
export function AqoToggleShowcase() {
  const [alerts, setAlerts] = useState(true);
  return (
    <KitPage title="Toggle">
      <KitSection title="Sizes: sm and md">
        <AqoToggle size="sm" defaultChecked aria-label="Small toggle" />
        <AqoToggle size="md" defaultChecked aria-label="Medium toggle" />
      </KitSection>

      <KitSection title="States: off, on, disabled off, disabled on">
        <AqoToggle aria-label="Off" />
        <AqoToggle defaultChecked aria-label="On" />
        <AqoToggle disabled aria-label="Disabled off" />
        <AqoToggle disabled defaultChecked aria-label="Disabled on" />
      </KitSection>

      <KitSection title="With text (both sizes)">
        <AqoToggle size="sm" defaultChecked texts={{ label: "Remember me", supporting: "Save my login details for next time." }} />
        <AqoToggle texts={{ label: "Remember me", supporting: "Save my login details for next time." }} />
        <AqoToggle texts={{ label: "Notify me when my Lekki delivery is on its way" }} />
      </KitSection>

      <KitSection title="Text on the left">
        <AqoToggle
          textSide="left"
          defaultChecked
          extra={{ root: "w-full max-w-sm" }}
          texts={{ label: "Pay with transfer", supporting: "Show my GTBank account number at checkout." }}
        />
      </KitSection>

      <KitSection title="Icons in the thumb">
        <AqoToggle icons={{ on: "check", off: "x" }} defaultChecked texts={{ label: "Lucide icons (default set)" }} />
        <AqoToggle icons={{ on: "mdi:weather-night", off: "mdi:white-balance-sunny" }} texts={{ label: "Any Iconify set: mdi" }} />
      </KitSection>

      <KitSection title="Controlled">
        <AqoToggle
          checked={alerts}
          events={{ onCheckedChange: setAlerts }}
          texts={{ label: "Light alerts for Wuse II", supporting: `Currently ${alerts ? "on" : "off"}.` }}
        />
      </KitSection>

      <KitSection title="Open/close tag: your own HTML">
        <AqoToggle>
          <p className="text-sm text-gray-700">
            No label needed here, just <b>my own</b> markup.
          </p>
        </AqoToggle>
        <AqoToggle texts={{ label: "Rearranged", supporting: "Supporting text now sits above the label." }}>
          {({ label, supporting }) => (
            <>
              {supporting}
              {label}
            </>
          )}
        </AqoToggle>
      </KitSection>

      <KitSection title="showDefault: hide a part">
        <AqoToggle showDefault={{ supporting: false }} texts={{ label: "Supporting text hidden", supporting: "You will not see me." }} />
      </KitSection>
    </KitPage>
  );
}