"use client";
import type { HTMLAttributes, MouseEventHandler, ReactNode } from "react";
import { aqoCx, aqoImage, aqoShows, type AqoImage, type AqoShowDefault } from "../core/foundation";
import { aqoBadgeClasses, aqoBadgeGroupClasses, type AqoBadgeColor, type AqoBadgeSize, type AqoBadgeVariant } from "../core/styles";
import { AqoIcon, aqoRenderChildren, type AqoAttrs, type AqoChildren, type AqoEvents } from "./foundation";

export type AqoBadgeEvents = AqoEvents<HTMLSpanElement> & {
  /** Fires when the "x" is clicked (needs `closable`). */
  onClose?: MouseEventHandler<HTMLButtonElement>;
};
export interface AqoBadgeParts { dot: ReactNode; image: ReactNode; leadingIcon: ReactNode; label: ReactNode; trailingIcon: ReactNode; close: ReactNode }
export interface AqoBadgeParams {
  /** `gray` · `brand` · `error` · `warning` · `success` · `blue` · `purple` · `pink` · `orange`. */
  color?: AqoBadgeColor;
  size?: AqoBadgeSize;
  /** `pill` fully rounded · `rounded` squared corners · `modern` white with a colored dot. */
  variant?: AqoBadgeVariant;
  /** Leading colored dot. */
  dot?: boolean;
  /** Show the "x" close button. */
  closable?: boolean;
  /** `label` is the badge text, `close` is the close button's aria-label. */
  texts?: { label?: string; close?: string };
  /** Icon names before/after the label, e.g. `{ leading: "map-pin" }`. */
  icons?: { leading?: string; trailing?: string };
  /** `leading`: small round image (avatar, flag) before the label. */
  images?: { leading?: AqoImage };
  styles?: { label?: string; icon?: string; dot?: string; image?: string; close?: string };
  extra?: { root?: string };
  events?: AqoBadgeEvents;
  attrs?: AqoAttrs<HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>;
  showDefault?: AqoShowDefault<"root" | "label" | "dot" | "icon" | "image" | "close">;
  children?: AqoChildren<AqoBadgeParts>;
}

/**
 * **AqoBadge**: small status label.
 * - `color` · gray, brand, error, warning, success, blue, purple, pink, orange
 * - `size` · sm, md, lg
 * - `variant` · pill, rounded, modern
 * - `dot` / `closable` · leading dot / close button
 * - `texts` · `{ label, close }`
 * - `icons` · `{ leading, trailing }` icon names
 * - `images` · `{ leading }` round image
 * - `styles` · `{ label, icon, dot, image, close }`
 * - `extra` · `{ root }`
 * - `events` · DOM handlers plus `onClose`
 * - `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoBadge({ color = "gray", size = "md", variant = "pill", dot = false, closable = false, texts, icons, images, styles, extra, events, attrs, showDefault, children }: AqoBadgeParams) {
  const c = aqoBadgeClasses({ color, size, variant });
  const { onClose, ...domEvents } = events ?? {};
  const image = aqoImage(images?.leading);
  const show = (part: "label" | "dot" | "icon" | "image" | "close") => aqoShows(showDefault, part);
  const parts: AqoBadgeParts = {
    dot: dot && show("dot") ? <span className={aqoCx(c.dot, styles?.dot)} /> : null,
    image: image && show("image") ? <img src={image.src} alt={image.alt} className={aqoCx(c.image, styles?.image)} /> : null,
    leadingIcon: icons?.leading && show("icon") ? <AqoIcon name={icons.leading} className={aqoCx(c.icon, styles?.icon)} /> : null,
    label: show("label") ? <span className={aqoCx(c.label, styles?.label)}>{texts?.label ?? "Lagos"}</span> : null,
    trailingIcon: icons?.trailing && show("icon") ? <AqoIcon name={icons.trailing} className={aqoCx(c.icon, styles?.icon)} /> : null,
    close: closable && show("close") ? (
      <button type="button" aria-label={texts?.close ?? "Remove"} onClick={onClose} className={aqoCx(c.close, styles?.close)}><AqoIcon name="aqo:x" className="size-3" /></button>
    ) : null,
  };
  return (
    <span {...attrs} {...domEvents} className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
      {aqoRenderChildren(children, parts, <>{parts.dot}{parts.image}{parts.leadingIcon}{parts.label}{parts.trailingIcon}{parts.close}</>)}
    </span>
  );
}

export interface AqoBadgeGroupParams {
  /** Color of the inner badge. */
  color?: AqoBadgeColor;
  size?: "md" | "lg";
  /** Put the badge before or after the message. */
  badgePosition?: "leading" | "trailing";
  /** `badge` is the badge text, `label` is the message. */
  texts?: { badge?: string; label?: string };
  /** `trailing`: arrow icon name (default `"aqo:arrow-right"`). */
  icons?: { trailing?: string };
  styles?: { label?: string; icon?: string };
  extra?: { root?: string };
  events?: AqoEvents<HTMLSpanElement>;
  attrs?: AqoAttrs<HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>;
  showDefault?: AqoShowDefault<"root" | "badge" | "label" | "icon">;
  children?: AqoChildren<{ badge: ReactNode; label: ReactNode; icon: ReactNode }>;
}

/**
 * **AqoBadgeGroup**: a badge paired with a short message and arrow, e.g. announcements.
 * - `color` · inner badge color
 * - `size` · md, lg
 * - `badgePosition` · leading or trailing
 * - `texts` · `{ badge, label }`
 * - `icons` · `{ trailing }`
 * - `styles` · `{ label, icon }`
 * - `extra` · `{ root }`
 * - `events` / `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoBadgeGroup({ color = "brand", size = "md", badgePosition = "leading", texts, icons, styles, extra, events, attrs, showDefault, children }: AqoBadgeGroupParams) {
  const c = aqoBadgeGroupClasses(size, badgePosition);
  const parts = {
    badge: aqoShows(showDefault, "badge") ? <AqoBadge color={color} size={size === "lg" ? "md" : "sm"} texts={{ label: texts?.badge ?? "New" }} /> : null,
    label: aqoShows(showDefault, "label") ? <span className={aqoCx(c.label, styles?.label)}>{texts?.label ?? "Delivery now live in Port Harcourt"}</span> : null,
    icon: aqoShows(showDefault, "icon") ? <AqoIcon name={icons?.trailing ?? "aqo:arrow-right"} className={aqoCx(c.icon, styles?.icon)} /> : null,
  };
  return (
    <span {...attrs} {...events} className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
      {aqoRenderChildren(children, parts, badgePosition === "leading" ? <>{parts.badge}{parts.label}{parts.icon}</> : <>{parts.label}{parts.icon}{parts.badge}</>)}
    </span>
  );
}