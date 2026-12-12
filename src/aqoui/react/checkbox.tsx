"use client";
import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { aqoCx, aqoShows, type AqoShowDefault } from "../core/foundation";
import { aqoCheckboxClasses, type AqoCheckboxSize, type AqoCheckboxState } from "../core/styles";
import { AqoIcon, aqoMergeRefs, aqoRenderChildren, type AqoAttrs, type AqoChildren, type AqoEvents } from "./foundation";

export interface AqoCheckboxParts { control: ReactNode; label: ReactNode; supporting: ReactNode }
export interface AqoCheckboxParams {
  /** `sm` 16px box · `md` 20px box. */
  size?: AqoCheckboxSize;
  /** Controlled value. Pair it with `events.onChange`. */
  checked?: boolean;
  /** Initial value when uncontrolled. */
  defaultChecked?: boolean;
  /** Shows the "–" state (a parent of partly-selected children). */
  indeterminate?: boolean;
  disabled?: boolean;
  /** `label`: main text (default "Remember me") · `supporting`: smaller line under it. */
  texts?: { label?: string; supporting?: string };
  /** Classes for the content elements. */
  styles?: { box?: string; glyph?: string; label?: string; supporting?: string };
  /** `root`: the outer `<label>` · `control`: the box wrapper · `text`: the label/supporting column. */
  extra?: { root?: string; control?: string; text?: string };
  /** DOM handlers on the `<input>`: `onChange`, `onBlur`, `onFocus`… */
  events?: AqoEvents<HTMLInputElement>;
  /** Attributes on the `<input>`: `name`, `value`, `required`, `id`, `aria-*`… */
  attrs?: AqoAttrs<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>;
  /** `false` strips the default look; `{ label: false }` hides one part. */
  showDefault?: AqoShowDefault<"root" | "label" | "supporting">;
  /** Your own markup, or `({ control, label, supporting }) => …`. */
  children?: AqoChildren<AqoCheckboxParts>;
  ref?: Ref<HTMLInputElement>;
}

/**
 * **AqoCheckbox**: checkbox with optional label and supporting text.
 * - `size` · sm, md
 * - `checked` / `defaultChecked` · controlled / uncontrolled value
 * - `indeterminate` · "–" state
 * - `disabled`
 * - `texts` · `{ label, supporting }`
 * - `styles` · `{ box, glyph, label, supporting }`
 * - `extra` · `{ root, control, text }`
 * - `events` · DOM handlers on the input (`onChange`…)
 * - `attrs` · `name`, `value`, `required`, `id`, `aria-*`
 * - `showDefault` · `false` strips default look; `{ label: false }` hides a part
 * - `children` · your own markup, or `({ control, label, supporting }) => …`
 */
export function AqoCheckbox({ size = "sm", checked, defaultChecked = false, indeterminate = false, disabled = false, texts, styles, extra, events, attrs, showDefault, children, ref }: AqoCheckboxParams) {
  const [inner, setInner] = useState(defaultChecked);
  const input = useRef<HTMLInputElement>(null);
  const isChecked = checked ?? inner;
  const state: AqoCheckboxState = indeterminate ? "indeterminate" : isChecked ? "checked" : "unchecked";
  const c = aqoCheckboxClasses({ size, state, disabled });
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const parts: AqoCheckboxParts = {
    control: (
      <span className={aqoCx(c.control, extra?.control)}>
        <input
          {...attrs}
          {...events}
          ref={aqoMergeRefs(input, ref)}
          type="checkbox"
          disabled={disabled}
          aria-checked={indeterminate ? "mixed" : undefined}
          {...(checked === undefined ? { defaultChecked } : { checked })}
          onChange={(event) => {
            if (checked === undefined) setInner(event.target.checked);
            events?.onChange?.(event);
          }}
          className={c.input}
        />
        <span aria-hidden="true" className={aqoCx(c.box, styles?.box)} />
        {state !== "unchecked" && <AqoIcon name={state === "indeterminate" ? "aqo:minus" : "aqo:check"} className={aqoCx(c.glyph, styles?.glyph)} />}
      </span>
    ),
    label: aqoShows(showDefault, "label") ? <span className={aqoCx(c.label, styles?.label)}>{texts?.label ?? "Remember me"}</span> : null,
    supporting: texts?.supporting && aqoShows(showDefault, "supporting") ? <span className={aqoCx(c.supporting, styles?.supporting)}>{texts.supporting}</span> : null,
  };
  return (
    <label className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
      {aqoRenderChildren(children, parts, <>{parts.control}{(parts.label || parts.supporting) && <span className={aqoCx(c.text, extra?.text)}>{parts.label}{parts.supporting}</span>}</>)}
    </label>
  );
}