"use client";
import {
  Fragment, useEffect, useId, useRef, useState,
  type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type Ref, type TextareaHTMLAttributes,
} from "react";
import { aqoCx, aqoImage, aqoShows, type AqoImage, type AqoShowDefault } from "../core/foundation";
import { aqoCodeClasses, aqoInputClasses, type AqoCodeSize, type AqoInputSize } from "../core/styles";
import { AqoBadge } from "./badge";
import { AqoIcon, aqoMergeRefs, aqoRenderChildren, type AqoAttrs, type AqoChildren, type AqoEvents } from "./foundation";

/* ── Field: label + control + hint/error (wrap your own controls in it) ── */
export interface AqoFieldParams {
  /** `id` of the control, so the label and message are linked to it. */
  htmlFor?: string;
  size?: AqoInputSize;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  /** `label` · `hint` (grey helper) · `error` (red message, turns the field invalid) · `help` (tooltip next to the label). */
  texts?: { label?: string; hint?: string; error?: string; help?: string };
  /** `help`: icon name beside the label (default `"circle-help"`). */
  icons?: { help?: string };
  styles?: { label?: string; hint?: string; error?: string };
  extra?: { root?: string };
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "hint">;
  /** The control itself (an input, a select, your own markup). */
  children?: ReactNode;
}
/**
 * **AqoField**: label, required star, help icon, hint and error around any control.
 * - `htmlFor` · id of the control
 * - `size` / `required` / `invalid` / `disabled`
 * - `texts` · `{ label, hint, error, help }`
 * - `icons` · `{ help }`
 * - `styles` · `{ label, hint, error }`
 * - `extra` · `{ root }`
 * - `attrs` / `showDefault` · as on every Aqo component
 * - `children` · the control
 */
export function AqoField({ htmlFor, size = "md", required, invalid, disabled, texts, icons, styles, extra, attrs, showDefault, children }: AqoFieldParams) {
  const isError = !!texts?.error;
  const c = aqoInputClasses({ size, invalid: invalid || isError, disabled });
  const message = texts?.error ?? texts?.hint;
  return (
    <div {...attrs} className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
      {texts?.label && aqoShows(showDefault, "label") && (
        <label htmlFor={htmlFor} className={aqoCx(c.label, styles?.label)}>
          {texts.label}
          {required && <span aria-hidden="true" className={c.required}>*</span>}
          {texts.help && <span title={texts.help} className="inline-flex"><AqoIcon name={icons?.help ?? "circle-help"} className={c.help} /></span>}
        </label>
      )}
      {children}
      {message && aqoShows(showDefault, "hint") && (
        <p id={htmlFor ? `${htmlFor}-message` : undefined} role={isError ? "alert" : undefined} className={isError ? aqoCx(c.error, styles?.error) : aqoCx(c.hint, styles?.hint)}>{message}</p>
      )}
    </div>
  );
}

