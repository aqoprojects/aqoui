"use client";
import { createContext, useContext, useId, useState, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { aqoCx, aqoImage, aqoShows, type AqoImage, type AqoShowDefault } from "../core/foundation";
import { aqoCheckboxClasses, aqoRadioCardClasses, aqoRadioClasses, aqoRadioGroupClasses, type AqoChoiceKind, type AqoRadioSize } from "../core/styles";
import { AqoAvatar, type AqoAvatarParams } from "./avatar";
import { AqoBadge } from "./badge";
import { AqoIcon, aqoRenderChildren, type AqoAttrs, type AqoChildren, type AqoEvents } from "./foundation";

/* ── internals: group context + shared hook ── */
interface AqoChoiceGroupValue {
  kind: AqoChoiceKind; name: string; size: AqoRadioSize; indicatorPosition: "start" | "end"; disabled: boolean;
  has: (value: string) => boolean; set: (value: string, on: boolean) => void;
}
const AqoChoiceGroupContext = createContext<AqoChoiceGroupValue | null>(null);

interface AqoChoiceOptions {
  value?: string; kind?: AqoChoiceKind; size?: AqoRadioSize; indicatorPosition?: "start" | "end";
  checked?: boolean; defaultChecked?: boolean; disabled?: boolean; onCheckedChange?: (checked: boolean) => void;
}
function useAqoChoice(o: AqoChoiceOptions) {
  const group = useContext(AqoChoiceGroupContext);
  const [inner, setInner] = useState(o.defaultChecked ?? false);
  const value = o.value;
  const checked = group && value !== undefined ? group.has(value) : (o.checked ?? inner);
  const change = (next: boolean) => {
    if (group && value !== undefined) group.set(value, next);
    else if (o.checked === undefined) setInner(next);
    o.onCheckedChange?.(next);
  };
  return {
    kind: o.kind ?? group?.kind ?? "radio",
    size: o.size ?? group?.size ?? "sm",
    position: o.indicatorPosition ?? group?.indicatorPosition ?? "start",
    disabled: o.disabled ?? group?.disabled ?? false,
    name: group?.name,
    checked,
    change,
  };
}

function AqoChoiceBox({ kind, size, checked, disabled, boxClass, markClass }: { kind: AqoChoiceKind; size: AqoRadioSize; checked: boolean; disabled: boolean; boxClass?: string; markClass?: string }) {
  if (kind === "radio") {
    const r = aqoRadioClasses({ size, checked, disabled });
    return <><span aria-hidden="true" className={aqoCx(r.box, boxClass)} />{checked && <span aria-hidden="true" className={aqoCx(r.dot, markClass)} />}</>;
  }
  const k = aqoCheckboxClasses({ size, state: checked ? "checked" : "unchecked", disabled });
  return <><span aria-hidden="true" className={aqoCx(k.box, boxClass)} />{checked && <AqoIcon name="aqo:check" className={aqoCx(k.glyph, markClass)} />}</>;
}

/* ── Plain radio ── */
export interface AqoRadioParts { control: ReactNode; label: ReactNode; supporting: ReactNode }
export interface AqoRadioParams {
  /** The value this radio stands for. Needed inside `AqoRadioGroup`. */
  value?: string;
  /** Inside a group this follows the group. Alone, `checkbox` draws a checkbox. */
  kind?: AqoChoiceKind;
  size?: AqoRadioSize;
  /** Controlled state (outside a group). Pair it with `events.onCheckedChange`. */
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  /** `label` (default "Pay on delivery") · `supporting`: smaller line under it. */
  texts?: { label?: string; supporting?: string };
  styles?: { box?: string; dot?: string; label?: string; supporting?: string };
  /** `root`: outer `<label>` · `control`: the circle wrapper · `text`: label/supporting column. */
  extra?: { root?: string; control?: string; text?: string };
  /** DOM handlers on the `<input>` plus `onCheckedChange(checked)`. */
  events?: AqoEvents<HTMLInputElement> & { onCheckedChange?: (checked: boolean) => void };
  /** Attributes on the `<input>`: `name`, `id`, `required`, `aria-*`… */
  attrs?: AqoAttrs<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "supporting">;
  children?: AqoChildren<AqoRadioParts>;
  ref?: Ref<HTMLInputElement>;
}
/**
 * **AqoRadio**: radio with optional label and supporting text. For several radios that exclude each other, use `AqoRadioGroup`.
 * - `value` / `kind` / `size` / `disabled`
 * - `checked` / `defaultChecked` · controlled / uncontrolled
 * - `texts` · `{ label, supporting }`
 * - `styles` · `{ box, dot, label, supporting }`
 * - `extra` · `{ root, control, text }`
 * - `events` · DOM handlers plus `onCheckedChange`
 * - `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoRadio({ value, kind, size, checked, defaultChecked, disabled, texts, styles, extra, events, attrs, showDefault, children, ref }: AqoRadioParams) {
  const { onCheckedChange, ...domEvents } = events ?? {};
  const ch = useAqoChoice({ value, kind, size, checked, defaultChecked, disabled, onCheckedChange });
  const c = aqoRadioClasses({ size: ch.size, checked: ch.checked, disabled: ch.disabled });
  const parts: AqoRadioParts = {
    control: (
      <span className={aqoCx(c.control, extra?.control)}>
        <input
          {...attrs}
          {...domEvents}
          ref={ref}
          type={ch.kind}
          name={attrs?.name ?? ch.name}
          value={value}
          checked={ch.checked}
          disabled={ch.disabled}
          onChange={(event) => { ch.change(event.target.checked); domEvents.onChange?.(event); }}
          className={c.input}
        />
        <AqoChoiceBox kind={ch.kind} size={ch.size} checked={ch.checked} disabled={ch.disabled} boxClass={styles?.box} markClass={styles?.dot} />
      </span>
    ),
    label: aqoShows(showDefault, "label") ? <span className={aqoCx(c.label, styles?.label)}>{texts?.label ?? "Pay on delivery"}</span> : null,
    supporting: texts?.supporting && aqoShows(showDefault, "supporting") ? <span className={aqoCx(c.supporting, styles?.supporting)}>{texts.supporting}</span> : null,
  };
  return (
    <label className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
      {aqoRenderChildren(children, parts, <>{parts.control}{(parts.label || parts.supporting) && <span className={aqoCx(c.text, extra?.text)}>{parts.label}{parts.supporting}</span>}</>)}
    </label>
  );
}

/* ── Card ── */
export interface AqoRadioCardParts { indicator: ReactNode; leading: ReactNode; label: ReactNode; price: ReactNode; badge: ReactNode; supporting: ReactNode; actions: ReactNode }
export interface AqoRadioCardParams {
  /** The value this card stands for. Needed inside `AqoRadioGroup`. */
  value?: string;
  /** `radio` (pick one) or `checkbox` (pick many). Follows the group when inside one. */
  kind?: AqoChoiceKind;
  size?: AqoRadioSize;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  /** `start` beside the content · `end` top-right corner. */
  indicatorPosition?: "start" | "end";
  /** `inline` price next to the label · `large` big price under it. */
  pricing?: "inline" | "large";
  /** `label` · `supporting` · `price` (e.g. "₦5,000/month", or "₦5,000" when `large`) · `priceUnit` (e.g. "per month", `large` only) · `badge` (green pill) · `actions` (link-style buttons, e.g. ["Set as default", "Edit"]). */
  texts?: { label?: string; supporting?: string; price?: string; priceUnit?: string; badge?: string; actions?: string[] };
  /** `leading`: icon name shown in a small framed box. */
  icons?: { leading?: string };
  /** `leading`: logo image (card brand…). */
  images?: { leading?: AqoImage };
  /** Shows an avatar before the text (`AqoAvatar` params). */
  avatar?: AqoAvatarParams;
  styles?: { label?: string; supporting?: string; price?: string; badge?: string; icon?: string; image?: string; action?: string };
  /** `root`: the card · `inner`: the content row. */
  extra?: { root?: string; inner?: string };
  /** DOM handlers on the `<input>` plus `onCheckedChange(checked)` and `onActionClick(index, label)`. */
  events?: AqoEvents<HTMLInputElement> & { onCheckedChange?: (checked: boolean) => void; onActionClick?: (index: number, label: string) => void };
  attrs?: AqoAttrs<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>;
  showDefault?: AqoShowDefault<"root" | "indicator" | "leading" | "label" | "price" | "badge" | "supporting" | "actions">;
  /** Your own content, or `({ indicator, leading, label, price, badge, supporting, actions }) => …`. */
  children?: AqoChildren<AqoRadioCardParts>;
  ref?: Ref<HTMLInputElement>;
}
/**
 * **AqoRadioCard**: a whole card that is one radio (or checkbox): plans, payment methods, people.
 * - `value` / `kind` / `size` / `disabled`
 * - `checked` / `defaultChecked` · controlled / uncontrolled (outside a group)
 * - `indicatorPosition` · start or end
 * - `pricing` · inline or large
 * - `texts` · `{ label, supporting, price, priceUnit, badge, actions }`
 * - `icons` · `{ leading }` · `images` · `{ leading }` · `avatar` · `AqoAvatar` params
 * - `styles` · `{ label, supporting, price, badge, icon, image, action }`
 * - `extra` · `{ root, inner }`
 * - `events` · DOM handlers plus `onCheckedChange` and `onActionClick`
 * - `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoRadioCard({ value, kind, size, checked, defaultChecked, disabled, indicatorPosition, pricing = "inline", texts, icons, images, avatar, styles, extra, events, attrs, showDefault, children, ref }: AqoRadioCardParams) {
  const { onCheckedChange, onActionClick, ...domEvents } = events ?? {};
  const descId = useId();
  const ch = useAqoChoice({ value, kind, size, indicatorPosition, checked, defaultChecked, disabled, onCheckedChange });
  const c = aqoRadioCardClasses({ size: ch.size, selected: ch.checked, disabled: ch.disabled, indicatorPosition: ch.position });
  const show = (part: "indicator" | "leading" | "label" | "price" | "badge" | "supporting" | "actions") => aqoShows(showDefault, part);
  const image = aqoImage(images?.leading);
  const accessibleName = [texts?.label, pricing === "inline" ? texts?.price : undefined].filter(Boolean).join(" ");

  const parts: AqoRadioCardParts = {
    indicator: show("indicator") ? <span aria-hidden="true" className={c.control}><AqoChoiceBox kind={ch.kind} size={ch.size} checked={ch.checked} disabled={ch.disabled} /></span> : null,
    leading: !show("leading") ? null
      : avatar ? <AqoAvatar size="md" {...avatar} />
      : image ? <img src={image.src} alt={image.alt} className={aqoCx(c.leadingImage, styles?.image)} />
      : icons?.leading ? <span className={c.leading}><AqoIcon name={icons.leading} className={aqoCx(c.leadingIcon, styles?.icon)} /></span> : null,
    label: show("label") ? <span className={aqoCx(c.label, styles?.label)}>{texts?.label ?? "Basic plan"}</span> : null,
    price: texts?.price && show("price")
      ? pricing === "large"
        ? <span className={c.priceLarge}><span className={aqoCx(c.priceBig, styles?.price)}>{texts.price}</span>{texts.priceUnit && <span className={c.priceUnit}>{texts.priceUnit}</span>}</span>
        : <span className={aqoCx(c.price, styles?.price)}>{texts.price}</span>
      : null,
    badge: texts?.badge && show("badge") ? <span className="ml-auto"><AqoBadge size="sm" color="success" texts={{ label: texts.badge }} extra={{ root: styles?.badge }} /></span> : null,
    supporting: texts?.supporting && show("supporting") ? <span id={descId} className={aqoCx(c.supporting, styles?.supporting)}>{texts.supporting}</span> : null,
    actions: texts?.actions?.length && show("actions") ? (
      <span className={c.actions}>
        {texts.actions.map((label, index) => (
          <button key={label} type="button" onClick={() => onActionClick?.(index, label)} className={aqoCx(c.action, index > 0 && c.actionPrimary, styles?.action)}>{label}</button>
        ))}
      </span>
    ) : null,
  };

  return (
    <div className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
      <input
        {...attrs}
        {...domEvents}
        ref={ref}
        type={ch.kind}
        name={attrs?.name ?? ch.name}
        value={value}
        checked={ch.checked}
        disabled={ch.disabled}
        aria-label={attrs?.["aria-label"] ?? (accessibleName || undefined)}
        aria-describedby={texts?.supporting ? descId : undefined}
        onChange={(event) => { ch.change(event.target.checked); domEvents.onChange?.(event); }}
        className={c.input}
      />
      <div className={aqoCx(c.inner, extra?.inner)}>
        {aqoRenderChildren(children, parts, (
          <>
            {parts.indicator}{parts.leading}
            <span className={c.body}>
              <span className={c.titleRow}>{parts.label}{pricing === "inline" && parts.price}{parts.badge}</span>
              {pricing === "large" && parts.price}
              {parts.supporting}{parts.actions}
            </span>
          </>
        ))}
      </div>
    </div>
  );
}

/* ── Group ── */
export type AqoRadioGroupOption = Omit<AqoRadioCardParams, "value" | "kind" | "size" | "indicatorPosition" | "checked" | "defaultChecked" | "children" | "ref"> & { value: string };
export interface AqoRadioGroupParams {
  /** `radio` pick one (uses `value`) · `checkbox` pick many (uses `values`). */
  kind?: AqoChoiceKind;
  /** `card` bordered cards · `plain` simple radios in a column. */
  variant?: "card" | "plain";
  size?: AqoRadioSize;
  indicatorPosition?: "start" | "end";
  /** Card columns from `sm` up (always 1 on phones). */
  columns?: 1 | 2 | 3 | 4;
  /** Selected value (`kind="radio"`). Pair it with `events.onValueChange`. */
  value?: string;
  defaultValue?: string;
  /** Selected values (`kind="checkbox"`). Pair it with `events.onValuesChange`. */
  values?: string[];
  defaultValues?: string[];
  /** Shared input `name` (generated if omitted). */
  name?: string;
  disabled?: boolean;
  /** Default items, rendered for you. Each takes the `AqoRadioCard` params. */
  options?: AqoRadioGroupOption[];
  extra?: { root?: string };
  events?: { onValueChange?: (value: string) => void; onValuesChange?: (values: string[]) => void };
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root">;
  /** Your own `<AqoRadioCard />` / `<AqoRadio />` items, or `({ items }) => …` to extend the default ones. */
  children?: AqoChildren<{ items: ReactNode }>;
}
/**
 * **AqoRadioGroup**: keeps the selection for a set of radios, cards or checkboxes.
 * - `kind` · radio or checkbox
 * - `variant` · card or plain
 * - `size` / `indicatorPosition` / `columns` / `disabled` / `name`
 * - `value` / `defaultValue` · selection for radio
 * - `values` / `defaultValues` · selection for checkbox
 * - `options` · `[{ value, texts, icons, images, avatar, pricing… }]`
 * - `extra` · `{ root }`
 * - `events` · `{ onValueChange, onValuesChange }`
 * - `attrs` / `showDefault` / `children` · children can be your own `AqoRadioCard`s
 */
export function AqoRadioGroup({
  kind = "radio", variant = "card", size = "sm", indicatorPosition = "start", columns = 1, value, defaultValue, values, defaultValues = [],
  name, disabled = false, options = [], extra, events, attrs, showDefault, children,
}: AqoRadioGroupParams) {
  const autoName = useId();
  const [innerValue, setInnerValue] = useState<string | undefined>(defaultValue);
  const [innerValues, setInnerValues] = useState<string[]>(defaultValues);
  const current = value ?? innerValue;
  const currentValues = values ?? innerValues;
  const ctx: AqoChoiceGroupValue = {
    kind, name: name ?? autoName, size, indicatorPosition, disabled,
    has: (v) => (kind === "radio" ? current === v : currentValues.includes(v)),
    set: (v, on) => {
      if (kind === "radio") {
        if (!on) return;
        if (value === undefined) setInnerValue(v);
        events?.onValueChange?.(v);
      } else {
        const next = on ? [...currentValues.filter((x) => x !== v), v] : currentValues.filter((x) => x !== v);
        if (values === undefined) setInnerValues(next);
        events?.onValuesChange?.(next);
      }
    },
  };
  const items = options.map(({ value: optionValue, ...option }) =>
    variant === "card"
      ? <AqoRadioCard key={optionValue} value={optionValue} {...option} />
      : <AqoRadio key={optionValue} value={optionValue} texts={option.texts} disabled={option.disabled} />,
  );
  return (
    <AqoChoiceGroupContext.Provider value={ctx}>
      <div role={kind === "radio" ? "radiogroup" : "group"} {...attrs} className={aqoCx(aqoShows(showDefault, "root") && aqoRadioGroupClasses({ variant, columns }).root, extra?.root)}>
        {aqoRenderChildren(children, { items }, items)}
      </div>
    </AqoChoiceGroupContext.Provider>
  );
}