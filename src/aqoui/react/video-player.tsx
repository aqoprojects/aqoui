import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  KitIcon,
  KitPage,
  KitSection,
  clamp,
  cx,
  kitFormatTime,
  kitMergeRefs,
  kitShows,
  useRatioDrag,
  type KitEvents,
  type KitShowDefault,
} from "./kit";
import { AqoTooltip, type AqoTooltipPlacement } from "./tooltip";

export type AqoVideoControl =
  | "play"
  | "rewind"
  | "forward"
  | "mute"
  | "volume"
  | "time"
  | "progress"
  | "remaining"
  | "speed"
  | "captions"
  | "pip"
  | "fullscreen";
export type AqoVideoSize = "auto" | "sm" | "md" | "lg";
export type AqoVideoPart = "overlay" | "controls" | "preview" | "spinner";

/** What `children` receives so you can build your own overlay or buttons. */
export interface AqoVideoApi {
  playing: boolean;
  /** Current time in seconds. */
  time: number;
  /** Length in seconds (0 until the video has loaded). */
  duration: number;
  /** 0 to 1. */
  volume: number;
  muted: boolean;
  rate: number;
  fullscreen: boolean;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  /** Jump to a time in seconds. */
  seek: (seconds: number) => void;
}

export interface AqoVideoPlayerProps {
  /** Video address. Or use `sources` for several formats. */
  src?: string;
  /** Several formats of the same video; the browser picks the first it can play. */
  sources?: ReadonlyArray<{ src: string; type?: string }>;
  /** Picture shown before playing. */
  poster?: string;
  /** Subtitle / caption files (.vtt). The captions button appears when you pass at least one. */
  tracks?: ReadonlyArray<{ src: string; label: string; srcLang: string; kind?: "subtitles" | "captions"; default?: boolean }>;
  /**
   * `sm` (play, mute, fullscreen), `md` (adds time and progress), `lg` (adds volume, speed, captions and picture-in-picture).
   * `auto` picks by the player's own width, so it adapts to any screen. @default "auto"
   */
  size?: AqoVideoSize;
  /** Exactly which controls to show, in order. Overrides `size`. */
  controls?: readonly AqoVideoControl[];
  /** CSS aspect ratio. @default "16 / 9" */
  aspect?: string;
  autoPlay?: boolean;
  /** Start muted (browsers only allow autoplay when muted). */
  muted?: boolean;
  loop?: boolean;
  /** @default "metadata" */
  preload?: "none" | "metadata" | "auto";
  /** Needed when the video or subtitle files come from another site that allows it. */
  crossOrigin?: "anonymous" | "use-credentials";
  /** Hide the controls a moment after the pointer stops moving while playing. @default true */
  autoHideControls?: boolean;
  /** Seconds jumped by the rewind and forward buttons and the J / L keys. @default 10 */
  skipSeconds?: number;
  /** Speeds the speed button cycles through. @default [0.5, 0.75, 1, 1.25, 1.5, 2] */
  speeds?: readonly number[];
  /** Show a thumbnail and time above the progress bar while the pointer hovers it. @default true */
  previewOnHover?: boolean;
  /** Each text is independent (tooltips and screen readers). */
  texts?: {
    play?: string;
    pause?: string;
    rewind?: string;
    forward?: string;
    mute?: string;
    unmute?: string;
    volume?: string;
    progress?: string;
    speed?: string;
    captions?: string;
    captionsOff?: string;
    pip?: string;
    fullscreen?: string;
    exitFullscreen?: string;
    error?: ReactNode;
  };
  /** Icon names for the controls. Any Iconify name works. */
  icons?: Partial<
    Record<"play" | "pause" | "rewind" | "forward" | "volume" | "muted" | "captions" | "pip" | "fullscreen" | "exitFullscreen", string>
  >;
  /** `false` hides every default part, or choose per part: `{ overlay: false }`. */
  showDefault?: KitShowDefault<AqoVideoPart>;
  /** Extra Tailwind classes for outer and inner elements. */
  extra?: Partial<Record<"root" | "video" | "overlay" | "controls" | "progress" | "preview", string>>;
  /** Tailwind classes for the time text. */
  styles?: Partial<Record<"time", string>>;
  /** DOM handlers for the `<video>` element (onPlay, onEnded, …), plus `onFullscreenChange(fullscreen)`. */
  events?: KitEvents<HTMLVideoElement, { onFullscreenChange?: (fullscreen: boolean) => void }>;
  /**
   * Your own content laid over the video, e.g. a title or a button. Pass elements,
   * or a function that receives the player state: `{(api) => …}`. The layer lets clicks
   * through; add `pointer-events-auto` to anything that must be clickable.
   */
  children?: ReactNode | ((api: AqoVideoApi) => ReactNode);
  /** Ref to the real `<video>` element for full control (`ref.current.play()`). */
  ref?: Ref<HTMLVideoElement>;
}