/* ── Input ── */
export interface AqoInputSelect {
  options: Array<{ value: string; label: string }>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  ariaLabel?: string;
}
function AqoInputSelectAddon({ select, classes, disabled }: { select: AqoInputSelect; classes: ReturnType<typeof aqoInputClasses>; disabled?: boolean }) {
  const [inner, setInner] = useState(select.defaultValue ?? select.options[0]?.value ?? "");
  const current = select.value ?? inner;
  return (
    <span className={classes.selectWrap}>
      <select
        aria-label={select.ariaLabel}
        value={current}
        disabled={disabled}
        onChange={(event) => {
          if (select.value === undefined) setInner(event.target.value);
          select.onChange?.(event.target.value);
        }}
        className={classes.select}
      >
        {select.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <AqoIcon name="chevron-down" className={classes.selectChevron} />
    </span>
  );
}

export interface AqoInputParts { leading: ReactNode; input: ReactNode; trailing: ReactNode }
export interface AqoInputParams {
  type?: "text" | "email" | "password" | "tel" | "url" | "number" | "search" | "date" | "datetime-local" | "time";
  /** `sm` 36px · `md` 40px (16px text, so phones don't zoom in on focus). */
  size?: AqoInputSize;
  /** Controlled value. Pair it with `events.onValueChange`. */
  value?: string;
  defaultValue?: string;
  /** Shows the required star and sets the native `required`. */
  required?: boolean;
  /** Red state. Also turned on automatically by `texts.error`. */
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** For `type="number"`: `sides` – / + buttons on both sides · `stacked` up/down chevrons on the right. Use `attrs.min`, `max`, `step`. */
  stepper?: "sides" | "stacked";
  /** Adds an attached "Copy" button that copies the value. */
  copyable?: boolean;
  /** Native select inside the field, before the input (country code…). */
  leadingSelect?: AqoInputSelect;
  /** Native select inside the field, after the input (currency…). */
  trailingSelect?: AqoInputSelect;
  /**
   * `label` · `hint` · `error` · `help` · `placeholder`
   * `leadingText` inline text before the input (e.g. "₦") · `prefix` attached segment (e.g. "https://")
   * `copy` / `copied` · `showPassword` / `hidePassword` · `increase` / `decrease` · `openPicker` (aria-labels and button texts).
   */
  texts?: {
    label?: string; hint?: string; error?: string; help?: string; placeholder?: string;
    leadingText?: string; prefix?: string; copy?: string; copied?: string;
    showPassword?: string; hidePassword?: string; increase?: string; decrease?: string; openPicker?: string;
  };
  /** `leading` / `trailing` icon names · `help` beside the label · `invalid` icon in the error state (default `"circle-alert"`). */
  icons?: { leading?: string; trailing?: string; help?: string; invalid?: string };
  /** `leading`: small logo before the input (card brand, flag…). */
  images?: { leading?: AqoImage };
  styles?: { label?: string; input?: string; icon?: string; hint?: string; error?: string; leadingText?: string; prefix?: string };
  /** `root`: whole component · `field`: the bordered box · `input`: the `<input>`. */
  extra?: { root?: string; field?: string; input?: string };
  /** DOM handlers on the `<input>` plus `onValueChange(value)` (also fires for the stepper buttons). */
  events?: AqoEvents<HTMLInputElement> & { onValueChange?: (value: string) => void };
  /** Attributes on the `<input>`: `name`, `id`, `min`, `max`, `step`, `inputMode`, `autoComplete`, `maxLength`, `aria-*`… */
  attrs?: AqoAttrs<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "hint" | "field" | "icon">;
  /** Your own field content, or `({ leading, input, trailing }) => …` to extend it. */
  children?: AqoChildren<AqoInputParts>;
  ref?: Ref<HTMLInputElement>;
}

/**
 * **AqoInput**: one input for text, email, phone, amount, website, card, password, date and number.
 * - `type` · text, email, password, tel, url, number, search, date, datetime-local, time
 * - `size` · sm, md
 * - `value` / `defaultValue` · controlled / uncontrolled
 * - `required` / `invalid` / `disabled` / `readOnly`
 * - `stepper` · sides or stacked (number)
 * - `copyable` · attached Copy button
 * - `leadingSelect` / `trailingSelect` · native select addons `{ options, value, onChange }`
 * - `texts` · `{ label, hint, error, help, placeholder, leadingText, prefix, copy… }`
 * - `icons` · `{ leading, trailing, help, invalid }`
 * - `images` · `{ leading }`
 * - `styles` · `{ label, input, icon, hint, error, leadingText, prefix }`
 * - `extra` · `{ root, field, input }`
 * - `events` · DOM handlers plus `onValueChange`
 * - `attrs` · `name`, `min`, `max`, `step`, `inputMode`…
 * - `showDefault` / `children` · as on every Aqo component
 */
export function AqoInput({
  type = "text", size = "md", value, defaultValue = "", required, invalid, disabled, readOnly, stepper, copyable = false,
  leadingSelect, trailingSelect, texts, icons, images, styles, extra, events, attrs, showDefault, children, ref,
}: AqoInputParams) {
  const autoId = useId();
  const id = attrs?.id ?? autoId;
  const input = useRef<HTMLInputElement>(null);
  const [inner, setInner] = useState(defaultValue);
  const [reveal, setReveal] = useState(false);
  const [copied, setCopied] = useState(false);
  const { onValueChange, ...domEvents } = events ?? {};
  const current = value ?? inner;
  const isInvalid = !!invalid || !!texts?.error;
  const c = aqoInputClasses({ size, invalid: isInvalid, disabled });
  const message = texts?.error ?? texts?.hint;
  const showIcon = aqoShows(showDefault, "icon");
  const image = aqoImage(images?.leading);
  const picker = type === "date" || type === "datetime-local" || type === "time";

  const commit = (next: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(current); setCopied(true); } catch { /* clipboard blocked */ }
  };

  const stepBy = Number(attrs?.step) || 1;
  const min = attrs?.min !== undefined ? Number(attrs.min) : -Infinity;
  const max = attrs?.max !== undefined ? Number(attrs.max) : Infinity;
  const numeric = Number(current) || 0;
  const bump = (direction: 1 | -1) => commit(String(Math.round(Math.min(max, Math.max(min, numeric + direction * stepBy)) * 1e6) / 1e6));
  const locked = disabled || readOnly;

  const leadingIcon = icons?.leading && showIcon ? (
    picker ? (
      <button type="button" disabled={disabled} aria-label={texts?.openPicker ?? "Open picker"} onClick={() => input.current?.showPicker?.()} className={c.iconButton}>
        <AqoIcon name={icons.leading} className={aqoCx(c.icon, styles?.icon)} />
      </button>
    ) : <AqoIcon name={icons.leading} className={aqoCx(c.icon, styles?.icon)} />
  ) : null;

  const parts: AqoInputParts = {
    leading: (
      <>
        {texts?.prefix && <span className={aqoCx(c.prefix, styles?.prefix)}>{texts.prefix}</span>}
        {stepper === "sides" && (
          <button type="button" aria-label={texts?.decrease ?? "Decrease"} disabled={locked || numeric <= min} onClick={() => bump(-1)} className={c.stepStart}>
            <AqoIcon name="aqo:minus" className={c.icon} />
          </button>
        )}
        {leadingIcon}
        {image && <img src={image.src} alt={image.alt} className={c.image} />}
        {texts?.leadingText && <span className={aqoCx(c.leadingText, styles?.leadingText)}>{texts.leadingText}</span>}
        {leadingSelect && <AqoInputSelectAddon select={leadingSelect} classes={c} disabled={disabled} />}
      </>
    ),
    input: (
      <input
        {...attrs}
        {...domEvents}
        ref={aqoMergeRefs(input, ref)}
        id={id}
        type={type === "password" && reveal ? "text" : type}
        value={current}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={texts?.placeholder}
        aria-invalid={isInvalid || undefined}
        aria-describedby={message ? `${id}-message` : undefined}
        onChange={(event) => { commit(event.target.value); domEvents.onChange?.(event); }}
        className={aqoCx(c.input, stepper === "sides" && "text-center", styles?.input, extra?.input)}
      />
    ),
    trailing: (
      <>
        {isInvalid && showIcon ? <AqoIcon name={icons?.invalid ?? "circle-alert"} className={c.invalidIcon} />
          : icons?.trailing && showIcon ? <AqoIcon name={icons.trailing} className={aqoCx(c.icon, styles?.icon)} /> : null}
        {trailingSelect && <AqoInputSelectAddon select={trailingSelect} classes={c} disabled={disabled} />}
        {type === "password" && (
          <button type="button" disabled={disabled} aria-pressed={reveal} aria-label={reveal ? (texts?.hidePassword ?? "Hide password") : (texts?.showPassword ?? "Show password")} onClick={() => setReveal(!reveal)} className={c.iconButton}>
            <AqoIcon name={reveal ? "eye-off" : "eye"} className={c.icon} />
          </button>
        )}
        {copyable && (
          <button type="button" disabled={disabled} onClick={copy} className={c.segment}>
            <AqoIcon name={copied ? "aqo:check" : "copy"} className={c.icon} />
            <span>{copied ? (texts?.copied ?? "Copied") : (texts?.copy ?? "Copy")}</span>
          </button>
        )}
        {stepper === "sides" && (
          <button type="button" aria-label={texts?.increase ?? "Increase"} disabled={locked || numeric >= max} onClick={() => bump(1)} className={c.stepEnd}>
            <AqoIcon name="aqo:plus" className={c.icon} />
          </button>
        )}
        {stepper === "stacked" && (
          <span className={c.stepStack}>
            <button type="button" aria-label={texts?.increase ?? "Increase"} disabled={locked || numeric >= max} onClick={() => bump(1)} className={c.stepStackButton}><AqoIcon name="chevron-up" className="size-4" /></button>
            <button type="button" aria-label={texts?.decrease ?? "Decrease"} disabled={locked || numeric <= min} onClick={() => bump(-1)} className={c.stepStackButton}><AqoIcon name="chevron-down" className="size-4" /></button>
          </span>
        )}
      </>
    ),
  };

  return (
    <AqoField htmlFor={id} size={size} required={required} invalid={isInvalid} disabled={disabled} texts={texts} icons={icons} styles={styles} extra={{ root: extra?.root }} showDefault={showDefault}>
      <div className={aqoCx(aqoShows(showDefault, "field") && c.field, extra?.field)}>
        {aqoRenderChildren(children, parts, <>{parts.leading}{parts.input}{parts.trailing}</>)}
      </div>
    </AqoField>
  );
}

