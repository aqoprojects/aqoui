"use client";
import { createContext, useContext, useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { aqoCx, aqoShows, type AqoShowDefault } from "../core/foundation";
import { aqoCheckboxClasses, aqoInputClasses, aqoMenuPartClasses, aqoSelectClasses, aqoSelectItemClasses, type AqoInputSize } from "../core/styles";
import { AqoAvatar, type AqoAvatarParams } from "./avatar";
import { AqoBadge } from "./badge";
import { AqoButton } from "./button";
import { AqoIcon, aqoRenderChildren, type AqoAttrs, type AqoChildren, type AqoEvents } from "./foundation";
import { AqoField } from "./input";

/* ── internals: context shared by the select and its items ── */
interface AqoSelectContextValue {
  size: AqoInputSize; multiple: boolean; activeValue: string | null;
  setActive: (value: string | null) => void; isSelected: (value: string) => boolean;
  choose: (value: string) => void; itemId: (value: string) => string;
}
const AqoSelectContext = createContext<AqoSelectContextValue>({
  size: "md", multiple: false, activeValue: null, setActive: () => {}, isSelected: () => false, choose: () => {}, itemId: (value) => value,
});

/* ── Item ── */
export interface AqoSelectItemParts { checkbox: ReactNode; leading: ReactNode; label: ReactNode; supporting: ReactNode; tick: ReactNode }
export interface AqoSelectItemParams {
  /** The value this row stands for. */
  value: string;
  disabled?: boolean;
  /** `label` · `supporting`: grey text after the label (e.g. "@adaeze", "12 users"). */
  texts?: { label?: string; supporting?: string };
  /** `leading`: icon name before the label. */
  icons?: { leading?: string };
  /** Shows a small avatar before the label (`AqoAvatar` params). */
  avatar?: AqoAvatarParams;
  /** Shows a green status dot before the label. */
  dot?: boolean;
  styles?: { label?: string; supporting?: string; icon?: string };
  extra?: { root?: string };
  events?: AqoEvents<HTMLDivElement>;
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root" | "leading" | "label" | "supporting" | "indicator">;
  /** Your own content, or `({ checkbox, leading, label, supporting, tick }) => …`. */
  children?: AqoChildren<AqoSelectItemParts>;
}
/**
 * **AqoSelectItem**: one row in an `AqoSelect` menu (selection comes from the select).
 * - `value` / `disabled`
 * - `texts` · `{ label, supporting }`
 * - `icons` · `{ leading }` · `avatar` · `AqoAvatar` params · `dot`
 * - `styles` · `{ label, supporting, icon }`
 * - `extra` · `{ root }`
 * - `events` / `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoSelectItem({ value, disabled = false, texts, icons, avatar, dot = false, styles, extra, events, attrs, showDefault, children }: AqoSelectItemParams) {
  const ctx = useContext(AqoSelectContext);
  const { onClick, onMouseDown, onMouseEnter, ...domEvents } = events ?? {};
  const selected = ctx.isSelected(value);
  const c = aqoSelectItemClasses({ size: ctx.size, active: ctx.activeValue === value, selected: selected && !ctx.multiple, disabled });
  const cb = aqoCheckboxClasses({ size: "sm", state: selected ? "checked" : "unchecked", disabled });
  const show = (part: "leading" | "label" | "supporting" | "indicator") => aqoShows(showDefault, part);
  const parts: AqoSelectItemParts = {
    checkbox: ctx.multiple && show("indicator") ? (
      <span aria-hidden="true" className={aqoCx(cb.control, "mt-0")}>
        <span className={cb.box} />
        {selected && <AqoIcon name="aqo:check" className={cb.glyph} />}
      </span>
    ) : null,
    leading: !show("leading") ? null
      : avatar ? <AqoAvatar size="xs" {...avatar} />
      : icons?.leading ? <AqoIcon name={icons.leading} className={aqoCx(c.icon, styles?.icon)} />
      : dot ? <span className={c.dot} /> : null,
    label: show("label") ? <span className={styles?.label}>{texts?.label ?? value}</span> : null,
    supporting: texts?.supporting && show("supporting") ? <span className={aqoCx(c.supporting, styles?.supporting)}>{texts.supporting}</span> : null,
    tick: !ctx.multiple && selected && show("indicator") ? <AqoIcon name="aqo:check" className={c.tick} /> : null,
  };
  return (
    <div
      {...attrs}
      {...domEvents}
      id={ctx.itemId(value)}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      data-aqo-value={value}
      onMouseDown={(event) => { event.preventDefault(); onMouseDown?.(event); }}
      onMouseEnter={(event) => { if (!disabled) ctx.setActive(value); onMouseEnter?.(event); }}
      onClick={(event) => { onClick?.(event); if (!disabled) ctx.choose(value); }}
      className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}
    >
      {aqoRenderChildren(children, parts, <>{parts.checkbox}{parts.leading}<span className={c.text}>{parts.label}{parts.supporting}</span>{parts.tick}</>)}
    </div>
  );
}

/* ── Select ── */
export interface AqoSelectOption {
  value: string;
  disabled?: boolean;
  texts?: { label?: string; supporting?: string };
  icons?: { leading?: string };
  avatar?: AqoAvatarParams;
  dot?: boolean;
}
export interface AqoSelectParams {
  /** Default rows, rendered for you. */
  options?: AqoSelectOption[];
  /** Pick many. Uses `values` / `defaultValues` and shows checkboxes. */
  multiple?: boolean;
  /** Selected value (single). Pair it with `events.onValueChange`. */
  value?: string;
  defaultValue?: string;
  /** Selected values (multiple). Pair it with `events.onValuesChange`. */
  values?: string[];
  defaultValues?: string[];
  size?: AqoInputSize;
  /** `none` · `field` type inside the field (autocomplete; chips when `multiple`) · `panel` search box at the top of the menu. */
  search?: "none" | "field" | "panel";
  /** Reset / Select all footer. Default: on when `multiple`. */
  footerActions?: boolean;
  /** Green status dot before the value when nothing is selected. */
  dot?: boolean;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  /** Controlled open state. Pair it with `events.onOpenChange`. */
  open?: boolean;
  defaultOpen?: boolean;
  /**
   * `label` · `hint` · `error` · `help` · `placeholder` · `searchPlaceholder` · `shortcut` (e.g. "⌘K", `field` only)
   * `selected` (word after the count, default "selected") · `reset` · `selectAll` · `emptyTitle` · `emptyText` · `clearSearch`.
   */
  texts?: {
    label?: string; hint?: string; error?: string; help?: string; placeholder?: string; searchPlaceholder?: string; shortcut?: string;
    selected?: string; reset?: string; selectAll?: string; emptyTitle?: string; emptyText?: string; clearSearch?: string;
  };
  /** `leading`: icon name before the value (`field` search defaults to "search") · `help`: icon beside the label. */
  icons?: { leading?: string; help?: string };
  /** Custom text for the closed field, e.g. `(sel) => `${sel.length} selected``. */
  renderValue?: (selected: AqoSelectOption[]) => ReactNode;
  styles?: { label?: string; value?: string; hint?: string; error?: string };
  /** `root`: whole component · `field`: the bordered box · `panel`: the popup. */
  extra?: { root?: string; field?: string; panel?: string };
  events?: {
    onValueChange?: (value: string) => void;
    onValuesChange?: (values: string[]) => void;
    onOpenChange?: (open: boolean) => void;
    onSearchChange?: (query: string) => void;
  };
  /** Attributes on the wrapper `<div>` around the field and popup. */
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "hint" | "field" | "icon">;
  /** Your own `<AqoSelectItem />`s, or `({ items }) => …` to add to the default rows. */
  children?: AqoChildren<{ items: ReactNode }>;
}

/**
 * **AqoSelect**: select, autocomplete and multi-select.
 * - `options` · `[{ value, texts, icons, avatar, dot, disabled }]`
 * - `multiple` · pick many (checkboxes, Reset / Select all)
 * - `value` / `defaultValue` · single selection · `values` / `defaultValues` · multiple selection
 * - `search` · none, field, panel
 * - `size` / `required` / `invalid` / `disabled` / `dot` / `footerActions`
 * - `open` / `defaultOpen` · controlled / uncontrolled
 * - `texts` · `{ label, hint, error, help, placeholder, searchPlaceholder, shortcut, selected, reset, selectAll, emptyTitle, emptyText, clearSearch }`
 * - `icons` · `{ leading, help }`
 * - `renderValue` · custom text for the closed field
 * - `styles` · `{ label, value, hint, error }`
 * - `extra` · `{ root, field, panel }`
 * - `events` · `{ onValueChange, onValuesChange, onOpenChange, onSearchChange }`
 * - `attrs` / `showDefault` / `children` · children can be your own `AqoSelectItem`s
 */
export function AqoSelect({
  options = [], multiple = false, value, defaultValue, values, defaultValues = [], size = "md", search = "none", footerActions, dot = false,
  required, invalid, disabled, open, defaultOpen = false, texts, icons, renderValue, styles, extra, events, attrs, showDefault, children,
}: AqoSelectParams) {
  const uid = useId();
  const controlId = `${uid}-control`;
  const listId = `${uid}-list`;
  const itemId = (v: string) => `${uid}-o-${encodeURIComponent(v)}`;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const [innerValue, setInnerValue] = useState<string | undefined>(defaultValue);
  const [innerValues, setInnerValues] = useState<string[]>(defaultValues);
  const [query, setQuery] = useState("");
  const [typing, setTyping] = useState(false);
  const [activeValue, setActiveValue] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const fieldInput = useRef<HTMLInputElement>(null);
  const panelSearch = useRef<HTMLInputElement>(null);

  const isOpen = (open ?? innerOpen) && !disabled;
  const single = value ?? innerValue;
  const selectedValues: string[] = multiple ? (values ?? innerValues) : single !== undefined ? [single] : [];
  const selectedOptions = selectedValues.map((v) => options.find((o) => o.value === v)).filter((o): o is AqoSelectOption => !!o);
  const first = !multiple ? selectedOptions[0] : undefined;
  const fieldMode = search === "field";
  const chipsMode = fieldMode && multiple;
  const isInvalid = !!invalid || !!texts?.error;
  const i = aqoInputClasses({ size, invalid: isInvalid, disabled });
  const c = aqoSelectClasses({ size });
  const m = aqoMenuPartClasses;
  const showIcon = aqoShows(showDefault, "icon");
  const message = texts?.error ?? texts?.hint;

  const setOpen = (next: boolean) => {
    if (next && disabled) return;
    if (open === undefined) setInnerOpen(next);
    setActiveValue(next && !multiple ? (selectedValues[0] ?? null) : null);
    if (!next) { setQuery(""); setTyping(false); }
    events?.onOpenChange?.(next);
  };
  const latest = useRef(setOpen);
  useEffect(() => { latest.current = setOpen; });
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) latest.current(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen]);
  useEffect(() => {
    if (activeValue !== null) document.getElementById(itemId(activeValue))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeValue]);

  const setMany = (next: string[]) => {
    if (values === undefined) setInnerValues(next);
    events?.onValuesChange?.(next);
  };
  const choose = (v: string) => {
    if (multiple) {
      setMany(selectedValues.includes(v) ? selectedValues.filter((x) => x !== v) : [...selectedValues, v]);
      if (fieldMode) { setQuery(""); setTyping(false); fieldInput.current?.focus(); }
    } else {
      if (value === undefined) setInnerValue(v);
      events?.onValueChange?.(v);
      setOpen(false);
    }
  };
  const changeQuery = (next: string) => {
    if (!isOpen) setOpen(true);
    setQuery(next);
    setTyping(true);
    setActiveValue(null);
    events?.onSearchChange?.(next);
  };
  const clearSearch = () => {
    setQuery("");
    setTyping(false);
    events?.onSearchChange?.("");
    (fieldMode ? fieldInput : panelSearch).current?.focus();
  };

  const move = (direction: 1 | -1 | "first" | "last") => {
    const nodes = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])') ?? []);
    const ids = nodes.map((node) => node.dataset.aqoValue ?? "");
    if (!ids.length) return;
    const at = activeValue === null ? -1 : ids.indexOf(activeValue);
    let next: number;
    if (direction === "first") next = 0;
    else if (direction === "last") next = ids.length - 1;
    else if (at < 0) next = direction === 1 ? 0 : ids.length - 1;
    else next = (at + direction + ids.length) % ids.length;
    setActiveValue(ids[next]);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    const isInput = event.currentTarget.tagName === "INPUT";
    switch (event.key) {
      case "ArrowDown": event.preventDefault(); if (isOpen) move(1); else setOpen(true); break;
      case "ArrowUp": event.preventDefault(); if (isOpen) move(-1); else setOpen(true); break;
      case "Home": if (isOpen && !isInput) { event.preventDefault(); move("first"); } break;
      case "End": if (isOpen && !isInput) { event.preventDefault(); move("last"); } break;
      case "Enter":
      case " ":
        if (isOpen && activeValue !== null && (event.key === "Enter" || !isInput)) { event.preventDefault(); choose(activeValue); }
        break;
      case "Escape": if (isOpen) { event.preventDefault(); event.stopPropagation(); setOpen(false); } break;
      case "Tab": if (isOpen) setOpen(false); break;
      case "Backspace": if (chipsMode && !query && selectedValues.length) setMany(selectedValues.slice(0, -1)); break;
    }
  };

  const term = query.trim().toLowerCase();
  const visible = term ? options.filter((o) => `${o.texts?.label ?? ""} ${o.texts?.supporting ?? ""}`.toLowerCase().includes(term)) : options;
  const items = visible.map((option) => <AqoSelectItem key={option.value} {...option} />);

  const leadingOption = first?.avatar ? <AqoAvatar size="xs" {...first.avatar} />
    : first?.icons?.leading ? <AqoIcon name={first.icons.leading} className={i.icon} />
    : first?.dot ? <span className={c.dot} /> : null;
  const leadingName = icons?.leading ?? (fieldMode ? "search" : undefined);
  const leading = leadingOption ?? (dot ? <span className={c.dot} /> : leadingName && showIcon ? <AqoIcon name={leadingName} className={i.icon} /> : null);

  const valueNode: ReactNode = selectedOptions.length
    ? renderValue ? renderValue(selectedOptions)
      : multiple ? `${selectedOptions.length} ${texts?.selected ?? "selected"}`
      : <>{first?.texts?.label ?? first?.value}{first?.texts?.supporting && <span className={c.valueSupporting}>{first.texts.supporting}</span>}</>
    : null;
  const placeholder = texts?.placeholder ?? (fieldMode ? "Search" : multiple ? "Select cities" : "Select a city");
  const selectedText = first ? [first.texts?.label ?? first.value, first.texts?.supporting].filter(Boolean).join(" ") : "";

  const controlProps = {
    id: controlId,
    role: "combobox" as const,
    "aria-haspopup": "listbox" as const,
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? listId : undefined,
    "aria-activedescendant": isOpen && search !== "panel" && activeValue !== null ? itemId(activeValue) : undefined,
    "aria-invalid": isInvalid || undefined,
    "aria-required": required || undefined,
    "aria-describedby": message ? `${controlId}-message` : undefined,
    disabled,
    onKeyDown,
  };
  const onFieldClick = () => {
    if (disabled) return;
    if (fieldMode) { fieldInput.current?.focus(); if (!isOpen) setOpen(true); }
    else setOpen(!isOpen);
  };
  const empty = (
    <div role="presentation" className={c.empty}>
      <span className={c.emptyIcon}><AqoIcon name="search" className="size-5" /></span>
      <p className={c.emptyTitle}>{texts?.emptyTitle ?? "No results found"}</p>
      <p className={c.emptyText}>{texts?.emptyText ?? "Please try a different search term."}</p>
      <button type="button" onClick={clearSearch} className={c.emptyLink}>{texts?.clearSearch ?? "Clear search"}</button>
    </div>
  );
  const ctx: AqoSelectContextValue = { size, multiple, activeValue, setActive: setActiveValue, isSelected: (v) => selectedValues.includes(v), choose, itemId };

  return (
    <AqoSelectContext.Provider value={ctx}>
      <AqoField htmlFor={controlId} size={size} required={required} invalid={isInvalid} disabled={disabled} texts={texts} icons={icons} styles={styles} extra={{ root: extra?.root }} showDefault={showDefault}>
        <div {...attrs} ref={rootRef} className={c.anchor}>
          <div onClick={onFieldClick} className={aqoCx(aqoShows(showDefault, "field") && i.field, chipsMode && "flex-wrap py-1.5", isOpen && c.open, extra?.field)}>
            {leading && <span className="inline-flex shrink-0 items-center self-center">{leading}</span>}
            {chipsMode && selectedOptions.map((o) => (
              <AqoBadge
                key={o.value}
                size="md"
                variant="rounded"
                color="gray"
                closable={!disabled}
                images={{ leading: o.avatar?.images?.main }}
                texts={{ label: o.texts?.label ?? o.value, close: `Remove ${o.texts?.label ?? o.value}` }}
                events={{ onClose: (event) => { event.stopPropagation(); setMany(selectedValues.filter((x) => x !== o.value)); } }}
              />
            ))}
            {fieldMode ? (
              <input
                ref={fieldInput}
                {...controlProps}
                type="text"
                aria-autocomplete="list"
                autoComplete="off"
                value={chipsMode || typing ? query : selectedText}
                placeholder={chipsMode && selectedOptions.length ? undefined : placeholder}
                onChange={(event) => changeQuery(event.target.value)}
                onFocus={(event) => { if (!multiple) event.target.select(); if (!isOpen) setOpen(true); }}
                className={aqoCx(chipsMode ? i.tagsInput : i.input, styles?.value)}
              />
            ) : (
              <button type="button" {...controlProps} className={aqoCx(c.value, valueNode === null && c.placeholder, styles?.value)}>
                {valueNode ?? placeholder}
              </button>
            )}
            {fieldMode && texts?.shortcut && showIcon && <kbd className={c.shortcut}>{texts.shortcut}</kbd>}
            {!fieldMode && showIcon && <AqoIcon name="chevron-down" className={c.chevron} />}
          </div>
          {isOpen && (
            <div
              className={aqoCx(c.panel, extra?.panel)}
              onKeyDown={(event) => {
                if (event.key === "Escape") { setOpen(false); document.getElementById(controlId)?.focus(); }
              }}
            >
              {search === "panel" && (
                <div role="presentation" className={m.search}>
                  <div className={m.searchField}>
                    <AqoIcon name="search" className={m.searchIcon} />
                    <input
                      ref={panelSearch}
                      type="search"
                      autoFocus
                      role="combobox"
                      aria-expanded
                      aria-controls={listId}
                      aria-activedescendant={activeValue !== null ? itemId(activeValue) : undefined}
                      aria-label={texts?.searchPlaceholder ?? "Search"}
                      autoComplete="off"
                      value={query}
                      placeholder={texts?.searchPlaceholder ?? "Search"}
                      onChange={(event) => changeQuery(event.target.value)}
                      onKeyDown={onKeyDown}
                      className={m.searchInput}
                    />
                  </div>
                </div>
              )}
              <div ref={listRef} id={listId} role="listbox" aria-multiselectable={multiple || undefined} aria-label={texts?.label} className={c.list}>
                {aqoRenderChildren(children, { items }, items.length === 0 && term ? empty : items)}
              </div>
              {multiple && (footerActions ?? true) && (
                <div className={c.footer}>
                  <AqoButton size="sm" variant="secondary" disabled={selectedValues.length === 0} texts={{ label: texts?.reset ?? "Reset" }} events={{ onClick: () => setMany([]) }} />
                  <AqoButton size="sm" variant="secondary" texts={{ label: texts?.selectAll ?? "Select all" }} events={{ onClick: () => setMany(options.filter((o) => !o.disabled).map((o) => o.value)) }} />
                </div>
              )}
            </div>
          )}
        </div>
      </AqoField>
    </AqoSelectContext.Provider>
  );
}