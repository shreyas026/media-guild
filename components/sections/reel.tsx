"use client";

import {
  ArrowUpRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { divisions } from "@/content/divisions";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Magnetic } from "@/components/ui/magnetic";
import { Reveal } from "@/components/ui/reveal";

// These cue points mirror the timeline in scripts/reel/reel.mjs.
const STREAM_START = 3.2;
const STREAM_LEN = 1.85;
const CONVERGE_START = STREAM_START + divisions.length * STREAM_LEN;
const LOGO_START = CONVERGE_START + 1.65;
const REEL_DURATION = 23;

const streams = divisions.map((division, index) => ({
  ...division,
  start: STREAM_START + index * STREAM_LEN,
}));

const cueSheet = [
  { time: 0, text: "REEL 00 / THE REVEAL / BRAND IDENT" },
  { time: 1.6, text: "MEDIA GUILD PRESENTS — REEL 00 / The Reveal" },
  ...streams.map((stream) => ({
    time: stream.start,
    text: `${stream.index} ${stream.title} — ${stream.line}`,
  })),
  { time: CONVERGE_START, text: "SEVEN STREAMS / ONE GUILD — the assembly" },
  {
    time: LOGO_START,
    text: "THE OFFICIAL MEDIA COLLECTIVE OF SIET — The story behind the story",
  },
  { time: 23, text: "End of ident" },
];

