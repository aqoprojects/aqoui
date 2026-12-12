"use client";
import { useState, type HTMLAttributes, type MouseEventHandler, type ReactNode } from "react";
import { aqoCx, aqoImage, aqoInitials, aqoSample, aqoShows, type AqoImage, type AqoShowDefault } from "../core/foundation";
import { aqoAvatarClasses, aqoAvatarProfileClasses, aqoAvatarStatusColor, type AqoAvatarSize, type AqoAvatarStatus, type AqoProfileSize } from "../core/styles";
import { AqoIcon, aqoRenderChildren, type AqoAttrs, type AqoChildren, type AqoEvents } from "./foundation";

export interface AqoAvatarParams {
  /** `xs` 24px · `sm` 32 · `md` 40 · `lg` 48 · `xl` 56 · `2xl` 64. */
  size?: AqoAvatarSize;
  /** `circle` for people, `square` for company logos. */
  shape?: "circle" | "square";
  /** Small dot at the bottom-right corner. */
  status?: AqoAvatarStatus;
  /** Verified tick at the bottom-right corner (replaces the status dot). */
  verified?: boolean;
  /** `name` also feeds the initials and the image alt text. */
  texts?: { name?: string; initials?: string; verified?: string };
  /** `main`: photo URL or `{ src, alt }`. Falls back to initials if it fails to load. */
  images?: { main?: AqoImage };
  /** `placeholder`: icon name shown when there is no photo and no name. */
  icons?: { placeholder?: string };
  /** Classes for the content elements. */
  styles?: { image?: string; initials?: string; icon?: string; status?: string };
  /** `root`: outer wrapper · `inner`: the circle/square holding the content. */
  extra?: { root?: string; inner?: string };
  events?: AqoEvents<HTMLSpanElement>;
  attrs?: AqoAttrs<HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>;
  /** `false` strips the default look, `{ image: false }` hides one part. */
  showDefault?: AqoShowDefault<"root" | "image" | "initials" | "icon" | "status">;
  /** Replaces the inner content, or `({ content }) => …` to extend it. */
  children?: AqoChildren<{ content: ReactNode }>;
}

/**
 * **AqoAvatar**: photo, initials or placeholder icon, with optional status dot or verified tick.
 * - `size` · xs, sm, md, lg, xl, 2xl
 * - `shape` · circle or square
 * - `status` / `verified` · online/offline dot, or verified tick
 * - `texts` · `{ name, initials, verified }`; initials are derived from `name`
 * - `images` · `{ main }`, falls back to initials if the photo fails
 * - `icons` · `{ placeholder }`
 * - `styles` · classes for `{ image, initials, icon, status }`
 * - `extra` · classes for `{ root, inner }`
 * - `events` / `attrs` · DOM handlers / `id`, `aria-*`, `data-*`
 * - `showDefault` · `false` strips default look; `{ image: false }` hides a part
 * - `children` · your own markup, or `({ content }) => …`
 */
export function AqoAvatar({ size = "md", shape = "circle", status, verified = false, texts, images, icons, styles, extra, events, attrs, showDefault, children }: AqoAvatarParams) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const c = aqoAvatarClasses(size, shape);
  const image = aqoImage(images?.main);
  const initials = texts?.initials ?? aqoInitials(texts?.name);
  const canShowImage = !!image && image.src !== failedSrc && aqoShows(showDefault, "image");
  const canShowInitials = !canShowImage && !!initials && aqoShows(showDefault, "initials");
  const canShowIcon = !canShowImage && !canShowInitials && aqoShows(showDefault, "icon");
  const parts = {
    content:
      canShowImage && image ? <img src={image.src} alt={image.alt || texts?.name || ""} onError={() => setFailedSrc(image.src)} className={aqoCx(c.image, styles?.image)} />
      : canShowInitials ? <span className={aqoCx(c.initials, styles?.initials)}>{initials}</span>
      : canShowIcon ? <AqoIcon name={icons?.placeholder ?? "aqo:user"} className={aqoCx(c.icon, styles?.icon)} />
      : null,
  };
  const root = aqoShows(showDefault, "root");
  return (
    <span {...attrs} {...events} className={aqoCx(root && c.root, extra?.root)}>
      <span className={aqoCx(root && c.inner, extra?.inner)}>{aqoRenderChildren(children, parts, parts.content)}</span>
      {verified ? (
        <span aria-label={texts?.verified ?? "Verified"} className={aqoCx(c.tick, styles?.status)}><AqoIcon name="aqo:check" className="size-2/3 stroke-3" /></span>
      ) : status && aqoShows(showDefault, "status") ? (
        <span aria-label={status} className={aqoCx(c.dot, aqoAvatarStatusColor[status], styles?.status)} />
      ) : null}
    </span>
  );
}

