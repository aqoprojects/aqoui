import {
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  AqoEditorToolbar,
  aqoEditorToolbars,
  ACTIVE_CMD,
  DEFAULT_COLORS,
  DEFAULT_FONTS,
  DEFAULT_MORE,
  DEFAULT_SIZES,
  escapeHtml,
  safeUrl,
  tidy,
  type AqoEditorTool,
  type AqoEditorToolbarTexts,
} from "./editor-toolbar";
import {
  KitPage,
  KitSection,
  clamp,
  cx,
  kitMergeRefs,
  kitRender,
  kitShows,
  type KitEvents,
  type KitShowDefault,
} from "./kit";

/* ------------------------------------------------------------------ */
/*  Editor                                                             */
/* ------------------------------------------------------------------ */

export type AqoTextEditorPart = "toolbar" | "label" | "hint" | "placeholder" | "counter";

export interface AqoGenerateContext {
  /** Current content as HTML. */
  html: string;
  /** Current content as plain text. */
  text: string;
  /** Text selected when the button was pressed ("" if none). */
  selection: string;
}

export interface AqoTextEditorProps {
  /** Controlled content as HTML. Pair it with `events.onValueChange`. */
  value?: string;
  /** Initial HTML when you do not control it. */
  defaultValue?: string;
  /** `"simple"`, `"full"`, your own list of tools, or `false` for no toolbar. @default "simple" */
  toolbar?: "simple" | "full" | readonly AqoEditorTool[] | false;
  /** Tools behind the "more" button. */
  moreTools?: readonly AqoEditorTool[];
  /** `attached` puts the toolbar on top of the card, `floating` shows it as a white pill above. @default "attached" */
  toolbarLayout?: "attached" | "floating";
  /** Shows a small toolbar above selected text, `"dark"` or `"light"`. @default false */
  bubble?: false | "dark" | "light";
  /** Tools in the selection bubble. @default aqoEditorToolbars.bubble */
  bubbleTools?: readonly AqoEditorTool[];
  /** Maximum number of characters. Turns on the "characters left" counter. */
  maxLength?: number;
  disabled?: boolean;
  /** Content can be selected and copied but not edited. */
  readOnly?: boolean;
  fonts?: readonly string[];
  sizes?: readonly number[];
  colors?: readonly string[];
  id?: string;
  /** Form field name; the HTML is posted as a hidden field. */
  name?: string;
  /** Each text is independent. `counter` can be text or a function `(left, max) => …`. Toolbar tool names and popover labels go in the same object. */
  texts?: AqoEditorToolbarTexts & {
    label?: ReactNode;
    hint?: ReactNode;
    placeholder?: string;
    counter?: ReactNode | ((left: number, max: number) => ReactNode);
  };
  /** Replace any tool's icon: `{ bold: "mdi:format-bold" }`. */
  icons?: Partial<Record<AqoEditorTool, string>>;
  /** `false` hides every default part, or choose per part: `{ counter: false }`. */
  showDefault?: KitShowDefault<AqoTextEditorPart>;
  /** Extra Tailwind classes for outer and inner elements. */
  extra?: Partial<Record<"root" | "card" | "toolbar" | "editor" | "counter" | "bubble" | "label" | "hint", string>>;
  /** Tailwind classes for the text tags. */
  styles?: Partial<Record<"label" | "hint" | "counter" | "placeholder", string>>;
  /** DOM handlers for the editable area, plus the editor's own events (below). */
  events?: KitEvents<
    HTMLDivElement,
    {
      /** Fires on every change with the HTML (`""` when empty) and the plain text. */
      onValueChange?: (html: string, text: string) => void;
      /** Makes the "Generate" tool appear. Return text to insert it at the caret (it may be async). */
      onGenerate?: (context: AqoGenerateContext) => string | void | Promise<string | void>;
      /** Makes "Upload from device" appear in the image popover. Return the image address to insert. */
      onUploadImage?: (file: File) => string | Promise<string>;
      /** Makes the "Attach file" tool appear. You receive the chosen files; the editor does not store them. */
      onAttach?: (files: File[]) => void;
    }
  >;
  /**
   * Rearrange the editor yourself. Receives the default pieces:
   * `{({ label, toolbar, editor, counter, hint }) => …}`. Include `editor` exactly once.
   */
  children?: (parts: Record<"label" | "toolbar" | "editor" | "counter" | "hint", ReactNode>) => ReactNode;
  /** Ref to the editable element. */
  ref?: Ref<HTMLDivElement>;
}

