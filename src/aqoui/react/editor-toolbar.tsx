import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { KitIcon, cx, kitMergeRefs, useControllable } from "./kit";
import { AqoTooltip } from "./tooltip";

/* ------------------------------------------------------------------ */
/*  Tools                                                              */
/* ------------------------------------------------------------------ */

export type AqoEditorTool =
  | "font"
  | "size"
  | "bold"
  | "italic"
  | "underline"
  | "list"
  | "orderedList"
  | "alignLeft"
  | "alignCenter"
  | "alignRight"
  | "justify"
  | "link"
  | "image"
  | "video"
  | "attach"
  | "code"
  | "color"
  | "generate"
  | "more"
  | "divider";

/** Ready-made toolbars. Pass the name (`toolbar="full"`) or copy and edit the array. */
export const aqoEditorToolbars: Record<"simple" | "full" | "bubble", readonly AqoEditorTool[]> = {
  simple: ["bold", "italic", "underline", "divider", "color", "divider", "alignLeft", "alignCenter", "list"],
  full: [
    "font", "size", "divider",
    "bold", "italic", "underline", "divider",
    "color", "divider",
    "alignLeft", "list", "divider",
    "link", "image", "divider",
    "generate", "more",
  ],
  bubble: ["bold", "italic", "underline", "divider", "alignLeft", "alignCenter", "divider", "link"],
};

export const DEFAULT_MORE: readonly AqoEditorTool[] = ["alignCenter", "alignRight", "justify", "orderedList", "code", "attach"];
export const DEFAULT_FONTS = ["Inter", "Arial", "Georgia", "Courier New"] as const;
export const DEFAULT_SIZES = [12, 14, 16, 18, 20, 24, 32] as const;
export const DEFAULT_COLORS = [
  "#000000", "#475467", "#98A2B3", "#D92D20", "#F79009", "#FDB022", "#12B76A",
  "#0A7C80", "#06AED4", "#2E90FA", "#7F56D9", "#EE46BC", "#B54708", "#FFFFFF",
] as const;

const META: Partial<Record<AqoEditorTool, { icon: string; label: string; shortcut?: string }>> = {
  font: { icon: "lucide:type", label: "Font" },
  size: { icon: "lucide:a-large-small", label: "Font size" },
  bold: { icon: "lucide:bold", label: "Bold", shortcut: "mod+B" },
  italic: { icon: "lucide:italic", label: "Italic", shortcut: "mod+I" },
  underline: { icon: "lucide:underline", label: "Underline", shortcut: "mod+U" },
  list: { icon: "lucide:list", label: "Dot points" },
  orderedList: { icon: "lucide:list-ordered", label: "Numbered list" },
  alignLeft: { icon: "lucide:align-left", label: "Left align" },
  alignCenter: { icon: "lucide:align-center", label: "Center align" },
  alignRight: { icon: "lucide:align-right", label: "Right align" },
  justify: { icon: "lucide:align-justify", label: "Justify" },
  link: { icon: "lucide:link", label: "Link", shortcut: "mod+K" },
  image: { icon: "lucide:image", label: "Insert image" },
  video: { icon: "lucide:video", label: "Insert video" },
  attach: { icon: "lucide:paperclip", label: "Attach file" },
  code: { icon: "lucide:code", label: "Insert code" },
  color: { icon: "", label: "Text color" },
  generate: { icon: "lucide:sparkles", label: "Generate" },
  more: { icon: "lucide:ellipsis", label: "More" },
};

/** Tool -> browser command used to ask "is this on at the caret?". */
export const ACTIVE_CMD: Partial<Record<AqoEditorTool, string>> = {
  bold: "bold",
  italic: "italic",
  underline: "underline",
  list: "insertUnorderedList",
  orderedList: "insertOrderedList",
  alignLeft: "justifyLeft",
  alignCenter: "justifyCenter",
  alignRight: "justifyRight",
  justify: "justifyFull",
};

/** Tools that open their own popover; they cannot live inside "more". */
const PANEL_TOOLS = new Set<AqoEditorTool>(["color", "link", "image", "video", "more", "font", "size", "divider"]);

const isMac = () =>
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);
const showShortcut = (s?: string) => (s ? s.replace("mod+", isMac() ? "⌘" : "Ctrl+") : undefined);

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);

