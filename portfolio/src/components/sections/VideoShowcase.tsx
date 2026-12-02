"use client";

import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { useState } from "react";
import YouTubeFacade from "@/components/YouTubeFacade";

const videos = [
  {
    id: "_4fZ-thdHJA",
    title: "Heroes of Wami — Official Game Trailer",
    description: "Tactical Elemental Card Battler · Command 40 heroes across 5 elemental affinities and 5 tactical lanes in the arena of Wami.",
    badge: "Featured Game",
  },
  {
    id: "OLh5BEnl8R8",
    title: "AI Video Portfolio",
    description: "Created with AI-assisted video and visual storytelling tools.",
  },
  {
    id: "L1epm2q5HmU",
    title: "AI Video Portfolio",
    description: "Another AI-created story blending generated visuals and creative direction.",
  },
  {
    id: "MuH3xXxGtY8",
    title: "AI Video Portfolio",
    description: "An AI-assisted video experiment combining visual generation and storytelling.",
  },
  {
    id: "J2_OQA63ezU",
    title: "WamiSSO Showcase",
    description: "A fast-paced product showcase highlighting WamiSSO and its unified sign-on experience.",
  },
] as const;

export default function VideoShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeVideo = videos[activeIndex];
  const showVideo = (index: number) => setActiveIndex(index);

  const showPrevious = () => {
    showVideo((activeIndex - 1 + videos.length) % videos.length);
  };

  const showNext = () => {
    showVideo((activeIndex + 1) % videos.length);
  };

  return (
    <section
      id="video-showcase"
      data-theme="dark"
      className="relative overflow-hidden bg-primary-deep py-24 text-white sm:py-32"
    >
      <div className="pointer-events-none absolute inset-0 mesh-grid opacity-35" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-5">
        <div className="reveal-up flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass">
              Video portfolio &amp; Showcases
            </p>
            <h2 className="mt-3 font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
              Trailers, games &amp; AI stories
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
              Game trailers, product demos, and AI-made stories.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2">
            <a
              href="https://www.youtube.com/@dioamejaderendon1417"
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full border border-brass/40 px-5 py-3 text-sm font-semibold text-brass transition-colors hover:border-brass hover:bg-brass/10"
            >
              Visit my YouTube channel
              <ExternalLink className="size-4" aria-hidden />
            </a>
          </div>
        </div>

        <div className="reveal-up mt-10 flex flex-col gap-5 rounded-2xl border border-brass/25 bg-white/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h3 className="font-heading text-xl font-semibold text-white">
              My complete AI video collection
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/65">
              Every AI-generated video I&apos;ve made, in one place.
            </p>
          </div>
          <a
            href="https://wamivids.rendovations.com/creator/5/wammycoder"
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-brass/40 px-5 py-3 text-sm font-semibold text-brass transition-colors hover:border-brass hover:bg-brass/10"
          >
            View all videos on WamiVids
            <ExternalLink className="size-4" aria-hidden />
          </a>
        </div>

        <div className="reveal-scale mt-8 overflow-hidden rounded-[2rem] border border-white/12 bg-black shadow-[0_40px_90px_-45px_rgba(0,0,0,0.8)]">
          <div className="relative aspect-video">
            <YouTubeFacade
              key={activeVideo.id}
              videoId={activeVideo.id}
              title={activeVideo.title}
            />
          </div>

          <div className="flex flex-col gap-5 border-t border-white/10 bg-white/[0.04] px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <p className="font-heading text-base font-semibold text-white">
                    {activeVideo.title} · {String(activeIndex + 1).padStart(2, "0")}
                  </p>
                  {"badge" in activeVideo && activeVideo.badge ? (
                    <span className="rounded-full border border-brass/40 bg-brass/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brass">
                      {activeVideo.badge}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-white/55">{activeVideo.description}</p>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-white/50" aria-live="polite">
                  {activeIndex + 1} / {videos.length}
                </span>
                <button
                  type="button"
                  onClick={showPrevious}
                  disabled={videos.length < 2}
                  aria-label="Show previous video"
                  className="focus-ring inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-white/40 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  disabled={videos.length < 2}
                  aria-label="Show next video"
                  className="focus-ring inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-white/40 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              </div>
            </div>

            <div className="flex gap-2" aria-label="Choose a video">
              {videos.map((video, index) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => showVideo(index)}
                  aria-label={`Show video ${index + 1}: ${video.title}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                  className={`h-1.5 cursor-pointer rounded-full transition-all ${
                    index === activeIndex
                      ? "w-10 bg-brass"
                      : "w-5 bg-white/20 hover:bg-white/40"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