/* ── Tags ── */
export interface AqoInputTagsParams {
  size?: AqoInputSize;
  /** Controlled tags. Pair it with `events.onTagsChange`. */
  tags?: string[];
  defaultTags?: string[];
  /** Maximum number of tags. */
  max?: number;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  /** `label` · `hint` · `error` · `help` · `placeholder` (default "Add tag"). */
  texts?: { label?: string; hint?: string; error?: string; help?: string; placeholder?: string };
  icons?: { help?: string };
  /** `tag`: classes for each tag chip. */
  styles?: { label?: string; input?: string; hint?: string; error?: string; tag?: string };
  extra?: { root?: string; field?: string };
  /** DOM handlers on the text `<input>` plus `onTagsChange(tags)`. Enter or "," adds a tag, Backspace removes the last. */
  events?: AqoEvents<HTMLInputElement> & { onTagsChange?: (tags: string[]) => void };
  attrs?: AqoAttrs<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "hint" | "field">;
  ref?: Ref<HTMLInputElement>;
}
/**
 * **AqoInputTags**: type and press Enter (or ",") to add removable tags.
 * - `tags` / `defaultTags` · controlled / uncontrolled
 * - `max` · tag limit
 * - `texts` · `{ label, hint, error, help, placeholder }`
 * - `styles` · `{ label, input, hint, error, tag }`
 * - `extra` · `{ root, field }`
 * - `events` · DOM handlers plus `onTagsChange`
 * - `size` / `required` / `invalid` / `disabled` / `attrs` / `showDefault` · as on `AqoInput`
 */