function formatClock(value: number) {
  if (!Number.isFinite(value) || value < 0) return "00:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatCue(value: number) {
  if (!Number.isFinite(value) || value < 0) return "00:00.0";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);
  const tenths = Math.floor((value - Math.floor(value)) * 10);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${tenths}`;
}

export function Reel() {
  const player = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(REEL_DURATION);
  const [fullscreen, setFullscreen] = useState(false);

  const progress = duration > 0 ? Math.min(1, time / duration) : 0;
  const activeIndex =
    time >= STREAM_START && time < STREAM_START + streams.length * STREAM_LEN
      ? Math.min(
          streams.length - 1,
          Math.floor((time - STREAM_START) / STREAM_LEN),
        )
      : -1;

  const startPlayback = useCallback(async (node: HTMLVideoElement) => {
    try {
      await node.play();
      return;
    } catch {
      // Some browsers refuse unmuted playback. Retry silently rather than
      // leaving a play button that appears to do nothing.
    }

    try {
      node.muted = true;
      setMuted(true);
      await node.play();
    } catch {
      // Playback is unavailable. The poster and controls stay usable.
    }
  }, []);

  const togglePlay = useCallback(async () => {
    const node = video.current;
    if (!node) return;

    if (node.paused || node.ended) {
      if (node.ended) {
        node.currentTime = 0;
        setTime(0);
      }
      setEnded(false);
      await startPlayback(node);
    } else {
      node.pause();
    }
  }, [startPlayback]);

  const playFrom = useCallback(
    async (start: number) => {
      const node = video.current;
      if (!node) return;

      node.currentTime = start;
      setTime(start);
      setEnded(false);
      await startPlayback(node);
    },
    [startPlayback],
  );

  const toggleMute = useCallback(() => {
    const node = video.current;
    if (!node) return;
    node.muted = !node.muted;
    setMuted(node.muted);
  }, []);

  const seek = useCallback((value: number) => {
    const node = video.current;
    if (!node) return;
    node.currentTime = value;
    setTime(value);
    if (value < node.duration) setEnded(false);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const node = player.current;
    if (!node) return;

    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore a rejected exit; the browser will keep the current state.
      }
      return;
    }

    if (node.requestFullscreen) {
      try {
        await node.requestFullscreen();
      } catch {
        // Fall through to the iOS video fallback below.
      }
      return;
    }

    const legacy = video.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    legacy?.webkitEnterFullscreen?.();
  }, []);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.target !== event.currentTarget) return;
      const key = event.key.toLowerCase();

      if (key === " " || key === "k") {
        event.preventDefault();
        void togglePlay();
        return;
      }

      if (key === "m") {
        event.preventDefault();
        toggleMute();
        return;
      }

      if (key === "f") {
        event.preventDefault();
        void toggleFullscreen();
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const delta = event.key === "ArrowRight" ? 5 : -5;
        const next = Math.min(duration, Math.max(0, (video.current?.currentTime ?? 0) + delta));
        seek(next);
      }
    },
    [duration, seek, toggleFullscreen, toggleMute, togglePlay],
  );

  useEffect(() => {
    const onFullscreenChange = () =>
      setFullscreen(Boolean(document.fullscreenElement));

    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    const node = video.current;
    if (!node) return;

    const onBegin = () => setFullscreen(true);
    const onEnd = () => setFullscreen(false);

    node.addEventListener("webkitbeginfullscreen", onBegin);
    node.addEventListener("webkitendfullscreen", onEnd);

    return () => {
      node.removeEventListener("webkitbeginfullscreen", onBegin);
      node.removeEventListener("webkitendfullscreen", onEnd);
    };
  }, []);

  useEffect(() => {
    const node = player.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && !document.fullscreenElement) {
          video.current?.pause();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const overlayLabel = ended
    ? "Replay Reel 00"
    : started
      ? "Resume Reel 00"
      : "Play Reel 00";

  return (
    <section
      id="reel"
      aria-labelledby="reel-title"
      className="relative overflow-hidden bg-ink-deep"
    >
      <span
        aria-hidden
        className="display pointer-events-none absolute -right-6 top-16 select-none text-[24vw] leading-none text-bone/[0.025] md:top-10"
      >
        00
      </span>

      <div className="shell-wide relative pt-16 md:pt-24">
        <div className="hairline" />
        <div className="flex flex-wrap items-start justify-between gap-4 pt-5">
          <p className="label flex items-center gap-4">
            <span className="text-crimson">Interval</span>
            <span>Reel 00 — The Reveal</span>
          </p>
          <p className="label text-smoke-dim">
            Brand ident / 23 sec / 24 fps
          </p>
        </div>

        <div className="grid gap-8 pb-12 pt-12 lg:grid-cols-12 lg:items-end lg:pb-16 lg:pt-16">
          <Reveal className="lg:col-span-8">
            <h2
              id="reel-title"
              className="display text-[clamp(3rem,8.6vw,8.25rem)] leading-[0.82] text-bone"
            >
              Seven streams.
              <br />
              <span className="text-stroke">One signal.</span>
            </h2>
          </Reveal>

          <Reveal className="lg:col-span-4" delay={0.1}>
            <p className="editorial text-[clamp(1.45rem,2.4vw,2rem)] leading-[1.15] text-bone">
              Before chapter one, a 23-second pass through all seven domains
              — resolved into the official mark.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-smoke-dim">
              No dialogue. Original score. Sound on by default.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[120rem]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-[radial-gradient(60%_80%_at_50%_100%,rgba(204,52,51,0.09),transparent_70%)]"
        />

        <div
          ref={player}
          data-reel-player
          className="relative border-y border-bone/10 bg-[#070a10]"
        >
          <div className="reel-frame group/frame relative aspect-video w-full overflow-hidden bg-black">
            <video
              ref={video}
              className="absolute inset-0 h-full w-full cursor-pointer object-cover"
              src="/media/reel/reel-00-1080.mp4"
              poster="/media/reel/reel-00-poster.jpg"
              preload="none"
              playsInline
              aria-label="Reel 00 — The Reveal, a 23-second brand ident by Media Guild across its seven official domains."
              aria-describedby="reel-description"
              onClick={togglePlay}
              onLoadedMetadata={(event) => {
                const value = event.currentTarget.duration;
                if (Number.isFinite(value)) setDuration(value);
              }}
              onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
              onPlay={() => {
                setStarted(true);
                setPlaying(true);
                setEnded(false);
              }}
              onPause={() => setPlaying(false)}
              onEnded={() => {
                setPlaying(false);
                setEnded(true);
              }}
              onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
            />

            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-ink/35"
            />

            <button
              type="button"
              onClick={togglePlay}
              aria-label={overlayLabel}
              tabIndex={playing ? -1 : 0}
              aria-hidden={playing || undefined}
              inert={playing || undefined}
              className={cn(
                "group absolute inset-0 z-20 flex items-end justify-start bg-gradient-to-t from-ink/70 via-ink/5 to-transparent p-4 text-left transition-colors duration-500 hover:from-ink/60 md:p-8",
                playing && "pointer-events-none opacity-0",
              )}
            >
              <span className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-bone/40 bg-ink/35 text-bone backdrop-blur-sm transition-all duration-500 group-hover:scale-105 group-hover:border-crimson group-hover:bg-crimson md:h-16 md:w-16">
                  {ended ? (
                    <RotateCcw className="h-5 w-5 md:h-6 md:w-6" />
                  ) : (
                    <Play className="ml-0.5 h-5 w-5 fill-current md:h-6 md:w-6" />
                  )}
                </span>
                <span className="flex flex-col gap-1.5">
                  <span className="label text-bone">{overlayLabel}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-smoke/80">
                    00:23 / {muted ? "muted" : "sound on"}
                  </span>
                </span>
              </span>
            </button>

            <div
              aria-hidden
              className="pointer-events-none absolute inset-4 z-10 hidden md:block"
            >
              <span className="absolute left-0 top-0 h-8 w-px bg-bone/25" />
              <span className="absolute left-0 top-0 h-px w-8 bg-bone/25" />
              <span className="absolute right-0 top-0 h-8 w-px bg-bone/25" />
              <span className="absolute right-0 top-0 h-px w-8 bg-bone/25" />
              <span className="absolute bottom-0 left-0 h-8 w-px bg-bone/25" />
              <span className="absolute bottom-0 left-0 h-px w-8 bg-bone/25" />
              <span className="absolute bottom-0 right-0 h-8 w-px bg-bone/25" />
              <span className="absolute bottom-0 right-0 h-px w-8 bg-bone/25" />
            </div>
          </div>

          <div
            className="reel-deck relative z-30 border-t border-bone/10 bg-[#070a10]"
            tabIndex={0}
            role="group"
            aria-label="Reel 00 controls. Press space to play or pause, M to mute, F for fullscreen, arrow keys to seek."
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-2.5 px-3 py-3 md:gap-4 md:px-5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "Pause Reel 00" : overlayLabel}
                className="flex h-9 w-9 shrink-0 items-center justify-center text-bone transition-colors hover:text-crimson"
              >
                {playing ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current" />
                )}
              </button>

              <span className="shrink-0 font-mono text-[10px] tabular-nums tracking-[0.12em] text-bone">
                {formatClock(time)}
              </span>
              <span className="label hidden shrink-0 text-smoke-dim sm:inline">
                / {formatClock(duration)}
              </span>

              <div className="relative flex h-8 flex-1 items-center focus-within:outline focus-within:outline-1 focus-within:outline-offset-4 focus-within:outline-crimson">
                <div className="h-px w-full bg-bone/20">
                  <div
                    className="h-full bg-crimson"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
                <span
                  aria-hidden
                  className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bone shadow-[0_0_12px_rgba(204,52,51,0.65)]"
                  style={{ left: `${progress * 100}%` }}
                />
                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={0.01}
                  value={time}
                  onChange={(event) => seek(Number(event.target.value))}
                  aria-label="Seek Reel 00"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute Reel 00" : "Mute Reel 00"}
                className="flex h-9 w-9 shrink-0 items-center justify-center text-bone transition-colors hover:text-crimson"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={
                  fullscreen ? "Exit fullscreen" : "Play Reel 00 fullscreen"
                }
                className="flex h-9 w-9 shrink-0 items-center justify-center text-bone transition-colors hover:text-crimson"
              >
                {fullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-bone/[0.06] px-4 py-2 md:px-5">
              <span className="label text-smoke-dim">
                Reel 00 / The Reveal
              </span>
              <span className="label hidden text-smoke-dim md:inline">
                Original score / no dialogue
              </span>
              <span className="label text-smoke-dim">24 fps</span>
            </div>
          </div>
        </div>
      </div>

      <div className="shell-wide relative pb-20 pt-10 md:pb-28 md:pt-14">
        <div className="grid gap-10 border-t border-bone/15 pt-8 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-4">
            <p className="label text-crimson">The ident</p>
            <p className="editorial mt-5 text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.12] text-bone">
              One mark, arrived at seven different ways.
            </p>
            <p
              id="reel-description"
              className="mt-5 max-w-[40ch] text-sm leading-relaxed text-smoke"
            >
              Reel 00 moves through all seven Guild domains — photography,
              videography, video editing, hosting, direction, VFX &amp; motion
              graphics, and graphic design — then collapses the seven frames
              into the official lockup.
            </p>
            <p className="mt-6 border-l border-crimson/70 pl-4 text-xs leading-relaxed text-smoke-dim">
              Art direction note: the stream images are illustrative. This
              ident does not depict a specific event, member or screening.
            </p>
            <Magnetic className="mt-8">
              <a
                href={site.social.youtube}
                target="_blank"
                rel="noreferrer"
                className="link-underline label text-bone hover:text-crimson"
              >
                More Guild films on YouTube
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </Magnetic>
          </Reveal>

          <Reveal className="lg:col-span-7 lg:col-start-6" delay={0.1}>
            <div className="flex items-baseline justify-between gap-4">
              <p className="label whitespace-nowrap">
                Seven streams / one guild
              </p>
              <p className="label shrink-0 text-smoke-dim">
                <span className="sm:hidden">Jump</span>
                <span className="hidden sm:inline">Select to jump</span>
              </p>
            </div>

            <ol className="mt-5 border-t border-bone/15">
              {streams.map((stream, index) => {
                const active = activeIndex === index;

                return (
                  <li key={stream.slug}>
                    <button
                      type="button"
                      onClick={() => void playFrom(stream.start)}
                      className={cn(
                        "group grid w-full grid-cols-[2.25rem_1fr_auto] items-baseline gap-4 border-b border-bone/10 py-4 text-left transition-colors duration-300 md:grid-cols-[2.5rem_1fr_auto] md:gap-6",
                        active ? "bg-crimson/[0.06]" : "hover:bg-bone/[0.03]",
                      )}
                      aria-label={`Play from ${formatClock(stream.start)}: ${stream.title}`}
                    >
                      <span
                        className={cn(
                          "label pt-1 transition-colors",
                          active
                            ? "text-crimson"
                            : "text-smoke-dim group-hover:text-crimson",
                        )}
                      >
                        {stream.index}
                      </span>

                      <span className="min-w-0">
                        <span
                          className={cn(
                            "display block truncate text-[clamp(1.35rem,2.4vw,2rem)] leading-none transition-colors",
                            active
                              ? "text-crimson"
                              : "text-bone group-hover:text-crimson",
                          )}
                        >
                          {stream.title}
                        </span>
                        <span className="mt-1.5 block text-xs leading-relaxed text-smoke-dim">
                          {stream.line}
                        </span>
                      </span>

                      <span className="flex items-center gap-3">
                        <Play
                          className={cn(
                            "hidden h-3 w-3 transition-opacity sm:block",
                            active
                              ? "fill-crimson text-crimson opacity-100"
                              : "fill-bone text-bone opacity-0 group-hover:opacity-100",
                          )}
                        />
                        <span
                          className={cn(
                            "label transition-colors",
                            active
                              ? "text-crimson"
                              : "text-smoke-dim group-hover:text-bone",
                          )}
                        >
                          {formatClock(stream.start)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </Reveal>
        </div>

        <details className="group mt-12 border-t border-bone/15 md:mt-16">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
            <span className="label text-bone">On-screen text &amp; cue sheet</span>
            <span className="label text-smoke-dim transition-colors group-hover:text-bone">
              <span className="group-open:hidden">Open</span>
              <span className="hidden group-open:inline">Close</span>
            </span>
          </summary>

          <div className="grid gap-8 pb-8 lg:grid-cols-12">
            <p className="text-xs leading-relaxed text-smoke-dim lg:col-span-4">
              The ident has no dialogue. The score is an original synthesized
              cue. Text appears on screen at the cue points below.
            </p>

            <ol className="lg:col-span-7 lg:col-start-6">
              {cueSheet.map((cue) => (
                <li
                  key={`${cue.time}-${cue.text}`}
                  className="grid grid-cols-[4.5rem_1fr] gap-4 border-b border-bone/10 py-3 font-mono text-[11px] leading-relaxed md:grid-cols-[5.5rem_1fr]"
                >
                  <span className="tabular-nums text-crimson">
                    {formatCue(cue.time)}
                  </span>
                  <span className="text-smoke">{cue.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </details>
      </div>
    </section>
  );
}
