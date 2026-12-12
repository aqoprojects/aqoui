"use client";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, ReactNode, Ref } from "react";
import { aqoCx, aqoImage, aqoShows, type AqoImage, type AqoShowDefault } from "../core/foundation";
import { aqoButtonClasses, aqoSocialProviders, aqoStoreClasses, aqoStores, type AqoButtonSize, type AqoButtonVariant, type AqoSocialProvider, type AqoStore } from "../core/styles";
import { AqoIcon, aqoRenderChildren, type AqoAttrs, type AqoChildren, type AqoEvents } from "./foundation";

export interface AqoButtonParts { leadingIcon: ReactNode; label: ReactNode; trailingIcon: ReactNode }
export interface AqoButtonParams {
  /** `primary` · `secondary` · `secondary-color` · `tertiary` · `tertiary-color` · `link` · `link-color`. */
  variant?: AqoButtonVariant;
  /** `sm` 36px · `md` 40 · `lg` 44 · `xl` 48 · `2xl` 60. */
  size?: AqoButtonSize;
  /** Red version of the chosen variant. */
  destructive?: boolean;
  /** Square icon-only button. `texts.label` becomes its aria-label. */
  iconOnly?: boolean;
  /** Shows a spinner and ignores clicks. */
  loading?: boolean;
  /** Stretch to 100% width (combine with breakpoint classes in `extra.root` for responsive layouts). */
  fullWidth?: boolean;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  /** `label`: the button text (defaults to "Button"). */
  texts?: { label?: string };
  /** `leading` / `trailing`: icon names, e.g. `"plus"`, `"mdi:home"`. */
  icons?: { leading?: string; trailing?: string };
  /** `label`: text classes · `icon`: classes for both icons and the spinner. */
  styles?: { label?: string; icon?: string };
  /** `root`: classes for the outermost `<button>`. */
  extra?: { root?: string };
  /** DOM handlers: `onClick`, `onBlur`, `onFocus`… */
  events?: AqoEvents<HTMLButtonElement>;
  /** Plain attributes: `id`, `aria-*`, `data-*`… */
  attrs?: AqoAttrs<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>;
  /** `false` strips the default look; `{ icon: false }` hides one part. */
  showDefault?: AqoShowDefault<"root" | "label" | "icon">;
  /** Your own markup, or `(parts) => …` to extend the default. */
  children?: AqoChildren<AqoButtonParts>;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * **AqoButton**: the base button.
 * - `variant` · primary, secondary, secondary-color, tertiary, tertiary-color, link, link-color
 * - `size` · sm, md, lg, xl, 2xl
 * - `destructive` · red version of the variant
 * - `iconOnly` / `loading` / `fullWidth` / `disabled` / `type`
 * - `texts` · `{ label }`
 * - `icons` · `{ leading, trailing }` icon names
 * - `styles` · `{ label, icon }`
 * - `extra` · `{ root }`
 * - `events` · DOM handlers (`onClick`…)
 * - `attrs` · `id`, `aria-*`, `data-*`
 * - `showDefault` · `false` strips the default look; `{ icon: false }` hides a part
 * - `children` · your own markup, or `({ leadingIcon, label, trailingIcon }) => …`
 */
export function AqoButton({ variant = "primary", size = "md", destructive = false, iconOnly = false, loading = false, fullWidth = false, disabled, type = "button", texts, icons, styles, extra, events, attrs, showDefault, children, ref }: AqoButtonParams) {
  const c = aqoButtonClasses({ variant, size, destructive, iconOnly, fullWidth, loading });
  const label = texts?.label ?? "Button";
  const parts: AqoButtonParts = {
    leadingIcon: loading ? <AqoIcon name="aqo:spinner" className={aqoCx(c.icon, "animate-spin", styles?.icon)} />
      : icons?.leading && aqoShows(showDefault, "icon") ? <AqoIcon name={icons.leading} className={aqoCx(c.icon, styles?.icon)} /> : null,
    label: !iconOnly && aqoShows(showDefault, "label") ? <span className={aqoCx(c.label, styles?.label)}>{label}</span> : null,
    trailingIcon: icons?.trailing && aqoShows(showDefault, "icon") ? <AqoIcon name={icons.trailing} className={aqoCx(c.icon, styles?.icon)} /> : null,
  };
  return (
    <button
      {...attrs}
      {...events}
      ref={ref}
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-label={iconOnly ? label : attrs?.["aria-label"]}
      onClick={loading ? undefined : events?.onClick}
      className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}
    >
      {aqoRenderChildren(children, parts, <>{parts.leadingIcon}{parts.label}{parts.trailingIcon}</>)}
    </button>
  );
}

export type AqoButtonCloseParams = Omit<AqoButtonParams, "iconOnly">;
/**
 * **AqoButtonClose**: icon-only "x" button. Takes every `AqoButton` param (default `variant="tertiary"`).
 * `texts.label` is its aria-label (default "Close").
 */
export function AqoButtonClose({ variant = "tertiary", texts, icons, ...rest }: AqoButtonCloseParams) {
  return <AqoButton {...rest} variant={variant} iconOnly texts={{ label: "Close", ...texts }} icons={{ leading: "aqo:x", ...icons }} />;
}