export function AqoInputTags({ size = "md", tags, defaultTags = [], max, required, invalid, disabled, texts, icons, styles, extra, events, attrs, showDefault, ref }: AqoInputTagsParams) {
  const autoId = useId();
  const id = attrs?.id ?? autoId;
  const input = useRef<HTMLInputElement>(null);
  const [inner, setInner] = useState(defaultTags);
  const [draft, setDraft] = useState("");
  const { onTagsChange, ...domEvents } = events ?? {};
  const list = tags ?? inner;
  const isInvalid = !!invalid || !!texts?.error;
  const c = aqoInputClasses({ size, invalid: isInvalid, disabled });
  const message = texts?.error ?? texts?.hint;

  const commit = (next: string[]) => {
    if (tags === undefined) setInner(next);
    onTagsChange?.(next);
  };
  const addMany = (values: string[]) => {
    const next = [...list];
    for (const raw of values) {
      const tag = raw.trim();
      if (tag && !next.includes(tag) && (max === undefined || next.length < max)) next.push(tag);
    }
    if (next.length !== list.length) commit(next);
    setDraft("");
  };

  return (
    <AqoField htmlFor={id} size={size} required={required} invalid={isInvalid} disabled={disabled} texts={texts} icons={icons} styles={styles} extra={{ root: extra?.root }} showDefault={showDefault}>
      <div onClick={() => input.current?.focus()} className={aqoCx(aqoShows(showDefault, "field") && c.field, "cursor-text flex-wrap py-1.5", extra?.field)}>
        {list.map((tag) => (
          <AqoBadge key={tag} size="md" variant="rounded" color="gray" closable={!disabled} texts={{ label: tag, close: `Remove ${tag}` }} extra={{ root: styles?.tag }} events={{ onClose: () => commit(list.filter((item) => item !== tag)) }} />
        ))}
        <input
          {...attrs}
          {...domEvents}
          ref={aqoMergeRefs(input, ref)}
          id={id}
          value={draft}
          disabled={disabled || (max !== undefined && list.length >= max)}
          placeholder={texts?.placeholder ?? "Add tag"}
          aria-invalid={isInvalid || undefined}
          aria-describedby={message ? `${id}-message` : undefined}
          onChange={(event) => {
            const text = event.target.value;
            if (text.includes(",")) addMany(text.split(","));
            else setDraft(text);
            domEvents.onChange?.(event);
          }}
          onKeyDown={(event) => {
            domEvents.onKeyDown?.(event);
            if (event.key === "Enter") { event.preventDefault(); addMany([draft]); }
            else if (event.key === "Backspace" && !draft && list.length) commit(list.slice(0, -1));
          }}
          onBlur={(event) => { domEvents.onBlur?.(event); if (draft) addMany([draft]); }}
          className={aqoCx(c.tagsInput, styles?.input)}
        />
      </div>
    </AqoField>
  );
}