const TIERS: Record<"sm" | "md" | "lg", readonly AqoVideoControl[]> = {
  sm: ["play", "mute", "fullscreen"],
  md: ["play", "mute", "time", "progress", "remaining", "fullscreen"],
  lg: ["play", "mute", "volume", "time", "progress", "remaining", "speed", "captions", "pip", "fullscreen"],
};
const DEFAULT_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
const RIGHT_GROUP: AqoVideoControl[] = ["speed", "captions", "pip", "fullscreen"];

const DEFAULT_ICONS = {
  play: "lucide:play",
  pause: "lucide:pause",
  rewind: "lucide:rewind",
  forward: "lucide:fast-forward",
  volume: "lucide:volume-2",
  muted: "lucide:volume-x",
  captions: "lucide:captions",
  pip: "lucide:picture-in-picture-2",
  fullscreen: "lucide:maximize",
  exitFullscreen: "lucide:minimize",
};

interface PlayerState {
  playing: boolean;
  time: number;
  duration: number;
  buffered: number;
  volume: number;
  muted: boolean;
  rate: number;
  waiting: boolean;
  failed: boolean;
}

/* ------------------------------------------------------------------ */
/*  Control button                                                     */
/* ------------------------------------------------------------------ */

export interface AqoVideoButtonProps {
  /** Icon name (any Iconify name; a bare name uses the lucide set). */
  icon?: string;
  /** Accessible name and tooltip title. */
  label: string;
  /** Shortcut chip in the tooltip, e.g. `"Space"`. */
  shortcut?: string;
  /** Pressed look for on/off buttons (captions, picture-in-picture). */
  active?: boolean;
  /** Where the tooltip sits. @default "top" */
  placement?: AqoTooltipPlacement;
  disabled?: boolean;
  onClick?: () => void;
  /** Extra Tailwind classes for the button. */
  extra?: string;
  /** Replaces the icon, e.g. a "1×" text for the speed button. */
  children?: ReactNode;
}

/**
 * Round icon button with a tooltip, styled for the dark control bar. Use it inside `children`
 * for your own controls; there, pass `extra="pointer-events-auto"` so it can be clicked.
 */
export function AqoVideoButton({ icon, label, shortcut, active, placement = "top", disabled, onClick, extra, children }: AqoVideoButtonProps) {
  return (
    <AqoTooltip placement={placement} disabled={disabled} texts={{ title: label, shortcut }}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        disabled={disabled}
        onClick={onClick}
        className={cx(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-white/90 outline-none transition-colors hover:bg-white/20 hover:text-white focus-visible:ring-2 focus-visible:ring-white/80 disabled:opacity-40",
          active && "bg-white/20 text-white",
          extra,
        )}
      >
        {children ?? (icon ? <KitIcon name={icon} className="size-5" /> : null)}
      </button>
    </AqoTooltip>
  );
}