/** Keeps `javascript:` and other risky schemes out of links, images and videos. */
export function safeUrl(raw: string, allowData = false): string {
  const v = raw.trim();
  if (!v) return "";
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(v)) return v;
  if (allowData && /^(data:image\/|blob:)/i.test(v)) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return "";
  return `https://${v}`;
}

/** Removes leading, trailing and doubled dividers. */
export function tidy(list: readonly AqoEditorTool[]): AqoEditorTool[] {
  const out: AqoEditorTool[] = [];
  for (const t of list) {
    if (t === "divider" && (out.length === 0 || out[out.length - 1] === "divider")) continue;
    out.push(t);
  }
  while (out[out.length - 1] === "divider") out.pop();
  return out;
}

/* ------------------------------------------------------------------ */
/*  Toolbar button                                                     */
/* ------------------------------------------------------------------ */

export interface AqoEditorButtonProps {
  /** Icon name (any Iconify name; a bare name uses the lucide set). */
  icon?: string;
  /** Accessible name and tooltip title. */
  label: string;
  /** Shortcut shown in the tooltip, e.g. `"mod+B"` (becomes ⌘B on Mac, Ctrl+B elsewhere). */
  shortcut?: string;
  /** Pressed look for on/off tools like bold. Leave it out for plain buttons. */
  active?: boolean;
  /** Shows a spinner and blocks clicks. */
  busy?: boolean;
  disabled?: boolean;
  /** Marks a button whose popover is open. */
  expanded?: boolean;
  /** @default "light" */
  variant?: "light" | "dark";
  onClick?: () => void;
  /** Extra Tailwind classes for the button. */
  extra?: string;
  /** Replaces the icon (used by the colour button's dot). */
  children?: ReactNode;
}

/**
 * Square icon button with a tooltip. It never steals focus from the editor,
 * so the text selection stays put when you click it.
 */
export function AqoEditorButton({
  icon,
  label,
  shortcut,
  active,
  busy,
  disabled,
  expanded,
  variant = "light",
  onClick,
  extra,
  children,
}: AqoEditorButtonProps) {
  const dark = variant === "dark";
  return (
    <AqoTooltip placement="top" disabled={expanded || disabled} texts={{ title: label, shortcut: showShortcut(shortcut) }}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        aria-expanded={expanded}
        disabled={disabled || busy}
        onMouseDown={(e) => e.preventDefault()}
        onClick={onClick}
        className={cx(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-lg outline-none transition-colors focus-visible:ring-4 focus-visible:ring-aqo-100 disabled:opacity-40",
          dark ? "text-gray-300 hover:bg-white/10 hover:text-white" : "text-gray-500 hover:bg-gray-100 hover:text-gray-700",
          (active || expanded) &&
            (dark ? "bg-white/15 text-white" : "bg-aqo-50 text-aqo-700 hover:bg-aqo-100 hover:text-aqo-700"),
          extra,
        )}
      >
        {children ?? (busy ? <KitIcon name="aqo:spinner" className="size-5" /> : icon ? <KitIcon name={icon} className="size-5" /> : null)}
      </button>
    </AqoTooltip>
  );
}

/* ------------------------------------------------------------------ */
/*  Toolbar                                                            */
/* ------------------------------------------------------------------ */

export interface AqoEditorToolbarTexts {
  /** Replace any tool's name (tooltip and screen reader): `{ bold: "Make bold" }`. */
  tools?: Partial<Record<AqoEditorTool, string>>;
  linkPlaceholder?: string;
  imagePlaceholder?: string;
  videoPlaceholder?: string;
  /** Button in the link, image and video popovers. @default "Apply" */
  apply?: string;
  /** @default "Upload from device" */
  upload?: string;
  /** @default "Remove link" */
  removeLink?: string;
  /** Label before the hex field in the colour popover. @default "Custom" */
  custom?: string;
}