/* ── Textarea ── */
export interface AqoInputTextareaParams {
  size?: AqoInputSize;
  rows?: number;
  value?: string;
  defaultValue?: string;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Let the user drag to resize vertically. Default true. */
  resizable?: boolean;
  texts?: { label?: string; hint?: string; error?: string; help?: string; placeholder?: string };
  icons?: { help?: string };
  styles?: { label?: string; textarea?: string; hint?: string; error?: string };
  extra?: { root?: string; textarea?: string };
  /** DOM handlers on the `<textarea>` plus `onValueChange(value)`. */
  events?: AqoEvents<HTMLTextAreaElement> & { onValueChange?: (value: string) => void };
  attrs?: AqoAttrs<TextareaHTMLAttributes<HTMLTextAreaElement>, HTMLTextAreaElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "hint">;
  ref?: Ref<HTMLTextAreaElement>;
}
/**
 * **AqoInputTextarea**: multi-line input with label, hint and error.
 * - `rows` / `resizable`
 * - `value` / `defaultValue` · controlled / uncontrolled
 * - `texts` · `{ label, hint, error, help, placeholder }`
 * - `styles` · `{ label, textarea, hint, error }`
 * - `extra` · `{ root, textarea }`
 * - `events` · DOM handlers plus `onValueChange`
 * - `size` / `required` / `invalid` / `disabled` / `readOnly` / `attrs` / `showDefault` · as on `AqoInput`
 */
export function AqoInputTextarea({ size = "md", rows = 4, value, defaultValue = "", required, invalid, disabled, readOnly, resizable = true, texts, icons, styles, extra, events, attrs, showDefault, ref }: AqoInputTextareaParams) {
  const autoId = useId();
  const id = attrs?.id ?? autoId;
  const [inner, setInner] = useState(defaultValue);
  const { onValueChange, ...domEvents } = events ?? {};
  const isInvalid = !!invalid || !!texts?.error;
  const c = aqoInputClasses({ size, invalid: isInvalid, disabled });
  const message = texts?.error ?? texts?.hint;
  return (
    <AqoField htmlFor={id} size={size} required={required} invalid={isInvalid} disabled={disabled} texts={texts} icons={icons} styles={styles} extra={{ root: extra?.root }} showDefault={showDefault}>
      <textarea
        {...attrs}
        {...domEvents}
        ref={ref}
        id={id}
        rows={rows}
        value={value ?? inner}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={texts?.placeholder}
        aria-invalid={isInvalid || undefined}
        aria-describedby={message ? `${id}-message` : undefined}
        onChange={(event) => {
          if (value === undefined) setInner(event.target.value);
          onValueChange?.(event.target.value);
          domEvents.onChange?.(event);
        }}
        className={aqoCx(c.textarea, resizable ? "resize-y" : "resize-none", styles?.textarea, extra?.textarea)}
      />
    </AqoField>
  );
}

