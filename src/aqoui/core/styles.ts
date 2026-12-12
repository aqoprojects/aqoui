import { aqoCx } from "./foundation";

/* ── Avatar ── */
export type AqoAvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
export type AqoAvatarStatus = "online" | "offline";
const avatarSize: Record<AqoAvatarSize, { box: string; text: string; icon: string; dot: string; tick: string; stack: string }> = {
  xs: { box: "size-6", text: "text-[10px]", icon: "size-3", dot: "size-1.5", tick: "size-2.5", stack: "-space-x-1" },
  sm: { box: "size-8", text: "text-xs", icon: "size-4", dot: "size-2", tick: "size-3", stack: "-space-x-1.5" },
  md: { box: "size-10", text: "text-sm", icon: "size-5", dot: "size-2.5", tick: "size-3.5", stack: "-space-x-2" },
  lg: { box: "size-12", text: "text-base", icon: "size-6", dot: "size-3", tick: "size-4", stack: "-space-x-2.5" },
  xl: { box: "size-14", text: "text-lg", icon: "size-7", dot: "size-3.5", tick: "size-4.5", stack: "-space-x-3" },
  "2xl": { box: "size-16", text: "text-xl", icon: "size-8", dot: "size-4", tick: "size-5", stack: "-space-x-3.5" },
};
export const aqoAvatarStatusColor: Record<AqoAvatarStatus, string> = { online: "bg-green-500", offline: "bg-slate-300" };
export const aqoAvatarClasses = (size: AqoAvatarSize = "md", shape: "circle" | "square" = "circle") => {
  const s = avatarSize[size];
  return {
    root: "relative inline-flex shrink-0 align-middle",
    inner: aqoCx("inline-flex items-center justify-center overflow-hidden bg-aqo-100 font-semibold text-aqo-700 outline -outline-offset-1 outline-black/10", s.box, s.text, shape === "circle" ? "rounded-full" : "rounded-lg"),
    image: "size-full object-cover",
    initials: "leading-none select-none",
    icon: aqoCx("text-aqo-600", s.icon),
    dot: aqoCx("absolute right-0 bottom-0 rounded-full ring-2 ring-white", s.dot),
    tick: aqoCx("absolute right-0 bottom-0 flex items-center justify-center rounded-full bg-aqo-600 text-white ring-2 ring-white", s.tick),
    stack: s.stack,
    add: aqoCx("inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-slate-300 bg-white text-slate-400 transition hover:border-aqo-400 hover:text-aqo-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-aqo-100", s.box),
    addIcon: s.icon,
  };
};
export type AqoProfileSize = "sm" | "md" | "lg" | "xl";
const profileSize: Record<AqoProfileSize, { avatar: AqoAvatarSize; gap: string; name: string; sub: string }> = {
  sm: { avatar: "sm", gap: "gap-2", name: "text-sm", sub: "text-sm" },
  md: { avatar: "md", gap: "gap-3", name: "text-sm", sub: "text-sm" },
  lg: { avatar: "lg", gap: "gap-3", name: "text-base", sub: "text-base" },
  xl: { avatar: "xl", gap: "gap-4", name: "text-lg", sub: "text-base" },
};
export const aqoAvatarProfileClasses = (size: AqoProfileSize = "md") => {
  const p = profileSize[size];
  return {
    root: aqoCx("flex min-w-0 items-center", p.gap),
    text: "flex min-w-0 flex-col",
    name: aqoCx("truncate font-semibold text-slate-900", p.name),
    supporting: aqoCx("truncate text-slate-600", p.sub),
    avatarSize: p.avatar,
  };
};