function VolumeBar({ value, label, onChange }: { value: number; label: string; onChange: (v: number) => void }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const drag = useRatioDrag(ref, (ratio) => onChange(ratio));
  return (
    <div
      {...drag}
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") onChange(clamp(value + 0.1, 0, 1));
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") onChange(clamp(value - 0.1, 0, 1));
        else return;
        e.preventDefault();
      }}
      className="group/volume relative flex h-8 w-16 shrink-0 cursor-pointer touch-none items-center outline-none"
    >
      <div className="relative h-1 w-full rounded-full bg-white/30">
        <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${value * 100}%` }} />
        <div
          className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow group-focus-visible/volume:ring-2 group-focus-visible/volume:ring-white/60"
          style={{ left: `${value * 100}%` }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Player                                                             */
/* ------------------------------------------------------------------ */

/**
 * Video player with its own controls: play/pause, rewind, forward, mute, volume,
 * time, a progress bar with hover preview, speed, captions, picture-in-picture and
 * fullscreen. Keyboard (when the player is focused): Space or K play, J / L jump,
 * arrows seek and change volume, M mute, F fullscreen, C captions.
 *
 * @param src / sources - the video
 * @param poster - picture shown before playing
 * @param tracks - subtitle files, adds the captions button
 * @param size - `"auto"` (adapts to its width) | `"sm"` | `"md"` | `"lg"`
 * @param controls - choose the exact controls
 * @param texts - tooltip and screen reader text
 * @param icons - replace any control icon
 * @param showDefault - `false` or `{ overlay, controls, preview, spinner }`
 * @param extra - Tailwind for `root | video | overlay | controls | progress | preview`
 * @param events - DOM video events plus `onFullscreenChange`
 * @param children - your own overlay content (receives the player state)
 */
export function AqoVideoPlayer({
  src,
  sources,
  poster,
  tracks,
  size = "auto",
  controls,
  aspect = "16 / 9",
  autoPlay,
  muted,
  loop,
  preload = "metadata",
  crossOrigin,
  autoHideControls = true,
  skipSeconds = 10,
  speeds = DEFAULT_SPEEDS,
  previewOnHover = true,
  texts,
  icons,
  showDefault,
  extra,
  styles,
  events,
  children,
  ref,
}: AqoVideoPlayerProps) {
  const { onFullscreenChange, ...dom } = events ?? {};
  const boxRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const previewRef = useRef<HTMLVideoElement | null>(null);
  const idleTimer = useRef<number | undefined>(undefined);
  const lastPointer = useRef("mouse");

  const [st, setSt] = useState<PlayerState>({
    playing: false, time: 0, duration: 0, buffered: 0, volume: 1, muted: Boolean(muted), rate: 1, waiting: false, failed: false,
  });
  const [width, setWidth] = useState(0);
  const [idle, setIdle] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [scrub, setScrub] = useState<number | null>(null);
  const [hover, setHover] = useState<{ ratio: number; x: number } | null>(null);
  const [pipReady, setPipReady] = useState(false);
  const [pipOn, setPipOn] = useState(false);
  const [caption, setCaption] = useState(() => Math.max(-1, (tracks ?? []).findIndex((t) => t.default)));

  const icon = { ...DEFAULT_ICONS, ...icons };
  const tier = size !== "auto" ? size : width === 0 ? "md" : width < 420 ? "sm" : width < 640 ? "md" : "lg";

  /* ---- keep React state in step with the real video ---- */
  const read = () => {
    const v = videoRef.current;
    if (!v) return;
    let buffered = 0;
    for (let i = 0; i < v.buffered.length; i++) {
      if (v.buffered.start(i) <= v.currentTime && v.currentTime <= v.buffered.end(i)) buffered = v.buffered.end(i);
    }
    setSt((prev) => ({
      playing: !v.paused && !v.ended,
      time: v.currentTime,
      duration: Number.isFinite(v.duration) ? v.duration : 0,
      buffered,
      volume: v.volume,
      muted: v.muted,
      rate: v.playbackRate,
      waiting: prev.waiting,
      failed: prev.failed,
    }));
  };

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const names = ["play", "pause", "ended", "timeupdate", "durationchange", "loadedmetadata", "progress", "volumechange", "ratechange", "seeked"];
    const onWaiting = () => setSt((p) => ({ ...p, waiting: true }));
    const onReady = () => {
      setSt((p) => ({ ...p, waiting: false, failed: false }));
      read();
    };
    const onError = () => setSt((p) => ({ ...p, failed: true, waiting: false }));
    names.forEach((n) => v.addEventListener(n, read));
    v.addEventListener("waiting", onWaiting);
    v.addEventListener("playing", onReady);
    v.addEventListener("canplay", onReady);
    v.addEventListener("error", onError);
    read();
    return () => {
      names.forEach((n) => v.removeEventListener(n, read));
      v.removeEventListener("waiting", onWaiting);
      v.removeEventListener("playing", onReady);
      v.removeEventListener("canplay", onReady);
      v.removeEventListener("error", onError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- measure width, fullscreen and picture-in-picture ---- */
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setPipReady(Boolean(document.pictureInPictureEnabled));
    const onFs = () => {
      const on = document.fullscreenElement === boxRef.current;
      setFullscreen(on);
      onFullscreenChange?.(on);
    };
    const v = videoRef.current;
    const onPipEnter = () => setPipOn(true);
    const onPipLeave = () => setPipOn(false);
    document.addEventListener("fullscreenchange", onFs);
    v?.addEventListener("enterpictureinpicture", onPipEnter);
    v?.addEventListener("leavepictureinpicture", onPipLeave);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      v?.removeEventListener("enterpictureinpicture", onPipEnter);
      v?.removeEventListener("leavepictureinpicture", onPipLeave);
      window.clearTimeout(idleTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- captions follow the chosen track ---- */
  useEffect(() => {
    const list = videoRef.current?.textTracks;
    if (!list) return;
    for (let i = 0; i < list.length; i++) list[i].mode = i === caption ? "showing" : "hidden";
  }, [caption, tracks]);

  /* ---- actions ---- */
  const wake = () => {
    setIdle(false);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), 2500);
  };
  const play = () => {
    wake();
    void videoRef.current?.play().catch(() => undefined);
  };
  const pause = () => videoRef.current?.pause();
  const toggle = () => (videoRef.current?.paused ? play() : pause());
  const seek = (seconds: number) => {
    const v = videoRef.current;
    if (v) v.currentTime = clamp(seconds, 0, Number.isFinite(v.duration) ? v.duration : 0);
  };
  const seekBy = (delta: number) => seek((videoRef.current?.currentTime ?? 0) + delta);
  const setVolume = (value: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = clamp(value, 0, 1);
    v.muted = value === 0;
  };
  const toggleMute = () => {
    const v = videoRef.current;
    if (v) v.muted = !v.muted;
  };
  const cycleSpeed = () => {
    const v = videoRef.current;
    if (!v) return;
    const at = speeds.indexOf(v.playbackRate);
    v.playbackRate = speeds[(at + 1) % speeds.length];
  };
  const togglePip = async () => {
    const v = videoRef.current;
    if (!v) return;
    try {
      if (document.pictureInPictureElement === v) await document.exitPictureInPicture();
      else await v.requestPictureInPicture();
    } catch {
      /* not allowed right now */
    }
  };
  const toggleFullscreen = async () => {
    const box = boxRef.current;
    const v = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (box?.requestFullscreen) await box.requestFullscreen();
      else v?.webkitEnterFullscreen?.();
    } catch {
      /* not allowed right now */
    }
  };
  const cycleCaption = () => setCaption((c) => (c + 1 >= (tracks?.length ?? 0) ? -1 : c + 1));

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    wake();
    if (e.target !== e.currentTarget || e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === " " || key === "k") toggle();
    else if (key === "arrowleft") seekBy(-5);
    else if (key === "arrowright") seekBy(5);
    else if (key === "j") seekBy(-skipSeconds);
    else if (key === "l") seekBy(skipSeconds);
    else if (key === "arrowup") setVolume(st.volume + 0.1);
    else if (key === "arrowdown") setVolume(st.volume - 0.1);
    else if (key === "m") toggleMute();
    else if (key === "f") void toggleFullscreen();
    else if (key === "c" && tracks?.length) cycleCaption();
    else return;
    e.preventDefault();
  };

  /* ---- progress bar ---- */
  const progressDrag = useRatioDrag(
    barRef,
    (ratio, phase) => {
      wake();
      if (phase === "end") {
        seek(ratio * st.duration);
        setScrub(null);
        setHover(null);
      } else {
        setScrub(ratio);
      }
    },
    st.duration === 0,
  );

  const onBarMove = (e: ReactPointerEvent<HTMLElement>) => {
    progressDrag.onPointerMove(e);
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    setHover({
      ratio: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      x: clamp(e.clientX - rect.left, 72, Math.max(72, rect.width - 72)),
    });
  };

  useEffect(() => {
    const p = previewRef.current;
    if (p && hover && st.duration > 0) p.currentTime = hover.ratio * st.duration;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hover?.ratio]);

  /* ---- what to show ---- */
  const wanted = controls ?? TIERS[tier];
  const list = wanted.filter(
    (c) => (c !== "captions" || (tracks?.length ?? 0) > 0) && (c !== "pip" || pipReady),
  );
  const hasProgress = list.includes("progress");
  const firstRight = list.find((c) => RIGHT_GROUP.includes(c));
  const shown = scrub !== null ? scrub * st.duration : st.time;
  const pct = (n: number) => (st.duration > 0 ? clamp((n / st.duration) * 100, 0, 100) : 0);
  const visible = !autoHideControls || !st.playing || !idle || scrub !== null;

  const api: AqoVideoApi = {
    playing: st.playing, time: st.time, duration: st.duration, volume: st.volume, muted: st.muted,
    rate: st.rate, fullscreen, play, pause, toggle, seek,
  };

  const t = {
    play: texts?.play ?? "Play",
    pause: texts?.pause ?? "Pause",
    rewind: texts?.rewind ?? "Rewind",
    forward: texts?.forward ?? "Forward",
    mute: texts?.mute ?? "Mute",
    unmute: texts?.unmute ?? "Unmute",
    volume: texts?.volume ?? "Volume",
    progress: texts?.progress ?? "Seek",
    speed: texts?.speed ?? "Playback speed",
    captions: texts?.captions ?? "Subtitles/CC",
    captionsOff: texts?.captionsOff ?? "Subtitles off",
    pip: texts?.pip ?? "Picture in picture",
    fullscreen: texts?.fullscreen ?? "Fullscreen",
    exitFullscreen: texts?.exitFullscreen ?? "Exit fullscreen",
  };

  const control = (c: AqoVideoControl) => {
    const edge = c === firstRight && !hasProgress ? "ml-auto" : undefined;
    switch (c) {
      case "play":
        return (
          <AqoVideoButton key={c} placement="top-start" icon={st.playing ? icon.pause : icon.play} label={st.playing ? t.pause : t.play} shortcut="Space" onClick={toggle} />
        );
      case "rewind":
        return <AqoVideoButton key={c} icon={icon.rewind} label={t.rewind} shortcut="J" onClick={() => seekBy(-skipSeconds)} />;
      case "forward":
        return <AqoVideoButton key={c} icon={icon.forward} label={t.forward} shortcut="L" onClick={() => seekBy(skipSeconds)} />;
      case "mute":
        return (
          <AqoVideoButton
            key={c}
            icon={st.muted || st.volume === 0 ? icon.muted : icon.volume}
            label={st.muted || st.volume === 0 ? t.unmute : t.mute}
            shortcut="M"
            onClick={toggleMute}
          />
        );
      case "volume":
        return <VolumeBar key={c} label={t.volume} value={st.muted ? 0 : st.volume} onChange={setVolume} />;
      case "time":
        return (
          <span key={c} className={cx("shrink-0 px-1 text-xs font-medium tabular-nums", styles?.time)}>
            {kitFormatTime(shown)}
          </span>
        );
      case "remaining":
        return (
          <span key={c} className={cx("shrink-0 px-1 text-xs font-medium tabular-nums", styles?.time)}>
            -{kitFormatTime(Math.max(0, st.duration - shown))}
          </span>
        );
      case "progress":
        return (
          <div
            {...progressDrag}
            ref={barRef}
            key={c}
            role="slider"
            tabIndex={0}
            aria-label={t.progress}
            aria-valuemin={0}
            aria-valuemax={Math.floor(st.duration)}
            aria-valuenow={Math.floor(shown)}
            aria-valuetext={`${kitFormatTime(shown)} of ${kitFormatTime(st.duration)}`}
            onPointerMove={onBarMove}
            onPointerLeave={() => scrub === null && setHover(null)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") seekBy(-5);
              else if (e.key === "ArrowRight") seekBy(5);
              else if (e.key === "PageDown") seekBy(-st.duration / 10);
              else if (e.key === "PageUp") seekBy(st.duration / 10);
              else if (e.key === "Home") seek(0);
              else if (e.key === "End") seek(st.duration);
              else return;
              e.preventDefault();
            }}
            className={cx("group/progress relative flex h-8 min-w-0 flex-1 cursor-pointer touch-none items-center outline-none", extra?.progress)}
          >
            <div className="relative h-1 w-full rounded-full bg-white/30 transition-[height] group-hover/progress:h-1.5 group-focus-visible/progress:h-1.5">
              <div className="absolute inset-y-0 left-0 rounded-full bg-white/40" style={{ width: `${pct(st.buffered)}%` }} />
              <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${pct(shown)}%` }} />
              <div
                className={cx(
                  "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow transition-opacity group-hover/progress:opacity-100 group-focus-visible/progress:opacity-100",
                  scrub === null ? "opacity-0" : "opacity-100",
                )}
                style={{ left: `${pct(shown)}%` }}
              />
            </div>
            {previewOnHover && kitShows(showDefault, "preview") && hover && st.duration > 0 && (
              <div
                className={cx("pointer-events-none absolute bottom-full mb-1 flex -translate-x-1/2 flex-col items-center gap-1", extra?.preview)}
                style={{ left: hover.x }}
              >
                <video
                  ref={previewRef}
                  src={videoRef.current?.currentSrc}
                  muted
                  playsInline
                  preload="auto"
                  className="h-20 w-36 rounded-lg border-2 border-white bg-black object-cover shadow-lg"
                />
                <span className="text-xs font-medium tabular-nums drop-shadow">
                  {kitFormatTime(hover.ratio * st.duration)} <span className="text-white/60">/ {kitFormatTime(st.duration)}</span>
                </span>
              </div>
            )}
          </div>
        );
      case "speed":
        return (
          <AqoVideoButton key={c} extra={cx("w-auto px-2 text-xs font-semibold", edge)} label={t.speed} onClick={cycleSpeed}>
            {st.rate}×
          </AqoVideoButton>
        );
      case "captions":
        return (
          <AqoVideoButton
            key={c}
            extra={edge}
            icon={icon.captions}
            label={caption >= 0 ? tracks?.[caption]?.label ?? t.captions : t.captionsOff}
            shortcut="C"
            active={caption >= 0}
            onClick={cycleCaption}
          />
        );
      case "pip":
        return <AqoVideoButton key={c} extra={edge} icon={icon.pip} label={t.pip} active={pipOn} onClick={() => void togglePip()} />;
      case "fullscreen":
        return (
          <AqoVideoButton
            key={c}
            placement="top-end"
            extra={edge}
            icon={fullscreen ? icon.exitFullscreen : icon.fullscreen}
            label={fullscreen ? t.exitFullscreen : t.fullscreen}
            shortcut="F"
            onClick={() => void toggleFullscreen()}
          />
        );
      default:
        return null;
    }
  };

  const big = tier === "sm" ? "size-12" : "size-16";

  return (
    <div
      ref={boxRef}
      tabIndex={0}
      role="group"
      aria-label="Video player"
      onKeyDown={onKeyDown}
      onPointerMove={wake}
      onPointerDown={(e) => {
        lastPointer.current = e.pointerType;
      }}
      style={{ aspectRatio: aspect }}
      className={cx(
        "group/video relative isolate w-full overflow-hidden rounded-xl bg-black text-white outline-none focus-visible:ring-4 focus-visible:ring-aqo-100 [&:fullscreen]:rounded-none",
        extra?.root,
      )}
    >
      <video
        {...dom}
        ref={kitMergeRefs(videoRef, ref)}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        preload={preload}
        crossOrigin={crossOrigin}
        playsInline
        onClick={(e) => {
          dom.onClick?.(e);
          if (lastPointer.current === "touch" && !visible) wake();
          else toggle();
        }}
        onDoubleClick={(e) => {
          dom.onDoubleClick?.(e);
          void toggleFullscreen();
        }}
        className={cx("size-full cursor-pointer object-contain", extra?.video)}
      >
        {sources?.map((s) => <source key={s.src} src={s.src} type={s.type} />)}
        {tracks?.map((tr) => (
          <track key={tr.src} src={tr.src} label={tr.label} srcLang={tr.srcLang} kind={tr.kind ?? "subtitles"} default={tr.default} />
        ))}
      </video>

      {children !== undefined && (
        <div className="pointer-events-none absolute inset-0 z-10">
          {typeof children === "function" ? children(api) : children}
        </div>
      )}

      {kitShows(showDefault, "overlay") && !st.failed && !st.waiting && (
        <div className={cx("pointer-events-none absolute inset-0 z-10 flex items-center justify-center", extra?.overlay)}>
          <button
            type="button"
            aria-label={st.playing ? t.pause : t.play}
            tabIndex={-1}
            onClick={toggle}
            className={cx(
              "pointer-events-auto inline-flex items-center justify-center rounded-full bg-white/30 text-white backdrop-blur-sm transition hover:bg-white/40",
              big,
              st.playing && "opacity-0 group-hover/video:opacity-100",
            )}
          >
            <KitIcon name={st.playing ? icon.pause : icon.play} className="size-1/2 fill-current" />
          </button>
        </div>
      )}

      {kitShows(showDefault, "spinner") && st.waiting && !st.failed && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <KitIcon name="aqo:spinner" className="size-10 text-white/90" />
        </div>
      )}

      {st.failed && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/70 p-4 text-center text-sm">
          {texts?.error ?? "This video could not be played."}
        </div>
      )}

      {kitShows(showDefault, "controls") && list.length > 0 && (
        <div
          className={cx(
            "absolute inset-x-0 bottom-0 z-20 flex items-center bg-linear-to-t from-black/70 to-transparent transition-opacity duration-200",
            tier === "sm" ? "gap-1 px-2 pb-1.5 pt-6" : tier === "md" ? "gap-2 px-3 pb-2 pt-8" : "gap-2 px-4 pb-3 pt-10",
            visible ? "opacity-100" : "pointer-events-none opacity-0 focus-within:pointer-events-auto focus-within:opacity-100",
            extra?.controls,
          )}
        >
          {list.map(control)}
        </div>
      )}
    </div>
  );
}