/* ── Verification code ── */
export interface AqoInputCodeParams {
  /** Number of boxes (ignored when `groups` is set). */
  length?: number;
  /** Split into groups with a separator between them, e.g. `[3, 3]` → 000 – 000. */
  groups?: number[];
  /** `md` 56px · `lg` 64px · `xl` 80px boxes (they shrink on small screens). */
  size?: AqoCodeSize;
  /** Controlled code. Pair it with `events.onValueChange`. */
  value?: string;
  defaultValue?: string;
  /** Digits only (default). Set false to allow letters. */
  numeric?: boolean;
  autoFocus?: boolean;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  /** `id` of the first box. */
  id?: string;
  /** Adds a hidden input carrying the whole code, so it submits with a `<form>`. */
  name?: string;
  /** `label` · `hint` · `error` · `help` · `placeholder` (default "0") · `separator` (default "–") · `digit` (aria-label prefix). */
  texts?: { label?: string; hint?: string; error?: string; help?: string; placeholder?: string; separator?: string; digit?: string };
  icons?: { help?: string };
  styles?: { label?: string; box?: string; hint?: string; error?: string };
  extra?: { root?: string; group?: string };
  /** `onValueChange(code)` on every change · `onComplete(code)` when all boxes are filled. */
  events?: { onValueChange?: (value: string) => void; onComplete?: (value: string) => void };
  showDefault?: AqoShowDefault<"root" | "label" | "hint">;
}
/**
 * **AqoInputCode**: separate boxes for OTP / verification codes. Supports typing, paste, autofill, Backspace and arrow keys.
 * - `length` / `groups` · box count or grouped layout
 * - `size` · md, lg, xl
 * - `value` / `defaultValue` · controlled / uncontrolled
 * - `numeric` / `autoFocus` / `required` / `invalid` / `disabled`
 * - `name` · hidden input for forms
 * - `texts` · `{ label, hint, error, help, placeholder, separator, digit }`
 * - `styles` · `{ label, box, hint, error }`
 * - `extra` · `{ root, group }`
 * - `events` · `{ onValueChange, onComplete }`
 */
export function AqoInputCode({
  length = 4, groups, size = "md", value, defaultValue = "", numeric = true, autoFocus = false, required, invalid, disabled, id: idProp, name,
  texts, icons, styles, extra, events, showDefault,
}: AqoInputCodeParams) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const sizes = groups ?? [length];
  const total = sizes.reduce((sum, n) => sum + n, 0);
  const [inner, setInner] = useState<string[]>(() => Array.from({ length: total }, (_, i) => defaultValue[i] ?? ""));
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const chars = value !== undefined ? Array.from({ length: total }, (_, i) => value[i] ?? "") : inner;
  const isInvalid = !!invalid || !!texts?.error;
  const c = aqoCodeClasses({ size, invalid: isInvalid, disabled });
  const message = texts?.error ?? texts?.hint;
  const boundaries = new Set<number>();
  sizes.slice(0, -1).reduce((sum, n) => { boundaries.add(sum + n); return sum + n; }, 0);

  const commit = (next: string[]) => {
    if (value === undefined) setInner(next);
    const joined = next.join("");
    events?.onValueChange?.(joined);
    if (next.every(Boolean)) events?.onComplete?.(joined);
  };
  const clean = (text: string) => (numeric ? text.replace(/\D/g, "") : text.replace(/\s/g, ""));
  const focusAt = (index: number) => refs.current[Math.max(0, Math.min(total - 1, index))]?.focus();

  return (
    <AqoField htmlFor={id} required={required} invalid={isInvalid} disabled={disabled} texts={texts} icons={icons} styles={styles} extra={{ root: extra?.root }} showDefault={showDefault}>
      <div role="group" aria-label={texts?.label} className={aqoCx(c.group, extra?.group)}>
        {chars.map((char, index) => (
          <Fragment key={index}>
            {boundaries.has(index) && <span aria-hidden="true" className={c.separator}>{texts?.separator ?? "–"}</span>}
            <input
              ref={(node) => { refs.current[index] = node; }}
              id={index === 0 ? id : `${id}-${index}`}
              value={char}
              disabled={disabled}
              required={required}
              autoFocus={autoFocus && index === 0}
              inputMode={numeric ? "numeric" : "text"}
              autoComplete={index === 0 ? "one-time-code" : "off"}
              placeholder={texts?.placeholder ?? "0"}
              aria-label={`${texts?.digit ?? "Digit"} ${index + 1}`}
              aria-invalid={isInvalid || undefined}
              aria-describedby={message ? `${id}-message` : undefined}
              onFocus={(event) => event.target.select()}
              onChange={(event) => {
                const raw = clean(event.target.value);
                const previous = chars[index];
                const text = previous && raw.length > 1 && raw.startsWith(previous) ? raw.slice(previous.length) : raw;
                const next = chars.slice();
                if (!text) { next[index] = ""; commit(next); return; }
                const typed = [...text];
                typed.forEach((digit, offset) => { if (index + offset < total) next[index + offset] = digit; });
                commit(next);
                focusAt(index + typed.length);
              }}
              onKeyDown={(event) => {
                if (event.key === "Backspace" && !chars[index] && index > 0) {
                  event.preventDefault();
                  const next = chars.slice();
                  next[index - 1] = "";
                  commit(next);
                  focusAt(index - 1);
                } else if (event.key === "ArrowLeft") { event.preventDefault(); focusAt(index - 1); }
                else if (event.key === "ArrowRight") { event.preventDefault(); focusAt(index + 1); }
              }}
              className={aqoCx(c.box, styles?.box)}
            />
          </Fragment>
        ))}
        {name && <input type="hidden" name={name} value={chars.join("")} />}
      </div>
    </AqoField>
  );
}