function applyFontSize(el: HTMLElement, px: number) {
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0 && sel.isCollapsed) {
    const range = sel.getRangeAt(0);
    const span = document.createElement("span");
    span.style.fontSize = `${px}px`;
    span.textContent = "​";
    range.insertNode(span);
    range.setStart(span.firstChild as Text, 1);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
    return;
  }
  document.execCommand("styleWithCSS", false, "false");
  document.execCommand("fontSize", false, "7");
  document.execCommand("styleWithCSS", false, "true");
  el.querySelectorAll('font[size="7"]').forEach((font) => {
    const span = document.createElement("span");
    span.style.fontSize = `${px}px`;
    while (font.firstChild) span.appendChild(font.firstChild);
    font.replaceWith(span);
  });
}

/**
 * Rich text editor: a toolbar on top of a `contentEditable` area, no other libraries.
 *
 * Uses the browser's `document.execCommand`. It is marked deprecated but works in
 * every browser and has no replacement yet. Pasted text is always plain text.
 * The HTML you get is NOT sanitised: clean it on the server (for example with
 * `nh3` or `bleach` in Python) before showing it to other users.
 *
 * @param value / defaultValue - HTML content
 * @param toolbar - `"simple"` | `"full"` | your own `AqoEditorTool[]` | `false`
 * @param toolbarLayout - `"attached"` | `"floating"`
 * @param bubble - `"dark"` | `"light"` selection toolbar
 * @param maxLength - limit and "characters left" counter
 * @param texts - label, hint, placeholder, counter and tool names
 * @param events - DOM handlers plus `onValueChange`, `onGenerate`, `onUploadImage`, `onAttach`
 * @param showDefault - `false` or `{ toolbar, label, hint, placeholder, counter }`
 * @param extra - Tailwind for `root | card | toolbar | editor | counter | bubble | label | hint`
 * @param children - rearrange label, toolbar, editor, counter and hint
 */