/* ── Badge ── */
export type AqoBadgeColor = "gray" | "brand" | "error" | "warning" | "success" | "blue" | "purple" | "pink" | "orange";
export type AqoBadgeSize = "sm" | "md" | "lg";
export type AqoBadgeVariant = "pill" | "rounded" | "modern";
const badgeColor: Record<AqoBadgeColor, { soft: string; dot: string }> = {
  gray: { soft: "border-slate-200 bg-slate-50 text-slate-700", dot: "bg-slate-500" },
  brand: { soft: "border-aqo-200 bg-aqo-50 text-aqo-700", dot: "bg-aqo-500" },
  error: { soft: "border-red-200 bg-red-50 text-red-700", dot: "bg-red-500" },
  warning: { soft: "border-amber-200 bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  success: { soft: "border-green-200 bg-green-50 text-green-700", dot: "bg-green-500" },
  blue: { soft: "border-blue-200 bg-blue-50 text-blue-700", dot: "bg-blue-500" },
  purple: { soft: "border-purple-200 bg-purple-50 text-purple-700", dot: "bg-purple-500" },
  pink: { soft: "border-pink-200 bg-pink-50 text-pink-700", dot: "bg-pink-500" },
  orange: { soft: "border-orange-200 bg-orange-50 text-orange-700", dot: "bg-orange-500" },
};
const badgeSize: Record<AqoBadgeSize, { box: string; icon: string }> = {
  sm: { box: "gap-1 px-2 py-0.5 text-xs", icon: "size-3" },
  md: { box: "gap-1.5 px-2.5 py-0.5 text-sm", icon: "size-3.5" },
  lg: { box: "gap-1.5 px-3 py-1 text-sm", icon: "size-4" },
};
export const aqoBadgeClasses = ({ color = "gray", size = "md", variant = "pill" }: { color?: AqoBadgeColor; size?: AqoBadgeSize; variant?: AqoBadgeVariant } = {}) => {
  const c = badgeColor[color];
  const s = badgeSize[size];
  return {
    root: aqoCx("inline-flex max-w-full items-center border font-medium whitespace-nowrap", s.box, variant === "pill" ? "rounded-full" : "rounded-md", variant === "modern" ? "border-slate-300 bg-white text-slate-700 shadow-xs" : c.soft),
    label: "truncate",
    icon: aqoCx("shrink-0", s.icon),
    image: aqoCx("shrink-0 rounded-full object-cover", s.icon),
    dot: aqoCx("size-1.5 shrink-0 rounded-full", c.dot),
    close: "-mr-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-sm opacity-70 transition hover:bg-black/5 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
  };
};
export const aqoBadgeGroupClasses = (size: "md" | "lg" = "md", badgePosition: "leading" | "trailing" = "leading") => ({
  root: aqoCx("inline-flex max-w-full items-center gap-2 rounded-full border border-slate-300 bg-white p-1 font-medium text-slate-700 shadow-xs", size === "md" ? "text-sm" : "text-base", badgePosition === "leading" ? "pr-3" : "pl-3"),
  label: "truncate",
  icon: "size-4 shrink-0 text-slate-500",
});

/* ── Button ── */
export type AqoButtonSize = "sm" | "md" | "lg" | "xl" | "2xl";
export type AqoButtonVariant = "primary" | "secondary" | "secondary-color" | "tertiary" | "tertiary-color" | "link" | "link-color";
const buttonBase = "inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center rounded-lg border font-semibold whitespace-nowrap transition select-none focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed";
const buttonSize: Record<AqoButtonSize, { box: string; square: string; icon: string }> = {
  sm: { box: "h-9 gap-1.5 px-3 text-sm", square: "size-9 p-0", icon: "size-5" },
  md: { box: "h-10 gap-1.5 px-3.5 text-sm", square: "size-10 p-0", icon: "size-5" },
  lg: { box: "h-11 gap-2 px-4 text-base", square: "size-11 p-0", icon: "size-5" },
  xl: { box: "h-12 gap-2 px-4.5 text-base", square: "size-12 p-0", icon: "size-5" },
  "2xl": { box: "h-15 gap-3 px-5.5 text-lg", square: "size-15 p-0", icon: "size-6" },
};
const tertiaryDanger = "border-transparent text-red-700 hover:bg-red-50 hover:text-red-800 focus-visible:ring-red-100 disabled:text-red-300";
const buttonVariant: Record<AqoButtonVariant, readonly [normal: string, destructive: string]> = {
  primary: [
    "border-aqo-600 bg-aqo-600 text-white shadow-xs hover:border-aqo-700 hover:bg-aqo-700 focus-visible:ring-aqo-100 disabled:border-aqo-200 disabled:bg-aqo-200 disabled:shadow-none",
    "border-red-600 bg-red-600 text-white shadow-xs hover:border-red-700 hover:bg-red-700 focus-visible:ring-red-100 disabled:border-red-200 disabled:bg-red-200 disabled:shadow-none",
  ],
  secondary: [
    "border-slate-300 bg-white text-slate-700 shadow-xs hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-slate-100 disabled:border-slate-200 disabled:text-slate-400 disabled:shadow-none",
    "border-red-300 bg-white text-red-700 shadow-xs hover:bg-red-50 hover:text-red-800 focus-visible:ring-red-100 disabled:border-red-200 disabled:text-red-300 disabled:shadow-none",
  ],
  "secondary-color": [
    "border-aqo-200 bg-aqo-50 text-aqo-700 hover:bg-aqo-100 hover:text-aqo-800 focus-visible:ring-aqo-100 disabled:border-aqo-100 disabled:text-aqo-300",
    "border-red-200 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800 focus-visible:ring-red-100 disabled:border-red-100 disabled:text-red-300",
  ],
  tertiary: ["border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-slate-100 disabled:text-slate-300", tertiaryDanger],
  "tertiary-color": ["border-transparent text-aqo-700 hover:bg-aqo-50 hover:text-aqo-800 focus-visible:ring-aqo-100 disabled:text-aqo-300", tertiaryDanger],
  link: [
    "h-auto rounded-sm border-0 p-0 text-slate-600 hover:text-slate-900 hover:underline focus-visible:ring-2 focus-visible:ring-slate-200 disabled:text-slate-300 disabled:no-underline",
    "h-auto rounded-sm border-0 p-0 text-red-700 hover:text-red-800 hover:underline focus-visible:ring-2 focus-visible:ring-red-100 disabled:text-red-300 disabled:no-underline",
  ],
  "link-color": [
    "h-auto rounded-sm border-0 p-0 text-aqo-700 hover:text-aqo-800 hover:underline focus-visible:ring-2 focus-visible:ring-aqo-100 disabled:text-aqo-300 disabled:no-underline",
    "h-auto rounded-sm border-0 p-0 text-red-700 hover:text-red-800 hover:underline focus-visible:ring-2 focus-visible:ring-red-100 disabled:text-red-300 disabled:no-underline",
  ],
};
export interface AqoButtonStyleOptions { size?: AqoButtonSize; variant?: AqoButtonVariant; destructive?: boolean; iconOnly?: boolean; fullWidth?: boolean; loading?: boolean }
export const aqoButtonClasses = ({ size = "md", variant = "primary", destructive = false, iconOnly = false, fullWidth = false, loading = false }: AqoButtonStyleOptions = {}) => ({
  root: aqoCx(buttonBase, buttonSize[size].box, iconOnly && buttonSize[size].square, buttonVariant[variant][destructive ? 1 : 0], fullWidth && "w-full", loading && "cursor-progress"),
  label: "truncate",
  icon: aqoCx("shrink-0", buttonSize[size].icon),
});

export type AqoSocialProvider = "google" | "facebook" | "apple" | "x" | "github" | "figma" | "dribbble";
const black = "border-black bg-black hover:border-slate-800 hover:bg-slate-800 focus-visible:ring-black/20";
export const aqoSocialProviders: Record<AqoSocialProvider, { label: string; mono: string; color: string; brand: string }> = {
  google: { label: "Google", mono: "simple-icons:google", color: "logos:google-icon", brand: "border-[#4285f4] bg-[#4285f4] hover:border-[#3367d6] hover:bg-[#3367d6] focus-visible:ring-[#4285f4]/25" },
  facebook: { label: "Facebook", mono: "simple-icons:facebook", color: "logos:facebook", brand: "border-[#1877f2] bg-[#1877f2] hover:border-[#166fe5] hover:bg-[#166fe5] focus-visible:ring-[#1877f2]/25" },
  apple: { label: "Apple", mono: "simple-icons:apple", color: "simple-icons:apple", brand: black },
  x: { label: "X", mono: "simple-icons:x", color: "simple-icons:x", brand: black },
  github: { label: "GitHub", mono: "simple-icons:github", color: "simple-icons:github", brand: "border-[#24292f] bg-[#24292f] hover:border-black hover:bg-black focus-visible:ring-black/20" },
  figma: { label: "Figma", mono: "simple-icons:figma", color: "logos:figma", brand: "border-[#1e1e1e] bg-[#1e1e1e] hover:border-black hover:bg-black focus-visible:ring-black/20" },
  dribbble: { label: "Dribbble", mono: "simple-icons:dribbble", color: "logos:dribbble-icon", brand: "border-[#ea4c89] bg-[#ea4c89] hover:border-[#d93f7b] hover:bg-[#d93f7b] focus-visible:ring-[#ea4c89]/25" },
};
export type AqoStore = "google-play" | "app-store" | "mac-app-store" | "galaxy-store" | "app-gallery";
export const aqoStores: Record<AqoStore, { eyebrow: string; name: string; icon: string }> = {
  "google-play": { eyebrow: "Get it on", name: "Google Play", icon: "simple-icons:googleplay" },
  "app-store": { eyebrow: "Download on the", name: "App Store", icon: "simple-icons:appstore" },
  "mac-app-store": { eyebrow: "Download on the", name: "Mac App Store", icon: "simple-icons:apple" },
  "galaxy-store": { eyebrow: "Available on", name: "Galaxy Store", icon: "simple-icons:samsung" },
  "app-gallery": { eyebrow: "Explore it on", name: "AppGallery", icon: "simple-icons:huawei" },
};
export const aqoStoreClasses = (theme: "black" | "white" = "black") => ({
  root: aqoCx("inline-flex h-12 max-w-full items-center gap-2.5 rounded-lg border px-3.5 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200", theme === "black" ? "border-slate-600 bg-black text-white hover:bg-slate-900" : "border-slate-300 bg-white text-black hover:bg-slate-50"),
  art: "inline-flex h-12 max-w-full rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200",
  icon: "size-7 shrink-0",
  text: "flex min-w-0 flex-col text-left",
  eyebrow: "text-[10px] leading-none font-medium tracking-wide uppercase opacity-80",
  name: "truncate text-lg leading-tight font-semibold",
});

/* ── Button group ── */
export type AqoButtonGroupSize = "sm" | "md" | "lg";
const groupItemSize: Record<AqoButtonGroupSize, { box: string; square: string }> = {
  sm: { box: "h-9 px-3 text-sm", square: "w-9 px-0" },
  md: { box: "h-10 px-4 text-sm", square: "w-10 px-0" },
  lg: { box: "h-11 px-4.5 text-base", square: "w-11 px-0" },
};
export const aqoButtonGroupClasses = ({ fullWidth = false }: { fullWidth?: boolean } = {}) => ({
  root: aqoCx("isolate inline-flex max-w-full overflow-x-auto rounded-lg shadow-xs [scrollbar-width:none]", fullWidth && "flex w-full"),
});
export const aqoButtonGroupItemClasses = ({ size = "md", selected = false, iconOnly = false, fullWidth = false }: { size?: AqoButtonGroupSize; selected?: boolean; iconOnly?: boolean; fullWidth?: boolean } = {}) => ({
  root: aqoCx(
    "relative -ml-px inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border border-slate-300 bg-white font-semibold whitespace-nowrap text-slate-700 transition first:ml-0 first:rounded-l-lg last:rounded-r-lg hover:bg-slate-50 hover:text-slate-900 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqo-300 focus-visible:ring-inset disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-white",
    groupItemSize[size].box, iconOnly && groupItemSize[size].square, selected && "bg-slate-100 text-slate-900 hover:bg-slate-100", fullWidth && "flex-1",
  ),
  label: "truncate",
  icon: "size-5 shrink-0",
});

/* ── Checkbox ── */
export type AqoCheckboxSize = "sm" | "md";
export type AqoCheckboxState = "unchecked" | "checked" | "indeterminate";
const checkboxSize: Record<AqoCheckboxSize, { size: string; radius: string; glyph: string; gap: string; text: string }> = {
  sm: { size: "size-4", radius: "rounded", glyph: "size-3", gap: "gap-2", text: "text-sm" },
  md: { size: "size-5", radius: "rounded-md", glyph: "size-3.5", gap: "gap-3", text: "text-base" },
};
export const aqoCheckboxClasses = ({ size = "sm", state = "unchecked", disabled = false }: { size?: AqoCheckboxSize; state?: AqoCheckboxState; disabled?: boolean } = {}) => {
  const s = checkboxSize[size];
  const on = state !== "unchecked";
  return {
    root: aqoCx("group/aqo-checkbox inline-flex max-w-full items-start", s.gap, disabled ? "cursor-not-allowed" : "cursor-pointer"),
    control: aqoCx("relative mt-0.5 shrink-0", s.size),
    input: "peer absolute inset-0 z-10 m-0 size-full cursor-[inherit] opacity-0",
    box: aqoCx(
      "absolute inset-0 border transition peer-focus-visible:ring-4 peer-focus-visible:ring-aqo-100", s.radius,
      on ? (disabled ? "border-aqo-200 bg-aqo-200" : "border-aqo-600 bg-aqo-600")
         : disabled ? "border-slate-200 bg-slate-100"
         : "border-slate-300 bg-white group-hover/aqo-checkbox:border-aqo-600 group-hover/aqo-checkbox:bg-aqo-50",
    ),
    glyph: aqoCx("pointer-events-none absolute inset-0 m-auto stroke-3 text-white", s.glyph),
    text: "flex min-w-0 flex-col",
    label: aqoCx("font-medium", s.text, disabled ? "text-slate-300" : "text-slate-700"),
    supporting: aqoCx(s.text, disabled ? "text-slate-300" : "text-slate-600"),
  };
};


/* ── Dropdown & context menu ── */
export type AqoMenuSize = "md" | "lg";
export type AqoDropdownPlacement = "bottom-start" | "bottom-end" | "top-start" | "top-end";
export type AqoMenuIndicatorKind = "tick" | "dot" | "checkbox" | "radio" | "switch";
const menuScale: Record<AqoMenuSize, { item: string; label: string; supporting: string; icon: string; box: string; avatar: AqoAvatarSize }> = {
  md: { item: "gap-2 px-2.5 py-2", label: "text-sm", supporting: "text-xs", icon: "size-4", box: "size-4", avatar: "xs" },
  lg: { item: "gap-2.5 px-3 py-2.5", label: "text-base", supporting: "text-sm", icon: "size-5", box: "size-5", avatar: "sm" },
};
const menuPlacement: Record<AqoDropdownPlacement, string> = {
  "bottom-start": "top-full left-0 mt-1.5",
  "bottom-end": "top-full right-0 mt-1.5",
  "top-start": "bottom-full left-0 mb-1.5",
  "top-end": "bottom-full right-0 mb-1.5",
};
const menuPanel = "flex w-max min-w-56 max-w-[calc(100vw-2rem)] flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg outline-none";
/** Panel used by submenus and the context menu (positioned with `fixed`, so it is never clipped by scroll areas). */
export const aqoMenuFloatingClasses = aqoCx("fixed z-50 max-h-[80vh]", menuPanel);
export const aqoDropdownClasses = (placement: AqoDropdownPlacement = "bottom-start") => ({
  root: "relative inline-block text-left",
  menu: aqoCx("absolute z-50 max-h-[min(28rem,80vh)]", menuPanel, menuPlacement[placement]),
  triggerAvatar: "inline-flex cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-aqo-100",
  triggerAccount: "inline-flex max-w-full cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white p-2 pr-3 text-left shadow-xs transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-aqo-100",
  accountText: "flex min-w-0 flex-col",
  accountName: "truncate text-sm font-semibold text-slate-900",
  accountSupporting: "truncate text-sm text-slate-600",
  chevron: "size-4 shrink-0 text-slate-400",
});
export const aqoMenuItemClasses = ({ size = "md", destructive = false }: { size?: AqoMenuSize; destructive?: boolean } = {}) => {
  const s = menuScale[size];
  return {
    wrapper: "relative mx-1.5 my-px",
    root: aqoCx(
      "flex w-full cursor-pointer items-center rounded-md text-left font-semibold text-slate-700 transition select-none hover:bg-slate-50 hover:text-slate-900 focus-visible:bg-slate-50 focus-visible:outline-none aria-disabled:cursor-not-allowed aria-disabled:text-slate-300 aria-disabled:hover:bg-transparent",
      s.item, s.label, destructive && "text-red-700 hover:bg-red-50 hover:text-red-800 focus-visible:bg-red-50",
    ),
    text: "flex min-w-0 flex-1 flex-col",
    label: "truncate",
    supporting: aqoCx("truncate font-normal text-slate-600", s.supporting),
    shortcut: "ml-3 shrink-0 text-xs font-medium text-slate-500",
    icon: aqoCx("shrink-0", s.icon, destructive ? "text-red-500" : "text-slate-500"),
    avatarSize: s.avatar,
  };
};
export const aqoMenuIndicatorClasses = (size: AqoMenuSize, selected: boolean, kind: AqoMenuIndicatorKind) => {
  const box = menuScale[size].box;
  return {
    slot: aqoCx("flex shrink-0 items-center justify-center", kind !== "switch" && box),
    tick: aqoCx("text-aqo-600", box),
    dot: "size-2 rounded-full bg-green-500",
    checkbox: aqoCx("flex items-center justify-center rounded border transition", box, selected ? "border-aqo-600 bg-aqo-600 text-white" : "border-slate-300 bg-white"),
    radio: aqoCx("flex items-center justify-center rounded-full border transition", box, selected ? "border-aqo-600 bg-aqo-600" : "border-slate-300 bg-white"),
    radioDot: "size-1.5 rounded-full bg-white",
    switchTrack: aqoCx("inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition", selected ? "bg-aqo-600" : "bg-slate-200"),
    switchThumb: aqoCx("size-4 rounded-full bg-white shadow-sm transition-transform", selected && "translate-x-4"),
  };
};
export const aqoMenuPartClasses = {
  header: "flex items-center gap-3 px-4 py-3",
  headerText: "flex min-w-0 flex-col",
  headerLabel: "truncate text-sm font-semibold text-slate-700",
  headerSupporting: "truncate text-sm text-slate-600",
  heading: "px-4 pt-2 pb-1 text-xs font-semibold text-aqo-700",
  divider: "my-1 h-px shrink-0 bg-slate-200",
  footer: "mt-1 flex flex-col gap-2 border-t border-slate-200 p-2",
  search: "sticky top-0 z-10 bg-white px-1.5 pt-1.5 pb-1",
  searchField: "relative",
  searchIcon: "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400",
  searchInput: "h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-sm text-slate-900 shadow-xs outline-none placeholder:text-slate-400 focus:border-aqo-300 focus:ring-4 focus:ring-aqo-100 [&::-webkit-search-cancel-button]:appearance-none",
  empty: "px-4 py-3 text-sm text-slate-500",
};

/* ── Input ── */
export type AqoInputSize = "sm" | "md";
const inputScale: Record<AqoInputSize, { box: string; text: string; icon: string; ml: string; mr: string; px: string }> = {
  sm: { box: "min-h-9 gap-2 px-3", text: "text-sm", icon: "size-4", ml: "-ml-3", mr: "-mr-3", px: "px-3" },
  md: { box: "min-h-10 gap-2 px-3.5", text: "text-base", icon: "size-5", ml: "-ml-3.5", mr: "-mr-3.5", px: "px-3.5" },
};
export const aqoInputClasses = ({ size = "md", invalid = false, disabled = false }: { size?: AqoInputSize; invalid?: boolean; disabled?: boolean } = {}) => {
  const s = inputScale[size];
  const tone = disabled
    ? "border-slate-200 bg-slate-50"
    : invalid
      ? "border-red-300 bg-white shadow-xs focus-within:border-red-400 focus-within:ring-4 focus-within:ring-red-100"
      : "border-slate-300 bg-white shadow-xs focus-within:border-aqo-300 focus-within:ring-4 focus-within:ring-aqo-100";
  const attached = "flex shrink-0 items-center self-stretch border-slate-300 transition focus-visible:outline-none";
  const step = aqoCx(attached, "cursor-pointer justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-700 focus-visible:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent", s.px);
  return {
    root: "flex w-full min-w-0 flex-col gap-1.5",
    label: "flex items-center gap-1 text-sm font-medium text-slate-700",
    required: "text-aqo-600",
    help: "size-4 shrink-0 cursor-help text-slate-400",
    hint: "text-sm text-slate-600",
    error: "text-sm text-red-600",
    field: aqoCx("relative flex w-full min-w-0 items-center overflow-hidden rounded-lg border transition", s.box, s.text, tone, disabled && "cursor-not-allowed"),
    input: "min-w-0 flex-1 bg-transparent py-2 text-slate-900 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:text-slate-400 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-calendar-picker-indicator]:hidden",
    icon: aqoCx("shrink-0 text-slate-400", s.icon),
    invalidIcon: aqoCx("shrink-0 text-red-500", s.icon),
    iconButton: "inline-flex shrink-0 cursor-pointer rounded text-slate-400 transition hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqo-300 disabled:cursor-not-allowed disabled:hover:text-slate-400",
    leadingText: "shrink-0 text-slate-500",
    image: "h-5 w-auto shrink-0",
    prefix: aqoCx(attached, "border-r text-slate-500", s.ml, s.px),
    segment: aqoCx(attached, "cursor-pointer gap-1.5 border-l font-semibold text-slate-700 hover:bg-slate-50 focus-visible:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent", s.mr, s.px),
    selectWrap: "relative flex shrink-0 items-center self-stretch",
    select: "h-full cursor-pointer appearance-none bg-transparent pr-5 text-slate-500 outline-none disabled:cursor-not-allowed",
    selectChevron: "pointer-events-none absolute right-0 size-4 text-slate-400",
    stepStart: aqoCx(step, "border-r", s.ml),
    stepEnd: aqoCx(step, "border-l", s.mr),
    stepStack: aqoCx("flex shrink-0 flex-col self-stretch border-l border-slate-300", s.mr),
    stepStackButton: "flex flex-1 cursor-pointer items-center justify-center px-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700 focus-visible:bg-slate-100 focus-visible:outline-none disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent",
    tagsInput: "min-w-16 flex-1 bg-transparent py-1 text-slate-900 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed",
    textarea: aqoCx(
      "min-h-24 w-full min-w-0 rounded-lg border px-3.5 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 disabled:cursor-not-allowed", s.text,
      disabled ? "border-slate-200 bg-slate-50 text-slate-400"
        : invalid ? "border-red-300 bg-white shadow-xs focus:border-red-400 focus:ring-4 focus:ring-red-100"
        : "border-slate-300 bg-white shadow-xs focus:border-aqo-300 focus:ring-4 focus:ring-aqo-100",
    ),
    fileName: "min-w-0 flex-1 truncate py-2",
  };
};



export type AqoCodeSize = "md" | "lg" | "xl";
const codeScale: Record<AqoCodeSize, string> = {
  md: "max-w-14 text-2xl sm:text-3xl",
  lg: "max-w-16 text-3xl sm:text-4xl",
  xl: "max-w-20 text-4xl sm:text-5xl",
};
export const aqoCodeClasses = ({ size = "md", invalid = false, disabled = false }: { size?: AqoCodeSize; invalid?: boolean; disabled?: boolean } = {}) => ({
  group: "flex w-full items-center gap-2 sm:gap-3",
  box: aqoCx(
    "aspect-square min-w-0 flex-1 rounded-lg border text-center font-medium shadow-xs outline-none transition placeholder:text-slate-300", codeScale[size],
    disabled ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-300 shadow-none"
      : invalid ? "border-red-300 bg-white text-red-600 focus:border-red-400 focus:ring-4 focus:ring-red-100"
      : "border-slate-300 bg-white text-aqo-600 focus:border-aqo-300 focus:ring-4 focus:ring-aqo-100",
  ),
  separator: "shrink-0 text-2xl text-slate-300 select-none",
});




/* ── Progress ── */
export type AqoProgressSize = "sm" | "md" | "lg";
export type AqoProgressLabel = "none" | "right" | "bottom" | "floating";
const progressTrack: Record<AqoProgressSize, string> = { sm: "h-1.5", md: "h-2", lg: "h-3" };
export const aqoProgressBarClasses = ({ size = "md", label = "none" }: { size?: AqoProgressSize; label?: AqoProgressLabel } = {}) => ({
  root: "flex w-full min-w-0 flex-col gap-1.5",
  heading: "text-sm font-medium text-slate-700",
  row: aqoCx("flex w-full min-w-0 items-center gap-3", label === "floating" && "pt-9"),
  wrap: "relative min-w-0 flex-1",
  track: aqoCx("w-full overflow-hidden rounded-full bg-slate-200", progressTrack[size]),
  fill: "h-full min-w-1.5 rounded-full bg-aqo-600 transition-[width] duration-500 ease-out",
  value: aqoCx("text-sm font-medium text-slate-700", label === "right" && "w-10 shrink-0 text-right", label === "bottom" && "self-end"),
  floating: "pointer-events-none absolute bottom-full mb-2 -translate-x-1/2 rounded-lg bg-white px-3 py-2 text-xs font-semibold whitespace-nowrap text-slate-700 shadow-lg ring-1 ring-slate-200 transition-[left] duration-500 ease-out",
});

export type AqoProgressCircleSize = "xxs" | "xs" | "sm" | "md" | "lg";
const circleScale: Record<AqoProgressCircleSize, { box: string; stroke: number; label: string; value: string }> = {
  xxs: { box: "w-14", stroke: 10, label: "text-xs", value: "text-sm" },
  xs: { box: "w-40", stroke: 8, label: "text-xs", value: "text-2xl" },
  sm: { box: "w-50", stroke: 8, label: "text-sm", value: "text-3xl" },
  md: { box: "w-60", stroke: 8, label: "text-sm", value: "text-4xl" },
  lg: { box: "w-80", stroke: 8, label: "text-base", value: "text-5xl" },
};
export const aqoProgressCircleClasses = ({ size = "md", shape = "circle" }: { size?: AqoProgressCircleSize; shape?: "circle" | "half" } = {}) => {
  const s = circleScale[size];
  const half = shape === "half";
  return {
    root: "inline-flex max-w-full flex-col items-center gap-1",
    dial: aqoCx("relative max-w-full", s.box, half ? "aspect-[100/54]" : "aspect-square"),
    svg: "absolute inset-0 size-full overflow-visible",
    track: "text-slate-200",
    fill: "text-aqo-600 transition-[stroke-dasharray] duration-500 ease-out",
    center: aqoCx("absolute flex flex-col items-center text-center", half ? "inset-x-0 bottom-0 justify-end" : "inset-0 justify-center"),
    label: aqoCx("text-slate-600", s.label),
    value: aqoCx("font-semibold text-slate-900", s.value),
    stroke: s.stroke,
  };
};





/* ── Radio ── */
export type AqoRadioSize = "sm" | "md";
export type AqoChoiceKind = "radio" | "checkbox";
const radioScale: Record<AqoRadioSize, { size: string; dot: string; gap: string; text: string }> = {
  sm: { size: "size-4", dot: "size-1.5", gap: "gap-2", text: "text-sm" },
  md: { size: "size-5", dot: "size-2", gap: "gap-3", text: "text-base" },
};
export const aqoRadioClasses = ({ size = "sm", checked = false, disabled = false }: { size?: AqoRadioSize; checked?: boolean; disabled?: boolean } = {}) => {
  const s = radioScale[size];
  return {
    root: aqoCx("group/aqo-radio inline-flex max-w-full items-start", s.gap, disabled ? "cursor-not-allowed" : "cursor-pointer"),
    control: aqoCx("relative mt-0.5 shrink-0", s.size),
    input: "peer absolute inset-0 z-10 m-0 size-full cursor-[inherit] opacity-0",
    box: aqoCx(
      "absolute inset-0 rounded-full border transition peer-focus-visible:ring-4 peer-focus-visible:ring-aqo-100",
      checked ? (disabled ? "border-aqo-200 bg-aqo-50" : "border-aqo-600 bg-aqo-50")
        : disabled ? "border-slate-200 bg-slate-100"
        : "border-slate-300 bg-white group-hover/aqo-radio:border-aqo-600 group-hover/aqo-radio:bg-aqo-50",
    ),
    dot: aqoCx("pointer-events-none absolute inset-0 m-auto rounded-full", s.dot, disabled ? "bg-aqo-200" : "bg-aqo-600"),
    text: "flex min-w-0 flex-col",
    label: aqoCx("font-medium", s.text, disabled ? "text-slate-300" : "text-slate-700"),
    supporting: aqoCx(s.text, disabled ? "text-slate-300" : "text-slate-600"),
  };
};
export const aqoRadioCardClasses = ({ size = "sm", selected = false, disabled = false, indicatorPosition = "start" }: { size?: AqoRadioSize; selected?: boolean; disabled?: boolean; indicatorPosition?: "start" | "end" } = {}) => {
  const s = radioScale[size];
  return {
    root: aqoCx(
      "relative w-full min-w-0 rounded-xl border p-4 text-left shadow-xs transition has-focus-visible:ring-4 has-focus-visible:ring-aqo-100",
      selected ? "border-aqo-600 bg-aqo-50/50 ring-1 ring-aqo-600" : "border-slate-200 bg-white",
      disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
      !disabled && !selected && "hover:border-slate-300 hover:bg-slate-50",
    ),
    input: "absolute inset-0 z-0 m-0 size-full cursor-[inherit] opacity-0",
    inner: "pointer-events-none relative flex min-w-0 gap-3",
    control: aqoCx("relative mt-0.5 shrink-0", s.size, indicatorPosition === "end" && "order-last"),
    leading: "flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-xs",
    leadingIcon: "size-5",
    leadingImage: "h-10 w-auto max-w-14 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1.5 shadow-xs",
    body: "flex min-w-0 flex-1 flex-col gap-0.5",
    titleRow: "flex flex-wrap items-center gap-x-2 gap-y-1",
    label: aqoCx("font-medium text-slate-900", s.text),
    price: aqoCx("text-slate-600", s.text),
    priceLarge: "mt-1 flex flex-wrap items-baseline gap-1.5",
    priceBig: "text-3xl font-semibold text-slate-900",
    priceUnit: "text-sm text-slate-600",
    supporting: aqoCx("text-slate-600", s.text),
    actions: "pointer-events-auto relative z-10 mt-1 flex flex-wrap gap-3",
    action: "cursor-pointer rounded-sm text-sm font-semibold text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqo-300",
    actionPrimary: "text-aqo-700 hover:text-aqo-800",
  };
};
const radioColumns = { 1: "grid-cols-1", 2: "grid-cols-1 sm:grid-cols-2", 3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3", 4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" } as const;
export const aqoRadioGroupClasses = ({ variant = "card", columns = 1 }: { variant?: "card" | "plain"; columns?: 1 | 2 | 3 | 4 } = {}) => ({
  root: variant === "card" ? aqoCx("grid w-full items-start gap-3", radioColumns[columns]) : "flex flex-col gap-3",
});




/* ── Select ── */
export const aqoSelectClasses = ({ size = "md" }: { size?: AqoInputSize } = {}) => ({
  anchor: "relative w-full min-w-0",
  open: "border-aqo-300 ring-4 ring-aqo-100",
  value: "min-w-0 flex-1 cursor-pointer truncate bg-transparent py-2 text-left text-slate-900 outline-none disabled:cursor-not-allowed disabled:text-slate-400",
  placeholder: "text-slate-400",
  valueSupporting: "ml-1.5 font-normal text-slate-500",
  shortcut: "hidden shrink-0 rounded-md border border-slate-200 px-1.5 py-0.5 text-xs font-medium text-slate-500 sm:inline",
  chevron: aqoCx("shrink-0 text-slate-400", size === "sm" ? "size-4" : "size-5"),
  dot: "size-2 shrink-0 rounded-full bg-green-500",
  panel: "absolute top-full right-0 left-0 z-50 mt-1.5 flex max-h-80 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg",
  list: "min-h-0 flex-1 overflow-y-auto py-1",
  footer: "flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 p-3",
  empty: "flex flex-col items-center px-6 py-8 text-center",
  emptyIcon: "mb-3 flex size-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 shadow-xs",
  emptyTitle: "text-sm font-semibold text-slate-900",
  emptyText: "text-sm text-slate-600",
  emptyLink: "mt-3 cursor-pointer rounded-sm text-sm font-semibold text-aqo-700 hover:text-aqo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqo-300",
});
export const aqoSelectItemClasses = ({ size = "md", active = false, selected = false, disabled = false }: { size?: AqoInputSize; active?: boolean; selected?: boolean; disabled?: boolean } = {}) => ({
  root: aqoCx(
    "mx-1.5 my-px flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-left font-medium text-slate-900 select-none",
    size === "sm" ? "text-sm" : "text-base", (active || selected) && "bg-slate-50", disabled && "cursor-not-allowed text-slate-300",
  ),
  text: "min-w-0 flex-1 truncate",
  supporting: aqoCx("ml-1.5 font-normal", disabled ? "text-slate-300" : "text-slate-500"),
  icon: "size-4 shrink-0 text-slate-500",
  dot: "size-2 shrink-0 rounded-full bg-green-500",
  tick: "ml-auto size-4 shrink-0 text-aqo-600",
});