export interface AqoAvatarGroupParams {
  /** Avatars to stack, each takes the same params as `AqoAvatar`. */
  avatars?: AqoAvatarParams[];
  /** How many avatars to show before the `+N` bubble. */
  max?: number;
  size?: AqoAvatarSize;
  /** Show the dashed "+" add button after the stack. */
  addButton?: boolean;
  /** `overflow` overrides the `+N` text, `add` is the add button's aria-label. */
  texts?: { overflow?: string; add?: string };
  styles?: { overflow?: string; add?: string };
  extra?: { root?: string };
  events?: { onAddClick?: MouseEventHandler<HTMLButtonElement> };
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root">;
  children?: AqoChildren<{ avatars: ReactNode; overflow: ReactNode; add: ReactNode }>;
}

/**
 * **AqoAvatarGroup**: overlapping stack of avatars with `+N` overflow and optional add button.
 * - `avatars` · array of `AqoAvatar` params
 * - `max` · avatars shown before `+N`
 * - `size` · xs … 2xl
 * - `addButton` · show the dashed "+" button
 * - `texts` · `{ overflow, add }`
 * - `styles` · `{ overflow, add }`
 * - `extra` · `{ root }`
 * - `events` · `{ onAddClick }`
 * - `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoAvatarGroup({ avatars = [], max = 4, size = "md", addButton = false, texts, styles, extra, events, attrs, showDefault, children }: AqoAvatarGroupParams) {
  const c = aqoAvatarClasses(size);
  const shown = avatars.slice(0, max);
  const hidden = avatars.length - shown.length;
  const parts = {
    avatars: shown.map((avatar, index) => <AqoAvatar key={index} size={size} {...avatar} extra={{ ...avatar.extra, inner: aqoCx("ring-2 ring-white", avatar.extra?.inner) }} />),
    overflow: hidden > 0 ? <AqoAvatar size={size} texts={{ initials: texts?.overflow ?? `+${hidden}` }} styles={{ initials: styles?.overflow }} extra={{ inner: "bg-slate-100 text-slate-600 ring-2 ring-white" }} /> : null,
    add: addButton ? (
      <button type="button" aria-label={texts?.add ?? "Add"} onClick={events?.onAddClick} className={aqoCx(c.add, styles?.add)}><AqoIcon name="aqo:plus" className={c.addIcon} /></button>
    ) : null,
  };
  return (
    <div {...attrs} className={aqoCx(aqoShows(showDefault, "root") && "flex items-center gap-3", extra?.root)}>
      {aqoRenderChildren(children, parts, <><div className={aqoCx("flex", c.stack)}>{parts.avatars}{parts.overflow}</div>{parts.add}</>)}
    </div>
  );
}

export interface AqoAvatarProfileParams {
  size?: AqoProfileSize;
  /** Params for the avatar itself. */
  avatar?: AqoAvatarParams;
  /** `name` (also feeds initials) and `supporting` (email, city, role…). */
  texts?: { name?: string; supporting?: string };
  styles?: { name?: string; supporting?: string };
  /** `root`: outer row · `text`: the name/supporting column. */
  extra?: { root?: string; text?: string };
  events?: AqoEvents<HTMLDivElement>;
  attrs?: AqoAttrs<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
  showDefault?: AqoShowDefault<"root" | "avatar" | "name" | "supporting">;
  children?: AqoChildren<{ avatar: ReactNode; name: ReactNode; supporting: ReactNode }>;
}

/**
 * **AqoAvatarProfile**: avatar with a name and supporting text beside it.
 * - `size` · sm, md, lg, xl
 * - `avatar` · `AqoAvatar` params
 * - `texts` · `{ name, supporting }`
 * - `styles` · `{ name, supporting }`
 * - `extra` · `{ root, text }`
 * - `events` / `attrs` / `showDefault` / `children` · as on every Aqo component
 */
export function AqoAvatarProfile({ size = "md", avatar, texts, styles, extra, events, attrs, showDefault, children }: AqoAvatarProfileParams) {
  const c = aqoAvatarProfileClasses(size);
  const name = texts?.name ?? aqoSample.people[0].name;
  const parts = {
    avatar: aqoShows(showDefault, "avatar") ? <AqoAvatar size={c.avatarSize} {...avatar} texts={{ name, ...avatar?.texts }} /> : null,
    name: aqoShows(showDefault, "name") ? <span className={aqoCx(c.name, styles?.name)}>{name}</span> : null,
    supporting: aqoShows(showDefault, "supporting") ? <span className={aqoCx(c.supporting, styles?.supporting)}>{texts?.supporting ?? aqoSample.people[0].email}</span> : null,
  };
  return (
    <div {...attrs} {...events} className={aqoCx(aqoShows(showDefault, "root") && c.root, extra?.root)}>
      {aqoRenderChildren(children, parts, <>{parts.avatar}<span className={aqoCx(c.text, extra?.text)}>{parts.name}{parts.supporting}</span></>)}
    </div>
  );
}