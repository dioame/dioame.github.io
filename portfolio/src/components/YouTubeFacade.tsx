"use client";

import { Play } from "lucide-react";
import { useState } from "react";

/**
 * Lightweight YouTube embed: shows the thumbnail and only loads the
 * (heavy) YouTube player iframe after the visitor clicks play.
 */
export default function YouTubeFacade({
  videoId,
  title,
}: {
  videoId: string;
  title: string;
}) {
  const [active, setActive] = useState(false);

  if (active) {
    return (
      <iframe
        className="absolute inset-0 size-full"
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActive(true)}
      aria-label={`Play video: ${title}`}
      className="group absolute inset-0 size-full cursor-pointer focus-ring"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
      <span className="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/15" />
      <span className="absolute left-1/2 top-1/2 inline-flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brass text-primary-deep shadow-lg transition-transform group-hover:scale-110">
        <Play className="ml-1 size-7 fill-current" aria-hidden />
      </span>
    </button>
  );
}