export interface AqoEditorToolbarProps {
  /** Which tools to show, in order. @default aqoEditorToolbars.full */
  tools?: readonly AqoEditorTool[];
  /** Tools hidden behind the "more" button. Popover tools (color, link, image, video) are skipped. */
  moreTools?: readonly AqoEditorTool[];
  /** Which toggle tools are on at the caret, e.g. `{ bold: true }`. */
  active?: Partial<Record<AqoEditorTool, boolean>>;
  /** Tools that are busy, e.g. `{ generate: true }`. */
  busy?: Partial<Record<AqoEditorTool, boolean>>;
  /** Current font shown in the font select. */
  font?: string;
  /** Current size in px shown in the size select. */
  size?: number;
  /** Current text colour shown in the colour dot. */
  color?: string;
  fonts?: readonly string[];
  sizes?: readonly number[];
  /** Swatches in the colour popover. */
  colors?: readonly string[];
  /** `dark` is the black pill used for the selection bubble. @default "light" */
  variant?: "light" | "dark";
  /** `attached` sits on top of an editor card, `floating` is a white pill, `bare` has a small shadowed pill. @default "attached" */
  layout?: "attached" | "floating" | "bare";
  disabled?: boolean;
  /** Shows "Upload from device" in the image popover. */
  canUpload?: boolean;
  /** Which popover is open (`"color" | "link" | "image" | "video" | "more"`), or `null`. Leave it out to let the toolbar manage it. */
  openPanel?: string | null;
  texts?: AqoEditorToolbarTexts;
  /** Replace any tool's icon: `{ bold: "mdi:format-bold" }`. */
  icons?: Partial<Record<AqoEditorTool, string>>;
  /** Extra Tailwind classes for outer and inner elements. */
  extra?: Partial<Record<"root" | "button" | "panel" | "select", string>>;
  events?: {
    /** Fires when a tool is used. `arg` is the chosen font, size, colour, URL or uploaded file. */
    onCommand?: (tool: AqoEditorTool, arg?: string | File) => void;
    onOpenPanelChange?: (panel: string | null) => void;
  };
  ref?: Ref<HTMLDivElement>;
}

/**
 * The toolbar on its own. It only reports what was pressed through
 * `events.onCommand`, so you can use it with any editor.
 *
 * @param tools / moreTools - which tools to show
 * @param active / busy - state of toggle tools
 * @param variant - `"light"` | `"dark"`
 * @param layout - `"attached"` | `"floating"` | `"bare"`
 * @param texts - tool names and popover labels
 * @param icons - replace any tool's icon
 * @param events - `{ onCommand, onOpenPanelChange }`
 */