export interface AqoButtonSocialParams extends Omit<AqoButtonParams, "variant" | "destructive" | "icons" | "children"> {
  /** `google` · `facebook` · `apple` · `x` · `github` · `figma` · `dribbble`. */
  provider?: AqoSocialProvider;
  /** `gray` outlined with the colored logo · `brand` filled with the provider's color. */
  theme?: "gray" | "brand";
}
/**
 * **AqoButtonSocial**: "Sign in with …" button. Takes `AqoButton` params plus:
 * - `provider` · google, facebook, apple, x, github, figma, dribbble
 * - `theme` · gray or brand
 * - `iconOnly` · logo only (label becomes the aria-label)
 */
export function AqoButtonSocial({ provider = "google", theme = "gray", texts, extra, ...rest }: AqoButtonSocialParams) {
  const p = aqoSocialProviders[provider];
  return (
    <AqoButton
      {...rest}
      variant={theme === "brand" ? "primary" : "secondary"}
      icons={{ leading: theme === "brand" ? p.mono : p.color }}
      texts={{ label: texts?.label ?? `Sign in with ${p.label}` }}
      extra={{ ...extra, root: aqoCx(theme === "brand" && p.brand, extra?.root) }}
    />
  );
}

export interface AqoButtonSocialGroupParams {
  providers?: AqoSocialProvider[];
  theme?: "gray" | "brand";
  size?: AqoButtonSize;
  /** Logos only, laid out in a wrapping row. */
  iconOnly?: boolean;
  extra?: { root?: string };
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root">;
  children?: AqoChildren<{ buttons: ReactNode }>;
}
/**
 * **AqoButtonSocialGroup**: a set of social buttons. Stacks on phones, sits in a row from `sm` up.
 * - `providers` · which social buttons to render
 * - `theme` / `size` / `iconOnly` · passed to every button
 * - `extra` · `{ root }`
 * - `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoButtonSocialGroup({ providers = ["google", "facebook", "apple"], theme = "gray", size = "md", iconOnly = false, extra, attrs, showDefault, children }: AqoButtonSocialGroupParams) {
  const buttons = providers.map((provider) => (
    <AqoButtonSocial key={provider} provider={provider} theme={theme} size={size} iconOnly={iconOnly} fullWidth={!iconOnly} extra={{ root: iconOnly ? undefined : "sm:flex-1" }} />
  ));
  return (
    <div {...attrs} className={aqoCx(aqoShows(showDefault, "root") && (iconOnly ? "flex flex-wrap gap-3" : "flex flex-col gap-3 sm:flex-row"), extra?.root)}>
      {aqoRenderChildren(children, { buttons }, buttons)}
    </div>
  );
}

export interface AqoStoreBadgeParams {
  /** `google-play` · `app-store` · `mac-app-store` · `galaxy-store` · `app-gallery`. */
  store?: AqoStore;
  theme?: "black" | "white";
  /** Link to your app's page. */
  href?: string;
  /** `eyebrow`: small top line ("Get it on") · `name`: store name. */
  texts?: { eyebrow?: string; name?: string };
  /** `badge`: the store's official badge artwork. Render it instead of the generic look (store brand rules ask for the official art). */
  images?: { badge?: AqoImage };
  styles?: { icon?: string; eyebrow?: string; name?: string; image?: string };
  extra?: { root?: string };
  events?: AqoEvents<HTMLAnchorElement>;
  attrs?: AqoAttrs<AnchorHTMLAttributes<HTMLAnchorElement>, HTMLAnchorElement>;
  showDefault?: AqoShowDefault<"root" | "icon" | "eyebrow" | "name">;
  children?: AqoChildren<{ icon: ReactNode; text: ReactNode }>;
}
/**
 * **AqoStoreBadge**: "download on the store" link.
 * - `store` · google-play, app-store, mac-app-store, galaxy-store, app-gallery
 * - `theme` · black or white
 * - `href` · where it links
 * - `texts` · `{ eyebrow, name }`
 * - `images` · `{ badge }` official artwork
 * - `styles` · `{ icon, eyebrow, name, image }`
 * - `extra` · `{ root }`
 * - `events` / `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoStoreBadge({ store = "google-play", theme = "black", href, texts, images, styles, extra, events, attrs, showDefault, children }: AqoStoreBadgeParams) {
  const s = aqoStores[store];
  const c = aqoStoreClasses(theme);
  const art = aqoImage(images?.badge);
  const name = texts?.name ?? s.name;
  const eyebrow = texts?.eyebrow ?? s.eyebrow;
  const parts = {
    icon: aqoShows(showDefault, "icon") ? <AqoIcon name={s.icon} className={aqoCx(c.icon, styles?.icon)} /> : null,
    text: (
      <span className={c.text}>
        {aqoShows(showDefault, "eyebrow") && <span className={aqoCx(c.eyebrow, styles?.eyebrow)}>{eyebrow}</span>}
        {aqoShows(showDefault, "name") && <span className={aqoCx(c.name, styles?.name)}>{name}</span>}
      </span>
    ),
  };
  return (
    <a {...attrs} {...events} href={href} className={aqoCx(aqoShows(showDefault, "root") && (art ? c.art : c.root), extra?.root)}>
      {art ? <img src={art.src} alt={art.alt || `${eyebrow} ${name}`} className={aqoCx("h-full w-auto", styles?.image)} /> : aqoRenderChildren(children, parts, <>{parts.icon}{parts.text}</>)}
    </a>
  );
}