// const SAMPLE_VIDEO = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
// const SAMPLE_POSTER = "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Big_buck_bunny_poster_big.jpg/640px-Big_buck_bunny_poster_big.jpg";
const SAMPLE_VIDEO = "https://archive.org/download/ElephantsDream/ed_1024_512kb.mp4";
const SAMPLE_POSTER = "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg";

/**
 * Every `AqoVideoPlayer` variant on one page. Render it anywhere to see them in the browser.
 * It plays a public sample film (Big Buck Bunny); pass your own `src` in real use.
 */
export function AqoVideoPlayerShowcase() {
  return (
    <KitPage title="Video player">
      <KitSection title="Auto size: drag your browser window narrower and wider (sm, md, lg controls appear)">
        <AqoVideoPlayer src={SAMPLE_VIDEO} poster={SAMPLE_POSTER} extra={{ root: "max-w-3xl" }} />
      </KitSection>

      <KitSection title="Forced sizes: sm, md, lg">
        <AqoVideoPlayer size="sm" src={SAMPLE_VIDEO} poster={SAMPLE_POSTER} extra={{ root: "w-80" }} />
        <AqoVideoPlayer size="md" src={SAMPLE_VIDEO} poster={SAMPLE_POSTER} extra={{ root: "w-[34rem]" }} />
        <AqoVideoPlayer size="lg" src={SAMPLE_VIDEO} poster={SAMPLE_POSTER} extra={{ root: "w-full max-w-3xl" }} />
      </KitSection>

      <KitSection title="Choose your own controls (with rewind and forward)">
        <AqoVideoPlayer
          controls={["play", "rewind", "forward", "time", "progress", "remaining", "speed", "fullscreen"]}
          src={SAMPLE_VIDEO}
          poster={SAMPLE_POSTER}
          extra={{ root: "w-full max-w-2xl" }}
        />
      </KitSection>

      <KitSection title="Open/close tag: your own overlay (gets the player state)">
        <AqoVideoPlayer src={SAMPLE_VIDEO} poster={SAMPLE_POSTER} extra={{ root: "w-full max-w-2xl" }}>
          {(api) => (
            <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/50 px-3 py-1 text-xs font-medium">
              <span className={api.playing ? "size-2 rounded-full bg-red-500" : "size-2 rounded-full bg-gray-400"} />
              Live from Lekki Beach · {api.playing ? "playing" : "paused"}
            </div>
          )}
        </AqoVideoPlayer>
      </KitSection>

      <KitSection title="showDefault: no centre button, no controls (just the video)">
        <AqoVideoPlayer showDefault={{ overlay: false, controls: false }} muted loop autoPlay src={SAMPLE_VIDEO} extra={{ root: "w-full max-w-md" }} />
      </KitSection>

      <KitSection title="Error state (bad address)">
        <AqoVideoPlayer src="https://example.com/not-a-video.mp4" extra={{ root: "w-full max-w-md" }} texts={{ error: "Sorry, this video no dey load." }} />
      </KitSection>
    </KitPage>
  );
}