export function AqoEditorToolbar({
  tools = aqoEditorToolbars.full,
  moreTools = DEFAULT_MORE,
  active,
  busy,
  font = DEFAULT_FONTS[0],
  size = 16,
  color = "#000000",
  fonts = DEFAULT_FONTS,
  sizes = DEFAULT_SIZES,
  colors = DEFAULT_COLORS,
  variant = "light",
  layout = "attached",
  disabled,
  canUpload,
  openPanel,
  texts,
  icons,
  extra,
  events,
  ref,
}: AqoEditorToolbarProps) {
  const [panel, setPanel] = useControllable<string | null>(openPanel, null, events?.onOpenPanelChange);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dark = variant === "dark";
  const cmd = (tool: AqoEditorTool, arg?: string | File) => events?.onCommand?.(tool, arg);
  const nameOf = (t: AqoEditorTool) => texts?.tools?.[t] ?? META[t]?.label ?? t;
  const iconOf = (t: AqoEditorTool) => icons?.[t] ?? META[t]?.icon ?? "";

  useEffect(() => {
    if (!panel) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setPanel(null);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [panel, setPanel]);

  const popover = (children: ReactNode, className?: string) => (
    <div
      className={cx(
        "absolute left-0 top-full z-40 mt-2 rounded-xl border border-gray-200 bg-white p-3 text-gray-700 shadow-lg",
        className,
        extra?.panel,
      )}
    >
      {children}
    </div>
  );

  const plain = (t: AqoEditorTool, key: string | number, closeAfter = false) => (
    <AqoEditorButton
      key={key}
      icon={iconOf(t)}
      label={nameOf(t)}
      shortcut={META[t]?.shortcut}
      active={ACTIVE_CMD[t] ? Boolean(active?.[t]) : undefined}
      busy={busy?.[t]}
      disabled={disabled}
      variant={variant}
      extra={extra?.button}
      onClick={() => {
        cmd(t);
        if (closeAfter) setPanel(null);
      }}
    />
  );

  const select = (kind: "font" | "size", key: string | number) => {
    const options =
      kind === "font"
        ? fonts.map((f) => ({ value: f, text: f }))
        : sizes.map((n) => ({ value: String(n), text: `${n}px` }));
    return (
      <span key={key} className="relative inline-flex">
        <select
          aria-label={nameOf(kind)}
          disabled={disabled}
          value={kind === "font" ? font : String(size)}
          onChange={(e) => cmd(kind, e.target.value)}
          className={cx(
            "h-9 appearance-none rounded-lg border bg-transparent pl-3 pr-8 text-sm font-medium outline-none focus-visible:ring-4 focus-visible:ring-aqo-100 disabled:opacity-40",
            dark ? "border-white/20 text-gray-200" : "border-gray-300 text-gray-700",
            extra?.select,
          )}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} className="text-gray-900">
              {o.text}
            </option>
          ))}
        </select>
        <KitIcon
          name="lucide:chevron-down"
          className={cx("pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2", dark ? "text-gray-400" : "text-gray-500")}
        />
      </span>
    );
  };

  const colorTool = (key: string | number) => {
    const open = panel === "color";
    return (
      <span key={key} className="relative inline-flex">
        <AqoEditorButton
          label={nameOf("color")}
          expanded={open}
          disabled={disabled}
          variant={variant}
          extra={extra?.button}
          onClick={() => setPanel(open ? null : "color")}
        >
          <span className="size-4 rounded-full ring-1 ring-black/15" style={{ backgroundColor: color }} />
        </AqoEditorButton>
        {open &&
          popover(
            <div className="w-52">
              <div className="grid grid-cols-7 gap-2">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={c}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      cmd("color", c);
                      setPanel(null);
                    }}
                    style={{ backgroundColor: c }}
                    className={cx(
                      "size-6 rounded-full ring-1 ring-black/10 outline-none focus-visible:ring-2 focus-visible:ring-aqo-600",
                      c.toLowerCase() === color.toLowerCase() && "ring-2 ring-aqo-600 ring-offset-2",
                    )}
                  />
                ))}
              </div>
              <HexField
                label={texts?.custom ?? "Custom"}
                apply={texts?.apply ?? "Apply"}
                initial={color}
                onApply={(hex) => {
                  cmd("color", hex);
                  setPanel(null);
                }}
              />
            </div>,
          )}
      </span>
    );
  };

  const urlTool = (t: "link" | "image" | "video", key: string | number) => {
    const open = panel === t;
    const placeholder =
      t === "link"
        ? texts?.linkPlaceholder ?? "Paste a link, e.g. https://example.com.ng"
        : t === "image"
          ? texts?.imagePlaceholder ?? "Paste an image address"
          : texts?.videoPlaceholder ?? "Paste a video address (.mp4)";
    return (
      <span key={key} className="relative inline-flex">
        <AqoEditorButton
          icon={iconOf(t)}
          label={nameOf(t)}
          shortcut={META[t]?.shortcut}
          expanded={open}
          disabled={disabled}
          variant={variant}
          extra={extra?.button}
          onClick={() => setPanel(open ? null : t)}
        />
        {open &&
          popover(
            <UrlForm
              placeholder={placeholder}
              apply={texts?.apply ?? "Apply"}
              onSubmit={(url) => {
                cmd(t, url);
                setPanel(null);
              }}
              onUpload={
                t === "image" && canUpload
                  ? (file) => {
                      cmd("image", file);
                      setPanel(null);
                    }
                  : undefined
              }
              uploadLabel={texts?.upload ?? "Upload from device"}
              secondary={
                t === "link"
                  ? {
                      label: texts?.removeLink ?? "Remove link",
                      onClick: () => {
                        cmd("link", "");
                        setPanel(null);
                      },
                    }
                  : undefined
              }
            />,
          )}
      </span>
    );
  };

  const moreTool = (key: string | number) => {
    const open = panel === "more";
    const inner = moreTools.filter((t) => !PANEL_TOOLS.has(t));
    return (
      <span key={key} className="relative inline-flex">
        <AqoEditorButton
          icon={iconOf("more")}
          label={nameOf("more")}
          expanded={open}
          disabled={disabled}
          variant={variant}
          extra={extra?.button}
          onClick={() => setPanel(open ? null : "more")}
        />
        {open && popover(<div className="flex items-center gap-1">{inner.map((t, i) => plain(t, i, true))}</div>, "p-1.5")}
      </span>
    );
  };

  const render = (t: AqoEditorTool, i: number) => {
    switch (t) {
      case "divider":
        return <span key={i} aria-hidden="true" className={cx("mx-1 h-5 w-px self-center", dark ? "bg-white/20" : "bg-gray-200")} />;
      case "font":
      case "size":
        return select(t, i);
      case "color":
        return colorTool(i);
      case "link":
      case "image":
      case "video":
        return urlTool(t, i);
      case "more":
        return moreTool(i);
      default:
        return plain(t, i);
    }
  };

  return (
    <div
      ref={kitMergeRefs(rootRef, ref)}
      role="toolbar"
      aria-label="Text formatting"
      className={cx(
        "flex flex-wrap items-center gap-1",
        layout === "attached" && "rounded-t-xl border-b border-gray-200 bg-white px-3 py-2",
        layout === "floating" && "w-fit max-w-full rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg",
        layout === "bare" && "rounded-xl border border-gray-200 bg-white p-1 shadow-xl",
        dark && "border-gray-800 bg-gray-950",
        extra?.root,
      )}
    >
      {tools.map(render)}
    </div>
  );
}