export function AqoTextEditor({
  value,
  defaultValue,
  toolbar = "simple",
  moreTools = DEFAULT_MORE,
  toolbarLayout = "attached",
  bubble = false,
  bubbleTools = aqoEditorToolbars.bubble,
  maxLength,
  disabled,
  readOnly,
  fonts = DEFAULT_FONTS,
  sizes = DEFAULT_SIZES,
  colors = DEFAULT_COLORS,
  id,
  name,
  texts,
  icons,
  showDefault,
  extra,
  styles,
  events,
  children,
  ref,
}: AqoTextEditorProps) {
  const uid = useId();
  const { onValueChange, onGenerate, onUploadImage, onAttach, ...dom } = events ?? {};
  const editorRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const savedRange = useRef<Range | null>(null);
  const bubblePanelOpen = useRef(false);
  const initialHtml = useRef(value ?? defaultValue ?? "");

  const [html, setHtml] = useState(initialHtml.current);
  const [length, setLength] = useState(0);
  const [empty, setEmpty] = useState(true);
  const [active, setActive] = useState<Partial<Record<AqoEditorTool, boolean>>>({});
  const [font, setFont] = useState<string>(fonts[0]);
  const [size, setSize] = useState(16);
  const [color, setColor] = useState("#000000");
  const [panel, setPanel] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [bubblePos, setBubblePos] = useState<{ top: number; left: number } | null>(null);

  /* ---- which tools are really available ---- */
  const supported = (t: AqoEditorTool) =>
    (t !== "generate" || Boolean(onGenerate)) && (t !== "attach" || Boolean(onAttach));
  const moreList = moreTools.filter(supported);
  const base =
    toolbar === false ? [] : toolbar === "simple" || toolbar === "full" ? aqoEditorToolbars[toolbar] : toolbar;
  const tools = tidy(base.filter((t) => supported(t) && (t !== "more" || moreList.length > 0)));
  const bubbleList = tidy(bubbleTools.filter(supported));

  /* ---- reading and syncing the content ---- */
  const readState = () => {
    const el = editorRef.current;
    return { html: el?.innerHTML ?? "", text: (el?.textContent ?? "").replace(/​/g, "") };
  };

  const isEmpty = (el: HTMLElement) =>
    (el.textContent ?? "").replace(/​/g, "") === "" && !el.querySelector("img,video,iframe,hr");

  const sync = (emit: boolean) => {
    const el = editorRef.current;
    if (!el) return;
    el.querySelectorAll<HTMLAnchorElement>("a[href]:not([rel])").forEach((a) => {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
    const state = readState();
    const nothing = isEmpty(el);
    setLength(state.text.length);
    setEmpty(nothing);
    setHtml(nothing ? "" : state.html);
    if (emit) onValueChange?.(nothing ? "" : state.html, state.text);
  };

  const refreshActive = () => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0 || !el.contains(sel.anchorNode)) return;
    const next: Partial<Record<AqoEditorTool, boolean>> = {};
    for (const [tool, command] of Object.entries(ACTIVE_CMD)) {
      try {
        next[tool as AqoEditorTool] = document.queryCommandState(command);
      } catch {
        next[tool as AqoEditorTool] = false;
      }
    }
    setActive((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  };

  useEffect(() => {
    sync(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = editorRef.current;
    if (!el || value === undefined) return;
    if (value === el.innerHTML || (value === "" && isEmpty(el))) return;
    el.innerHTML = value;
    sync(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  /* ---- remember the selection, drive the bubble ---- */
  useEffect(() => {
    const onSelection = () => {
      const el = editorRef.current;
      const root = rootRef.current;
      const sel = window.getSelection();
      if (!el || !root || !sel || sel.rangeCount === 0) return;
      const inside = el.contains(sel.anchorNode) && el.contains(sel.focusNode);
      if (inside) {
        savedRange.current = sel.getRangeAt(0).cloneRange();
        refreshActive();
      }
      if (!bubble || bubblePanelOpen.current) return;
      if (!inside || sel.isCollapsed) {
        setBubblePos(null);
        return;
      }
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      const box = root.getBoundingClientRect();
      const half = 140;
      setBubblePos({
        top: rect.top - box.top,
        left: clamp(rect.left - box.left + rect.width / 2, half, Math.max(half, box.width - half)),
      });
    };
    document.addEventListener("selectionchange", onSelection);
    return () => document.removeEventListener("selectionchange", onSelection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bubble]);

  /* ---- hard character limit while typing ---- */
  useEffect(() => {
    const el = editorRef.current;
    if (!el || maxLength === undefined) return;
    const onBefore = (e: InputEvent) => {
      if (!e.inputType.startsWith("insert")) return;
      const sel = window.getSelection();
      const selected = sel && !sel.isCollapsed ? sel.toString().length : 0;
      const incoming = e.data?.length ?? 0;
      if ((el.textContent?.length ?? 0) - selected + incoming > maxLength) e.preventDefault();
    };
    el.addEventListener("beforeinput", onBefore);
    return () => el.removeEventListener("beforeinput", onBefore);
  }, [maxLength]);

  /* ---- running commands ---- */
  const restoreSelection = () => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel) return;
    if (sel.rangeCount > 0 && el.contains(sel.anchorNode)) return;
    sel.removeAllRanges();
    if (savedRange.current) {
      sel.addRange(savedRange.current);
    } else {
      const end = document.createRange();
      end.selectNodeContents(el);
      end.collapse(false);
      sel.addRange(end);
    }
  };

  const withEditor = (fn: (el: HTMLDivElement) => void) => {
    const el = editorRef.current;
    if (!el || disabled || readOnly) return;
    el.focus({ preventScroll: true });
    restoreSelection();
    fn(el);
    sync(true);
    refreshActive();
  };

  const exec = (command: string, arg?: string) =>
    withEditor(() => {
      document.execCommand("styleWithCSS", false, "true");
      document.execCommand(command, false, arg);
    });

  const run = async (tool: AqoEditorTool, arg?: string | File) => {
    switch (tool) {
      case "bold":
      case "italic":
      case "underline":
        exec(tool);
        break;
      case "list":
        exec("insertUnorderedList");
        break;
      case "orderedList":
        exec("insertOrderedList");
        break;
      case "alignLeft":
        exec("justifyLeft");
        break;
      case "alignCenter":
        exec("justifyCenter");
        break;
      case "alignRight":
        exec("justifyRight");
        break;
      case "justify":
        exec("justifyFull");
        break;
      case "color":
        if (typeof arg === "string") {
          setColor(arg);
          exec("foreColor", arg);
        }
        break;
      case "font":
        if (typeof arg === "string") {
          setFont(arg);
          exec("fontName", arg);
        }
        break;
      case "size":
        if (typeof arg === "string") {
          const px = Number(arg);
          setSize(px);
          withEditor((el) => applyFontSize(el, px));
        }
        break;
      case "link": {
        const url = typeof arg === "string" ? safeUrl(arg) : "";
        if (typeof arg === "string" && arg === "") exec("unlink");
        else if (url && savedRange.current?.collapsed !== false)
          exec("insertHTML", `<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`);
        else if (url) exec("createLink", url);
        break;
      }
      case "image": {
        const src = arg instanceof File ? await onUploadImage?.(arg) : typeof arg === "string" ? arg : "";
        const url = safeUrl(src ?? "", true);
        if (url) exec("insertImage", url);
        break;
      }
      case "video": {
        const url = typeof arg === "string" ? safeUrl(arg) : "";
        if (url) exec("insertHTML", `<video controls src="${escapeHtml(url)}" style="max-width:100%"></video>`);
        break;
      }
      case "code": {
        const picked = savedRange.current?.toString() || "code";
        exec("insertHTML", `<code>${escapeHtml(picked)}</code>`);
        break;
      }
      case "attach":
        fileRef.current?.click();
        break;
      case "generate": {
        if (!onGenerate) break;
        setGenerating(true);
        try {
          const state = readState();
          const out = await onGenerate({ ...state, selection: savedRange.current?.toString() ?? "" });
          if (typeof out === "string" && out) exec("insertText", out);
        } finally {
          setGenerating(false);
        }
        break;
      }
      default:
        break;
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    dom.onPaste?.(e);
    if (e.defaultPrevented) return;
    e.preventDefault();
    let text = e.clipboardData.getData("text/plain");
    if (maxLength !== undefined) {
      const sel = window.getSelection();
      const selected = sel && !sel.isCollapsed ? sel.toString().length : 0;
      const room = maxLength - ((editorRef.current?.textContent?.length ?? 0) - selected);
      text = text.slice(0, Math.max(0, room));
    }
    if (text) exec("insertText", text);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    dom.onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && tools.includes("link")) {
      e.preventDefault();
      setPanel("link");
    }
  };

  /* ---- pieces ---- */
  const left = maxLength === undefined ? 0 : maxLength - length;
  const counterContent =
    typeof texts?.counter === "function"
      ? texts.counter(left, maxLength ?? 0)
      : texts?.counter ?? `${left} characters left`;

  const labelNode =
    texts?.label && kitShows(showDefault, "label") ? (
      <label
        id={`${uid}-label`}
        onClick={() => editorRef.current?.focus()}
        className={cx("mb-1.5 block text-sm font-medium text-gray-700", styles?.label, extra?.label)}
      >
        {texts.label}
      </label>
    ) : null;

  const toolbarNode =
    tools.length > 0 && kitShows(showDefault, "toolbar") ? (
      <AqoEditorToolbar
        tools={tools}
        moreTools={moreList}
        active={active}
        busy={{ generate: generating }}
        font={font}
        size={size}
        color={color}
        fonts={fonts}
        sizes={sizes}
        colors={colors}
        layout={toolbarLayout}
        disabled={disabled || readOnly}
        canUpload={Boolean(onUploadImage)}
        openPanel={panel}
        texts={texts}
        icons={icons}
        extra={{ root: extra?.toolbar }}
        events={{ onCommand: run, onOpenPanelChange: setPanel }}
      />
    ) : null;

  const editorNode = (
    <div className="relative">
      <div
        {...dom}
        ref={kitMergeRefs(editorRef, ref)}
        id={id ?? uid}
        role="textbox"
        aria-multiline="true"
        aria-labelledby={texts?.label ? `${uid}-label` : undefined}
        aria-describedby={maxLength !== undefined ? `${uid}-counter` : undefined}
        aria-readonly={readOnly || undefined}
        aria-disabled={disabled || undefined}
        contentEditable={!disabled && !readOnly}
        suppressContentEditableWarning
        dangerouslySetInnerHTML={{ __html: initialHtml.current }}
        onInput={(e) => {
          dom.onInput?.(e);
          sync(true);
        }}
        onPaste={onPaste}
        onKeyDown={onKeyDown}
        className={cx(
          "max-h-96 min-h-36 resize-y overflow-auto px-4 py-3 text-base leading-6 text-gray-900 outline-none selection:bg-aqo-100",
          "[&_a]:text-aqo-700 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6",
          "[&_img]:my-2 [&_img]:max-w-full [&_img]:rounded-lg [&_video]:my-2 [&_video]:max-w-full [&_video]:rounded-lg",
          "[&_code]:rounded [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.9em]",
          extra?.editor,
        )}
      />
      {empty && texts?.placeholder && kitShows(showDefault, "placeholder") && (
        <div aria-hidden="true" className={cx("pointer-events-none absolute left-4 top-3 text-base leading-6 text-gray-400", styles?.placeholder)}>
          {texts.placeholder}
        </div>
      )}
    </div>
  );

  const counterNode =
    maxLength !== undefined && kitShows(showDefault, "counter") ? (
      <div id={`${uid}-counter`} aria-live="polite" className={cx("px-4 pb-3 text-right text-sm text-gray-500", styles?.counter, extra?.counter)}>
        {counterContent}
      </div>
    ) : null;

  const hintNode =
    texts?.hint && kitShows(showDefault, "hint") ? (
      <p className={cx("mt-1.5 text-sm text-gray-500", styles?.hint, extra?.hint)}>{texts.hint}</p>
    ) : null;

  const floating = toolbarLayout === "floating";
  const card = cx(
    "rounded-xl border border-gray-300 bg-white shadow-xs transition focus-within:border-aqo-300 focus-within:ring-4 focus-within:ring-aqo-100",
    (disabled || readOnly) && "bg-gray-50",
    disabled && "opacity-60",
    extra?.card,
  );

  return (
    <div ref={rootRef} className={cx("relative w-full", extra?.root)}>
      {kitRender(
        children,
        { label: labelNode, toolbar: toolbarNode, editor: editorNode, counter: counterNode, hint: hintNode },
        <>
          {labelNode}
          {floating && toolbarNode && <div className="mb-3">{toolbarNode}</div>}
          <div className={card}>
            {!floating && toolbarNode}
            {editorNode}
            {counterNode}
          </div>
          {hintNode}
        </>,
      )}

      {bubble && bubbleList.length > 0 && bubblePos && !disabled && !readOnly && (
        <div
          className={cx("absolute z-30 -translate-x-1/2 -translate-y-full pb-2", extra?.bubble)}
          style={{ top: bubblePos.top, left: bubblePos.left }}
        >
          <AqoEditorToolbar
            tools={bubbleList}
            active={active}
            font={font}
            size={size}
            color={color}
            colors={colors}
            variant={bubble}
            layout="bare"
            texts={texts}
            icons={icons}
            events={{
              onCommand: run,
              onOpenPanelChange: (p) => {
                bubblePanelOpen.current = p !== null;
              },
            }}
          />
        </div>
      )}

      {onAttach && (
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            const files = Array.from<File>(e.target.files ?? []);
            if (files.length) onAttach(files);
            e.target.value = "";
          }}
        />
      )}
      {name && <input type="hidden" name={name} value={html} />}
    </div>
  );
}

/** Every `AqoTextEditor` variant on one page. Render it anywhere to see them in the browser. */
export function AqoTextEditorShowcase() {
  const [html, setHtml] = useState(
    "<p>Welcome to <b>Lagos</b>! Our Lekki office is open <i>Monday to Friday</i>, 8am to 5pm.</p>",
  );
  const [attached, setAttached] = useState<string[]>([]);
  const [lastTool, setLastTool] = useState("nothing yet");
  const everyTool: AqoEditorTool[] = [
    "font", "size", "divider", "bold", "italic", "underline", "divider", "list", "orderedList",
    "alignLeft", "alignCenter", "alignRight", "justify", "divider", "link", "image", "video",
    "attach", "code", "color", "generate", "more",
  ];

  return (
    <KitPage title="Text editor">
      <KitSection title="Simple toolbar, attached (with a placeholder)">
        <AqoTextEditor
          texts={{ label: "Bio", hint: "Tell us about your business in Ibadan.", placeholder: "Write something about yourself…" }}
          extra={{ root: "max-w-2xl" }}
        />
      </KitSection>

      <KitSection title="Full toolbar + 1,000 character counter + attach + generate + upload">
        <AqoTextEditor
          toolbar="full"
          maxLength={1000}
          defaultValue="<p>Ẹ káàbọ̀! Share your <b>story</b> from Port Harcourt, Kano or Enugu.</p>"
          texts={{ label: "Story" }}
          events={{
            onAttach: (files) => setAttached(files.map((f) => f.name)),
            onGenerate: async () => {
              await new Promise((r) => setTimeout(r, 800));
              return " How far? Come and see us at Wuse II, Abuja.";
            },
            onUploadImage: (file) => URL.createObjectURL(file),
          }}
          extra={{ root: "max-w-2xl" }}
        />
        {attached.length > 0 && <p className="text-sm text-gray-600">Attached: {attached.join(", ")}</p>}
      </KitSection>

      <KitSection title="Floating toolbar (white pill above the editor)">
        <AqoTextEditor toolbar="full" toolbarLayout="floating" texts={{ placeholder: "Type here…" }} extra={{ root: "max-w-2xl" }} />
      </KitSection>

      <KitSection title="Selection bubble: select some text (dark, then light)">
        <AqoTextEditor
          bubble="dark"
          toolbar={false}
          defaultValue="<p>Select any of these words to see the dark bubble toolbar.</p>"
          extra={{ root: "max-w-md pt-10" }}
        />
        <AqoTextEditor
          bubble="light"
          toolbar={false}
          defaultValue="<p>Select any of these words to see the light bubble toolbar.</p>"
          extra={{ root: "max-w-md pt-10" }}
        />
      </KitSection>

      <KitSection title="Controlled value (HTML shown below)">
        <div className="w-full max-w-2xl space-y-3">
          <AqoTextEditor value={html} events={{ onValueChange: (h) => setHtml(h) }} />
          <pre className="overflow-auto rounded-lg bg-gray-950 p-3 text-xs text-gray-100">{html || "(empty)"}</pre>
        </div>
      </KitSection>

      <KitSection title="Toolbar on its own: every tool (it only reports what you press)">
        <div className="w-full space-y-3">
          <AqoEditorToolbar tools={everyTool} layout="floating" canUpload events={{ onCommand: (t, a) => setLastTool(`${t}${typeof a === "string" ? ` (${a})` : ""}`) }} />
          <p className="text-sm text-gray-600">Last command: {lastTool}</p>
        </div>
      </KitSection>

      <KitSection title="Read only and disabled">
        <AqoTextEditor readOnly toolbar="simple" defaultValue="<p>You can select and copy this, but not edit it.</p>" extra={{ root: "max-w-md" }} />
        <AqoTextEditor disabled toolbar="simple" defaultValue="<p>This editor is disabled.</p>" extra={{ root: "max-w-md" }} />
      </KitSection>
    </KitPage>
  );
}