/* ── File ── */
export interface AqoInputFileParams {
  size?: AqoInputSize;
  /** File types, e.g. `"image/*"` or `".svg,.png"`. */
  accept?: string;
  multiple?: boolean;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  /** `label` · `hint` · `error` · `help` · `placeholder` (default "No file chosen") · `browse` (default "Browse") · `clear` (aria-label). */
  texts?: { label?: string; hint?: string; error?: string; help?: string; placeholder?: string; browse?: string; clear?: string };
  icons?: { help?: string };
  styles?: { label?: string; fileName?: string; browse?: string; hint?: string; error?: string };
  extra?: { root?: string; field?: string };
  /** DOM handlers on the file `<input>` plus `onFilesChange(files)`. */
  events?: AqoEvents<HTMLInputElement> & { onFilesChange?: (files: File[]) => void };
  attrs?: AqoAttrs<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "hint" | "field">;
  ref?: Ref<HTMLInputElement>;
}
/**
 * **AqoInputFile**: file picker that looks like an input: file name + "Browse" button.
 * - `accept` / `multiple`
 * - `texts` · `{ label, hint, error, help, placeholder, browse, clear }`
 * - `styles` · `{ label, fileName, browse, hint, error }`
 * - `extra` · `{ root, field }`
 * - `events` · DOM handlers plus `onFilesChange`
 * - `size` / `required` / `invalid` / `disabled` / `attrs` / `showDefault` · as on `AqoInput`
 */
export function AqoInputFile({ size = "md", accept, multiple = false, required, invalid, disabled, texts, icons, styles, extra, events, attrs, showDefault, ref }: AqoInputFileParams) {
  const autoId = useId();
  const id = attrs?.id ?? autoId;
  const input = useRef<HTMLInputElement>(null);
  const [names, setNames] = useState<string[]>([]);
  const { onFilesChange, ...domEvents } = events ?? {};
  const isInvalid = !!invalid || !!texts?.error;
  const c = aqoInputClasses({ size, invalid: isInvalid, disabled });
  const message = texts?.error ?? texts?.hint;
  const clear = () => {
    if (input.current) input.current.value = "";
    setNames([]);
    onFilesChange?.([]);
  };
  return (
    <AqoField htmlFor={id} size={size} required={required} invalid={isInvalid} disabled={disabled} texts={texts} icons={icons} styles={styles} extra={{ root: extra?.root }} showDefault={showDefault}>
      <div className={aqoCx(aqoShows(showDefault, "field") && c.field, extra?.field)}>
        <input
          {...attrs}
          {...domEvents}
          ref={aqoMergeRefs(input, ref)}
          id={id}
          type="file"
          accept={accept}
          multiple={multiple}
          required={required}
          disabled={disabled}
          aria-invalid={isInvalid || undefined}
          aria-describedby={message ? `${id}-message` : undefined}
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            setNames(files.map((file) => file.name));
            onFilesChange?.(files);
            domEvents.onChange?.(event);
          }}
          className="sr-only"
        />
        <span className={aqoCx(c.fileName, names.length ? "text-slate-900" : "text-slate-400", styles?.fileName)}>
          {names.length ? names.join(", ") : (texts?.placeholder ?? "No file chosen")}
        </span>
        {names.length > 0 && !disabled && (
          <button type="button" aria-label={texts?.clear ?? "Clear"} onClick={clear} className={c.iconButton}><AqoIcon name="aqo:x" className={c.icon} /></button>
        )}
        <button type="button" disabled={disabled} onClick={() => input.current?.click()} className={aqoCx(c.segment, styles?.browse)}>{texts?.browse ?? "Browse"}</button>
      </div>
    </AqoField>
  );
}