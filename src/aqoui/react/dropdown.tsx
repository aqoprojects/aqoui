"use client";
import {
  createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState,
  type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactNode, type Ref,
} from "react";
import { aqoCx, aqoSample, aqoShows, type AqoShowDefault } from "../core/foundation";
import {
  aqoDropdownClasses, aqoMenuFloatingClasses, aqoMenuIndicatorClasses, aqoMenuItemClasses, aqoMenuPartClasses,
  type AqoButtonVariant, type AqoDropdownPlacement, type AqoMenuSize,
} from "../core/styles";
import { AqoAvatar, type AqoAvatarParams } from "./avatar";
import { AqoButton } from "./button";
import { AqoIcon, aqoMergeRefs, aqoRenderChildren, type AqoAttrs, type AqoChildren, type AqoEvents } from "./foundation";

/* ── internals: menu context + panel (keyboard navigation lives here) ── */
interface AqoMenuContextValue { menuId: string; size: AqoMenuSize; closeAll: () => void }
const AqoMenuContext = createContext<AqoMenuContextValue>({ menuId: "", size: "md", closeAll: () => {} });

interface AqoMenuPanelProps {
  className: string;
  style?: CSSProperties;
  size: AqoMenuSize;
  closeAll: () => void;
  /** Present on submenus: ArrowLeft calls it. */
  onCloseSelf?: () => void;
  focusOnMount?: boolean;
  panelRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}
function AqoMenuPanel({ className, style, size, closeAll, onCloseSelf, focusOnMount = true, panelRef, children }: AqoMenuPanelProps) {
  const menuId = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panel = ref.current;
    if (focusOnMount && panel && !panel.contains(document.activeElement)) panel.focus({ preventScroll: true });
  }, [focusOnMount]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(ref.current?.querySelectorAll<HTMLElement>(`[data-aqo-menu="${menuId}"]:not([aria-disabled="true"])`) ?? []);
    const current = items.indexOf(document.activeElement as HTMLElement);
    const typing = (event.target as HTMLElement).tagName === "INPUT";
    const go = (index: number) => {
      event.preventDefault();
      event.stopPropagation();
      items[(index + items.length) % items.length]?.focus();
    };
    if (event.key === "ArrowDown") go(current + 1);
    else if (event.key === "ArrowUp") go(current < 0 ? items.length - 1 : current - 1);
    else if (event.key === "Home" && !typing) go(0);
    else if (event.key === "End" && !typing) go(items.length - 1);
    else if (event.key === "ArrowLeft" && onCloseSelf && !typing) {
      event.preventDefault();
      event.stopPropagation();
      onCloseSelf();
    } else if (event.key === "Tab") closeAll();
  };

  return (
    <AqoMenuContext.Provider value={{ menuId, size, closeAll }}>
      <div
        ref={aqoMergeRefs(ref, panelRef)}
        role="menu"
        aria-orientation="vertical"
        tabIndex={-1}
        style={style}
        onKeyDown={onKeyDown}
        onContextMenu={(event) => { event.preventDefault(); event.stopPropagation(); }}
        className={className}
      >
        {children}
      </div>
    </AqoMenuContext.Provider>
  );
}

/* ── Entries (data-driven menus) ── */
export type AqoDropdownIndicator = "none" | "tick" | "dot" | "checkbox" | "radio" | "switch";
export type AqoDropdownEntry =
  | ({ type?: "item" } & AqoDropdownItemParams)
  | ({ type: "header" } & AqoDropdownHeaderParams)
  | ({ type: "heading" } & AqoDropdownHeadingParams)
  | ({ type: "divider" } & AqoDropdownDividerParams)
  | ({ type: "footer" } & AqoDropdownFooterParams);

