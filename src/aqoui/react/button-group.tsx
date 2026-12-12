"use client";
import { createContext, useContext, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { aqoCx, aqoShows, type AqoShowDefault } from "../core/foundation";
import { aqoButtonGroupClasses, aqoButtonGroupItemClasses, type AqoButtonGroupSize } from "../core/styles";
import { AqoIcon, aqoRenderChildren, type AqoAttrs, type AqoChildren, type AqoEvents } from "./foundation";

const AqoButtonGroupContext = createContext<{ size: AqoButtonGroupSize; fullWidth: boolean }>({ size: "md", fullWidth: false });

export interface AqoButtonGroupItemParams {
  /** Highlights this item as the chosen one. */
  selected?: boolean;
  /** Square icon-only item. `texts.label` becomes its aria-label. */
  iconOnly?: boolean;
  disabled?: boolean;
  texts?: { label?: string };
  icons?: { leading?: string; trailing?: string };
  styles?: { label?: string; icon?: string };
  extra?: { root?: string };
  events?: AqoEvents<HTMLButtonElement>;
  attrs?: AqoAttrs<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "icon">;
  children?: AqoChildren<{ leadingIcon: ReactNode; label: ReactNode; trailingIcon: ReactNode }>;
  ref?: Ref<HTMLButtonElement>;
}
/**
 * **AqoButtonGroupItem**: one segment inside `AqoButtonGroup` (size comes from the group).
 * - `selected` / `iconOnly` / `disabled`
 * - `texts` · `{ label }`
 * - `icons` · `{ leading, trailing }`
 * - `styles` · `{ label, icon }`
 * - `extra` · `{ root }`
 * - `events` / `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoButtonGroupItem({ selected = false, iconOnly = false, disabled, texts, icons, styles, extra, events, attrs, showDefault, children, ref }: AqoButtonGroupItemParams) {
  const { size, fullWidth } = useContext(AqoButtonGroupContext);
  const c = aqoButtonGroupItemClasses({ size, selected, iconOnly, fullWidth });
  const label = texts?.label ?? "Lagos";
  const parts = {
    leadingIcon: icons?.leading && aqoShows(showDefault, "icon") ? <AqoIcon name={icons.leading} className={aqoCx(c.icon, styles?.icon)} /> : null,
    label: !iconOnly && aqoShows(showDefault, "label") ? <span className={aqoCx(c.label, styles?.label)}>{label}</span> : null,
    trailingIcon: icons?.trailing && aqoShows(showDefault, "icon") ? <AqoIcon name={icons.trailing} className={aqoCx(c.icon, styles?.icon)} /> : null,
  };
  return (
    <button {...attrs} {...events} ref={ref} type="button" disabled={disabled} aria-pressed={selected} aria-label={iconOnly ? label : attrs?.["aria-label"]} className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
      {aqoRenderChildren(children, parts, <>{parts.leadingIcon}{parts.label}{parts.trailingIcon}</>)}
    </button>
  );
}

export interface AqoButtonGroupOption {
  value: string;
  texts?: { label?: string };
  icons?: { leading?: string; trailing?: string };
  disabled?: boolean;
}
export interface AqoButtonGroupParams {
  size?: AqoButtonGroupSize;
  /** Items share the full width (and stay scrollable on tiny screens). */
  fullWidth?: boolean;
  /** Make every default item icon-only. */
  iconOnly?: boolean;
  /** The selected option's `value`. */
  value?: string;
  /** Default items, rendered for you. */
  options?: AqoButtonGroupOption[];
  styles?: { label?: string; icon?: string };
  /** `root`: the group wrapper · `item`: classes added to every default item. */
  extra?: { root?: string; item?: string };
  /** `onValueChange(value)` fires when a default item is clicked. */
  events?: AqoEvents<HTMLDivElement> & { onValueChange?: (value: string) => void };
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root">;
  /** Your own `<AqoButtonGroupItem />`s, or `({ items }) => …` to extend the default ones. */
  children?: AqoChildren<{ items: ReactNode }>;
}
/**
 * **AqoButtonGroup**: joined segmented buttons.
 * - `size` · sm, md, lg
 * - `fullWidth` / `iconOnly`
 * - `value` · selected option value
 * - `options` · `[{ value, texts, icons, disabled }]` default items
 * - `styles` · `{ label, icon }` for every item
 * - `extra` · `{ root, item }`
 * - `events` · DOM handlers plus `onValueChange(value)`
 * - `attrs` / `showDefault` / `children` · children can be your own `AqoButtonGroupItem`s
 */
export function AqoButtonGroup({ size = "md", fullWidth = false, iconOnly = false, value, options = [], styles, extra, events, attrs, showDefault, children }: AqoButtonGroupParams) {
  const { onValueChange, ...domEvents } = events ?? {};
  const c = aqoButtonGroupClasses({ fullWidth });
  const items = options.map((option) => (
    <AqoButtonGroupItem key={option.value} selected={option.value === value} iconOnly={iconOnly} disabled={option.disabled} texts={option.texts} icons={option.icons} styles={styles} extra={{ root: extra?.item }} events={{ onClick: () => onValueChange?.(option.value) }} />
  ));
  return (
    <AqoButtonGroupContext.Provider value={{ size, fullWidth }}>
      <div role="group" {...attrs} {...domEvents} className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
        {aqoRenderChildren(children, { items }, items)}
      </div>
    </AqoButtonGroupContext.Provider>
  );
}