function HexField({
  label,
  apply,
  initial,
  onApply,
}: {
  label: string;
  apply: string;
  initial: string;
  onApply: (hex: string) => void;
}) {
  const [hex, setHex] = useState(/^#[0-9a-f]{3,6}$/i.test(initial) ? initial.slice(1) : "000000");
  const valid = /^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onApply(`#${hex}`);
      }}
      className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3"
    >
      <span className="text-xs font-medium text-gray-500">{label}</span>
      <span className="flex h-8 min-w-0 flex-1 items-center gap-1 rounded-lg border border-gray-300 px-2 focus-within:border-aqo-300 focus-within:ring-4 focus-within:ring-aqo-100">
        <span className="size-3.5 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: valid ? `#${hex}` : "transparent" }} />
        <span className="text-sm text-gray-400">#</span>
        <input
          value={hex}
          maxLength={6}
          aria-label={label}
          placeholder="0A7C80"
          onChange={(e) => setHex(e.target.value.replace(/[^0-9a-f]/gi, ""))}
          className="w-full min-w-0 bg-transparent text-sm uppercase outline-none"
        />
      </span>
      <button
        type="submit"
        aria-label={apply}
        disabled={!valid}
        className="inline-flex size-8 items-center justify-center rounded-lg bg-aqo-600 text-white hover:bg-aqo-700 disabled:opacity-40"
      >
        <KitIcon name="aqo:check" className="size-4" />
      </button>
    </form>
  );
}

function UrlForm({
  placeholder,
  apply,
  onSubmit,
  onUpload,
  uploadLabel,
  secondary,
}: {
  placeholder: string;
  apply: string;
  onSubmit: (url: string) => void;
  onUpload?: (file: File) => void;
  uploadLabel: string;
  secondary?: { label: string; onClick: () => void };
}) {
  const [url, setUrl] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (url.trim()) onSubmit(url.trim());
      }}
      className="flex w-80 max-w-[calc(100vw-3rem)] flex-col gap-2"
    >
      <div className="flex items-center gap-2">
        <input
          autoFocus
          type="text"
          inputMode="url"
          value={url}
          aria-label={placeholder}
          placeholder={placeholder}
          onChange={(e) => setUrl(e.target.value)}
          className="h-9 min-w-0 flex-1 rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-aqo-300 focus:ring-4 focus:ring-aqo-100"
        />
        <button
          type="submit"
          disabled={!url.trim()}
          className="h-9 rounded-lg bg-aqo-600 px-3 text-sm font-semibold text-white hover:bg-aqo-700 disabled:opacity-40"
        >
          {apply}
        </button>
      </div>
      {(onUpload || secondary) && (
        <div className="flex items-center justify-between text-sm font-medium">
          {onUpload ? (
            <label className="cursor-pointer text-aqo-700 hover:underline">
              {uploadLabel}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUpload(file);
                }}
              />
            </label>
          ) : (
            <span />
          )}
          {secondary && (
            <button type="button" onClick={secondary.onClick} className="text-gray-500 hover:text-gray-700 hover:underline">
              {secondary.label}
            </button>
          )}
        </div>
      )}
    </form>
  );
}