/** Renders an `items` array. Used internally; also handy for your own layouts. */
export function AqoDropdownEntries({ entries }: { entries: AqoDropdownEntry[] }) {
  return (
    <>
      {entries.map((entry, index) => {
        switch (entry.type) {
          case "header": { const { type: _type, ...rest } = entry; return <AqoDropdownHeader key={index} {...rest} />; }
          case "heading": { const { type: _type, ...rest } = entry; return <AqoDropdownHeading key={index} {...rest} />; }
          case "divider": { const { type: _type, ...rest } = entry; return <AqoDropdownDivider key={index} {...rest} />; }
          case "footer": { const { type: _type, ...rest } = entry; return <AqoDropdownFooter key={index} {...rest} />; }
          default: { const { type: _type, ...rest } = entry; return <AqoDropdownItem key={index} {...rest} />; }
        }
      })}
    </>
  );
}

/* ── Item ── */
export interface AqoDropdownItemParts {
  indicatorStart: ReactNode; leading: ReactNode; label: ReactNode; supporting: ReactNode;
  shortcut: ReactNode; trailingIcon: ReactNode; indicatorEnd: ReactNode;
}
export interface AqoDropdownItemParams {
  /** `none` plain action · `tick` ✓ · `dot` green dot · `checkbox` · `radio` · `switch`. */
  indicator?: AqoDropdownIndicator;
  /** Where the indicator sits. Default: tick/dot/checkbox at the start, radio/switch at the end. */
  indicatorPosition?: "start" | "end";
  /** Controlled selection. Pair it with `events.onSelectedChange`. */
  selected?: boolean;
  defaultSelected?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  /** Close the menu after this item is chosen. Default true, except for `checkbox` and `switch`. */
  closeOnSelect?: boolean;
  /** `label` · `supporting` (second line, e.g. email) · `shortcut` (e.g. "⌘K"). */
  texts?: { label?: string; supporting?: string; shortcut?: string };
  /** `leading` icon name · `trailing` icon name (a chevron is added automatically for submenus). */
  icons?: { leading?: string; trailing?: string };
  /** Shows an avatar before the text; takes the same params as `AqoAvatar`. */
  avatar?: AqoAvatarParams;
  /** Submenu as data (opens to the side on hover, click or ArrowRight). */
  items?: AqoDropdownEntry[];
  /** Submenu as your own markup (`<AqoDropdownItem />`s). */
  submenu?: ReactNode;
  styles?: { label?: string; supporting?: string; shortcut?: string; icon?: string; indicator?: string };
  /** `root`: the clickable row · `wrapper`: the outer element around the row (and its submenu). */
  extra?: { root?: string; wrapper?: string };
  /** DOM handlers plus `onPick()` (item chosen) and `onSelectedChange(selected)`. */
  events?: AqoEvents<HTMLButtonElement> & { onPick?: () => void; onSelectedChange?: (selected: boolean) => void };
  attrs?: AqoAttrs<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "supporting" | "shortcut" | "icon" | "avatar" | "indicator">;
  children?: AqoChildren<AqoDropdownItemParts>;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * **AqoDropdownItem**: one row in a menu.
 * - `indicator` · none, tick, dot, checkbox, radio, switch
 * - `indicatorPosition` · start or end
 * - `selected` / `defaultSelected` · selection state
 * - `destructive` / `disabled` / `closeOnSelect`
 * - `texts` · `{ label, supporting, shortcut }`
 * - `icons` · `{ leading, trailing }`
 * - `avatar` · `AqoAvatar` params
 * - `items` / `submenu` · submenu as data or as your own markup
 * - `styles` · `{ label, supporting, shortcut, icon, indicator }`
 * - `extra` · `{ root, wrapper }`
 * - `events` · DOM handlers plus `onPick` and `onSelectedChange`
 * - `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoDropdownItem({
  indicator = "none", indicatorPosition, selected, defaultSelected = false, destructive = false, disabled = false, closeOnSelect,
  texts, icons, avatar, items, submenu, styles, extra, events, attrs, showDefault, children, ref,
}: AqoDropdownItemParams) {
  const { menuId, size, closeAll } = useContext(AqoMenuContext);
  const c = aqoMenuItemClasses({ size, destructive });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [inner, setInner] = useState(defaultSelected);
  const [sub, setSub] = useState<{ style: CSSProperties; keyboard: boolean } | null>(null);
  const { onPick, onSelectedChange, ...domEvents } = events ?? {};
  const isSelected = selected ?? inner;
  const hasSubmenu = !!items?.length || !!submenu;
  const show = (part: "label" | "supporting" | "shortcut" | "icon" | "avatar" | "indicator") => aqoShows(showDefault, part);

  const openSub = (keyboard: boolean) => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const flip = rect.right + 240 > window.innerWidth && rect.left > 240;
    const top = Math.max(8, rect.top - 6);
    setSub({ keyboard, style: { top, maxHeight: window.innerHeight - top - 8, ...(flip ? { right: window.innerWidth - rect.left - 4 } : { left: rect.right - 4 }) } });
  };
  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    domEvents.onClick?.(event);
    if (disabled) return;
    if (hasSubmenu) { openSub(false); return; }
    if (indicator !== "none") {
      const next = indicator === "radio" || indicator === "dot" ? true : !isSelected;
      if (selected === undefined) setInner(next);
      onSelectedChange?.(next);
    }
    onPick?.();
    if (closeOnSelect ?? (indicator !== "checkbox" && indicator !== "switch")) closeAll();
  };
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    domEvents.onKeyDown?.(event);
    if (hasSubmenu && !disabled && event.key === "ArrowRight") { event.preventDefault(); event.stopPropagation(); openSub(true); }
  };

  const kind = indicator === "none" ? "tick" : indicator;
  const ind = aqoMenuIndicatorClasses(size, isSelected, kind);
  const position = indicatorPosition ?? (indicator === "radio" || indicator === "switch" ? "end" : "start");
  const indicatorNode = indicator !== "none" && show("indicator") ? (
    <span aria-hidden="true" className={aqoCx(ind.slot, styles?.indicator)}>
      {indicator === "tick" ? (isSelected && <AqoIcon name="aqo:check" className={ind.tick} />)
        : indicator === "dot" ? (isSelected && <span className={ind.dot} />)
        : indicator === "checkbox" ? <span className={ind.checkbox}>{isSelected && <AqoIcon name="aqo:check" className="size-3 stroke-3" />}</span>
        : indicator === "radio" ? <span className={ind.radio}>{isSelected && <span className={ind.radioDot} />}</span>
        : <span className={ind.switchTrack}><span className={ind.switchThumb} /></span>}
    </span>
  ) : null;

  const parts: AqoDropdownItemParts = {
    indicatorStart: position === "start" ? indicatorNode : null,
    leading: avatar && show("avatar") ? <AqoAvatar size={c.avatarSize} {...avatar} />
      : icons?.leading && show("icon") ? <AqoIcon name={icons.leading} className={aqoCx(c.icon, styles?.icon)} /> : null,
    label: show("label") ? <span className={aqoCx(c.label, styles?.label)}>{texts?.label ?? "Ikeja"}</span> : null,
    supporting: texts?.supporting && show("supporting") ? <span className={aqoCx(c.supporting, styles?.supporting)}>{texts.supporting}</span> : null,
    shortcut: texts?.shortcut && show("shortcut") ? <span className={aqoCx(c.shortcut, styles?.shortcut)}>{texts.shortcut}</span> : null,
    trailingIcon: (hasSubmenu || icons?.trailing) && show("icon")
      ? <AqoIcon name={icons?.trailing ?? "chevron-right"} className={aqoCx(c.icon, "text-slate-400", styles?.icon)} /> : null,
    indicatorEnd: position === "end" ? indicatorNode : null,
  };
  const role = indicator === "radio" || indicator === "dot" ? "menuitemradio" : indicator === "none" ? "menuitem" : "menuitemcheckbox";

  return (
    <div
      className={aqoCx(c.wrapper, extra?.wrapper)}
      onMouseEnter={hasSubmenu && !disabled ? () => openSub(false) : undefined}
      onMouseLeave={hasSubmenu ? () => setSub(null) : undefined}
    >
      <button
        {...attrs}
        {...domEvents}
        ref={aqoMergeRefs(buttonRef, ref)}
        type="button"
        role={role}
        tabIndex={-1}
        data-aqo-menu={menuId}
        aria-checked={indicator === "none" ? undefined : isSelected}
        aria-haspopup={hasSubmenu ? "menu" : undefined}
        aria-expanded={hasSubmenu ? !!sub : undefined}
        aria-disabled={disabled || undefined}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}
      >
        {aqoRenderChildren(children, parts, (
          <>
            {parts.indicatorStart}{parts.leading}
            <span className={c.text}>{parts.label}{parts.supporting}</span>
            {parts.shortcut}{parts.trailingIcon}{parts.indicatorEnd}
          </>
        ))}
      </button>
      {sub && (
        <AqoMenuPanel
          size={size}
          closeAll={closeAll}
          focusOnMount={sub.keyboard}
          onCloseSelf={() => { setSub(null); buttonRef.current?.focus(); }}
          className={aqoMenuFloatingClasses}
          style={sub.style}
        >
          {submenu ?? <AqoDropdownEntries entries={items ?? []} />}
        </AqoMenuPanel>
      )}
    </div>
  );
}

/* ── Header / heading / divider / footer ── */
export interface AqoDropdownHeaderParams {
  /** Shows an avatar; omit it for a text-only header like "PRO account". */
  avatar?: AqoAvatarParams;
  texts?: { label?: string; supporting?: string };
  styles?: { label?: string; supporting?: string };
  extra?: { root?: string };
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root" | "avatar" | "label" | "supporting">;
  children?: AqoChildren<{ avatar: ReactNode; label: ReactNode; supporting: ReactNode }>;
}
/**
 * **AqoDropdownHeader**: account-style header at the top of a menu.
 * - `avatar` · `AqoAvatar` params
 * - `texts` · `{ label, supporting }`
 * - `styles` · `{ label, supporting }`
 * - `extra` · `{ root }`
 * - `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoDropdownHeader({ avatar, texts, styles, extra, attrs, showDefault, children }: AqoDropdownHeaderParams) {
  const m = aqoMenuPartClasses;
  const parts = {
    avatar: avatar && aqoShows(showDefault, "avatar") ? <AqoAvatar size="md" {...avatar} /> : null,
    label: texts?.label && aqoShows(showDefault, "label") ? <span className={aqoCx(m.headerLabel, styles?.label)}>{texts.label}</span> : null,
    supporting: texts?.supporting && aqoShows(showDefault, "supporting") ? <span className={aqoCx(m.headerSupporting, styles?.supporting)}>{texts.supporting}</span> : null,
  };
  return (
    <div role="presentation" {...attrs} className={aqoCx(aqoShows(showDefault, "root") && m.header, extra?.root)}>
      {aqoRenderChildren(children, parts, <>{parts.avatar}<span className={m.headerText}>{parts.label}{parts.supporting}</span></>)}
    </div>
  );
}

export interface AqoDropdownHeadingParams {
  texts?: { label?: string };
  styles?: { label?: string };
  extra?: { root?: string };
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root">;
  children?: AqoChildren<{ label: ReactNode }>;
}
/** **AqoDropdownHeading**: small coloured section title, e.g. "Switch account". `texts` · `{ label }`. */
export function AqoDropdownHeading({ texts, styles, extra, attrs, showDefault, children }: AqoDropdownHeadingParams) {
  const label = <span className={styles?.label}>{texts?.label ?? "Section"}</span>;
  return (
    <div role="presentation" {...attrs} className={aqoCx(aqoShows(showDefault, "root") && aqoMenuPartClasses.heading, extra?.root)}>
      {aqoRenderChildren(children, { label }, label)}
    </div>
  );
}

export interface AqoDropdownDividerParams {
  extra?: { root?: string };
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root">;
}
/** **AqoDropdownDivider**: thin line between groups of items. */
export function AqoDropdownDivider({ extra, attrs, showDefault }: AqoDropdownDividerParams) {
  return <div role="separator" {...attrs} className={aqoCx(aqoShows(showDefault, "root") && aqoMenuPartClasses.divider, extra?.root)} />;
}

export interface AqoDropdownFooterParams {
  variant?: AqoButtonVariant;
  texts?: { label?: string };
  icons?: { leading?: string };
  extra?: { root?: string };
  events?: AqoEvents<HTMLButtonElement>;
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root">;
  children?: AqoChildren<{ button: ReactNode }>;
}
/**
 * **AqoDropdownFooter**: bottom area with one full-width button (e.g. "Sign out", "Create team").
 * - `variant` · any `AqoButton` variant
 * - `texts` · `{ label }`
 * - `icons` · `{ leading }`
 * - `extra` · `{ root }`
 * - `events` · DOM handlers for the button (`onClick`…); the menu closes after the click
 * - `attrs` / `showDefault` / `children` · `children` replaces the button
 */
export function AqoDropdownFooter({ variant = "secondary", texts, icons, extra, events, attrs, showDefault, children }: AqoDropdownFooterParams) {
  const { closeAll } = useContext(AqoMenuContext);
  const button = (
    <AqoButton
      variant={variant}
      fullWidth
      texts={{ label: texts?.label ?? "Sign out" }}
      icons={{ leading: icons?.leading }}
      events={{ ...events, onClick: (event) => { events?.onClick?.(event); closeAll(); } }}
    />
  );
  return (
    <div role="presentation" {...attrs} className={aqoCx(aqoShows(showDefault, "root") && aqoMenuPartClasses.footer, extra?.root)}>
      {aqoRenderChildren(children, { button }, button)}
    </div>
  );
}

/* ── Dropdown ── */
export type AqoDropdownTrigger = "button" | "icon" | "avatar" | "account";
export interface AqoDropdownParams {
  /** `button` label + chevron · `icon` vertical dots · `avatar` round photo · `account` avatar + name (+ email). */
  trigger?: AqoDropdownTrigger;
  /** Your own trigger markup (replaces `trigger`). Clicking it toggles the menu. */
  triggerContent?: ReactNode;
  /** Where the menu opens relative to the trigger. */
  placement?: AqoDropdownPlacement;
  /** `md` compact rows · `lg` roomier rows. */
  size?: AqoMenuSize;
  /** Controlled open state. Pair it with `events.onOpenChange`. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Menu content as data. */
  items?: AqoDropdownEntry[];
  /** Adds a search box that filters `items` by label. */
  searchable?: boolean;
  /** Avatar for the `avatar` and `account` triggers (`AqoAvatar` params). */
  avatar?: AqoAvatarParams;
  /** `trigger` label · `name` / `supporting` for the account trigger · `searchPlaceholder` · `empty` (no results). */
  texts?: { trigger?: string; name?: string; supporting?: string; searchPlaceholder?: string; empty?: string };
  /** `trigger`: icon name for the trigger (chevron, dots…). */
  icons?: { trigger?: string };
  styles?: { triggerLabel?: string; triggerIcon?: string };
  /** `root`: wrapper · `menu`: the panel. */
  extra?: { root?: string; menu?: string };
  events?: { onOpenChange?: (open: boolean) => void };
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root" | "trigger" | "menu">;
  /** Your own menu content (`<AqoDropdownItem />`…), or `({ items }) => …` to add to the default items. */
  children?: AqoChildren<{ items: ReactNode }>;
}

/**
 * **AqoDropdown**: trigger + popup menu.
 * - `trigger` · button, icon, avatar, account
 * - `triggerContent` · your own trigger markup
 * - `placement` · bottom-start, bottom-end, top-start, top-end
 * - `size` · md, lg
 * - `open` / `defaultOpen` · controlled / uncontrolled
 * - `items` · menu content as data (items, header, heading, divider, footer)
 * - `searchable` · search box that filters items
 * - `avatar` · avatar for the avatar/account triggers
 * - `texts` · `{ trigger, name, supporting, searchPlaceholder, empty }`
 * - `icons` · `{ trigger }`
 * - `styles` · `{ triggerLabel, triggerIcon }`
 * - `extra` · `{ root, menu }`
 * - `events` · `{ onOpenChange }`
 * - `attrs` / `showDefault` / `children` · `children` replaces the menu items
 */
export function AqoDropdown({
  trigger = "button", triggerContent, placement = "bottom-start", size = "md", open, defaultOpen = false, items = [], searchable = false,
  avatar, texts, icons, styles, extra, events, attrs, showDefault, children,
}: AqoDropdownParams) {
  const [inner, setInner] = useState(defaultOpen);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const isOpen = open ?? inner;
  const c = aqoDropdownClasses(placement);
  const m = aqoMenuPartClasses;
  const setOpen = (next: boolean) => {
    if (open === undefined) setInner(next);
    if (!next) setQuery("");
    events?.onOpenChange?.(next);
  };
  const latest = useRef(setOpen);
  useEffect(() => { latest.current = setOpen; });

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) latest.current(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      latest.current(false);
      const el = rootRef.current?.querySelector<HTMLElement>("[data-aqo-trigger]");
      (el?.matches("button,a,[tabindex]") ? el : el?.querySelector<HTMLElement>("button,a,[tabindex]"))?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const toggle = () => setOpen(!isOpen);
  const triggerProps = { "aria-haspopup": "menu", "aria-expanded": isOpen, "data-aqo-trigger": "" } as const;
  const name = texts?.name ?? aqoSample.people[0].name;
  let triggerNode: ReactNode = null;
  if (triggerContent) {
    triggerNode = <span data-aqo-trigger="" onClick={toggle} className="inline-flex">{triggerContent}</span>;
  } else if (aqoShows(showDefault, "trigger")) {
    if (trigger === "icon") {
      triggerNode = <AqoButton variant="secondary" iconOnly texts={{ label: texts?.trigger ?? "More options" }} icons={{ leading: icons?.trigger ?? "ellipsis-vertical" }} styles={{ icon: styles?.triggerIcon }} attrs={triggerProps} events={{ onClick: toggle }} />;
    } else if (trigger === "avatar") {
      triggerNode = (
        <button type="button" {...triggerProps} aria-label={texts?.trigger ?? name} onClick={toggle} className={c.triggerAvatar}>
          <AqoAvatar texts={{ name }} {...avatar} />
        </button>
      );
    } else if (trigger === "account") {
      triggerNode = (
        <button type="button" {...triggerProps} onClick={toggle} className={c.triggerAccount}>
          <AqoAvatar size="sm" texts={{ name }} {...avatar} />
          <span className={c.accountText}>
            <span className={c.accountName}>{name}</span>
            {texts?.supporting && <span className={c.accountSupporting}>{texts.supporting}</span>}
          </span>
          <AqoIcon name={icons?.trigger ?? (texts?.supporting ? "chevrons-up-down" : "chevron-down")} className={aqoCx(c.chevron, styles?.triggerIcon)} />
        </button>
      );
    } else {
      triggerNode = <AqoButton variant="secondary" texts={{ label: texts?.trigger ?? "Actions" }} icons={{ trailing: icons?.trigger ?? "chevron-down" }} styles={{ label: styles?.triggerLabel, icon: styles?.triggerIcon }} attrs={triggerProps} events={{ onClick: toggle }} />;
    }
  }

  const term = query.trim().toLowerCase();
  const visible = term
    ? items.filter((entry): entry is AqoDropdownItemParams & { type?: "item" } => !entry.type || entry.type === "item")
        .filter((entry) => (entry.texts?.label ?? "").toLowerCase().includes(term))
    : items;
  const entries = <AqoDropdownEntries entries={visible} />;
  const placeholder = texts?.searchPlaceholder ?? "Search";

  return (
    <div {...attrs} ref={rootRef} className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
      {triggerNode}
      {isOpen && (
        <AqoMenuPanel size={size} closeAll={() => setOpen(false)} className={aqoCx(aqoShows(showDefault, "menu") && c.menu, extra?.menu)}>
          {searchable && (
            <div role="presentation" className={m.search}>
              <div className={m.searchField}>
                <AqoIcon name="search" className={m.searchIcon} />
                <input type="search" autoFocus value={query} aria-label={placeholder} placeholder={placeholder} onChange={(event) => setQuery(event.target.value)} className={m.searchInput} />
              </div>
            </div>
          )}
          {aqoRenderChildren(children, { items: entries }, entries)}
          {searchable && term && visible.length === 0 && <div role="presentation" className={m.empty}>{texts?.empty ?? "No results"}</div>}
        </AqoMenuPanel>
      )}
    </div>
  );
}

/* ── Context menu ── */
export interface AqoContextMenuParams {
  /** Menu content as data. */
  items?: AqoDropdownEntry[];
  /** Your own menu content (`<AqoDropdownItem />`…); replaces `items`. */
  menu?: ReactNode;
  size?: AqoMenuSize;
  /** `root`: the right-click area · `menu`: the panel. */
  extra?: { root?: string; menu?: string };
  events?: { onOpenChange?: (open: boolean) => void };
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root" | "menu">;
  /** The area that opens the menu when right-clicked. */
  children?: ReactNode;
}
/**
 * **AqoContextMenu**: right-click menu at the pointer (kept inside the screen).
 * - `items` / `menu` · menu content as data or as your own markup
 * - `size` · md, lg
 * - `extra` · `{ root, menu }`
 * - `events` · `{ onOpenChange }`
 * - `attrs` / `showDefault`
 * - `children` · the area that reacts to right-click
 */
export function AqoContextMenu({ items = [], menu, size = "md", extra, events, attrs, showDefault, children }: AqoContextMenuParams) {
  const panel = useRef<HTMLDivElement>(null);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const [placed, setPlaced] = useState<{ x: number; y: number } | null>(null);
  const close = () => { setPoint(null); setPlaced(null); events?.onOpenChange?.(false); };
  const latest = useRef(close);
  useEffect(() => { latest.current = close; });

  useLayoutEffect(() => {
    if (!point || !panel.current) return;
    const rect = panel.current.getBoundingClientRect();
    setPlaced({
      x: Math.max(8, Math.min(point.x, window.innerWidth - rect.width - 8)),
      y: Math.max(8, Math.min(point.y, window.innerHeight - rect.height - 8)),
    });
  }, [point]);

  useEffect(() => {
    if (!point) return;
    const onPointerDown = (event: PointerEvent) => { if (!panel.current?.contains(event.target as Node)) latest.current(); };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") latest.current(); };
    const onScroll = (event: Event) => { if (!panel.current?.contains(event.target as Node)) latest.current(); };
    const onResize = () => latest.current();
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [point]);

  const at = placed ?? point;
  return (
    <div
      {...attrs}
      onContextMenu={(event) => {
        event.preventDefault();
        setPlaced(null);
        setPoint({ x: event.clientX, y: event.clientY });
        events?.onOpenChange?.(true);
      }}
      className={aqoCx(aqoShows(showDefault, "root") && "relative", extra?.root)}
    >
      {children}
      {point && at && (
        <AqoMenuPanel panelRef={panel} size={size} closeAll={close} className={aqoCx(aqoShows(showDefault, "menu") && aqoMenuFloatingClasses, extra?.menu)} style={{ left: at.x, top: at.y }}>
          {menu ?? <AqoDropdownEntries entries={items} />}
        </AqoMenuPanel>
      )}
    </div>
  );
}