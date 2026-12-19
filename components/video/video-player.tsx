"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { Video } from "@/lib/content/types";
import { cn } from "@/lib/utils";

interface VideoPlayerProps {
  video: Video;
  /** Shown before the click when the video has no poster of its own. */
  fallback: ReactNode;
  className?: string;
}

/**
 * Nothing is asked of YouTube before the click, not even a thumbnail. Posters
 * come from our own storage. Give the parent a fixed shape.
 */
export function VideoPlayer({ video, fallback, className }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const frame = cn("absolute inset-0 size-full bg-ink", className);

  if (playing && video.youtubeId) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
        title={video.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className={frame}
      />
    );
  }
  if (playing && video.src) return <video src={video.src} controls autoPlay playsInline className={cn(frame, "object-contain")} />;
  return (
    <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${video.title}`} className={cn(frame, "group overflow-hidden")}>
      {video.poster ? <Image src={video.poster} alt="" fill sizes="(min-width: 1024px) 720px, 100vw" className="object-cover" /> : fallback}
      <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold text-ink transition-colors group-hover:bg-gold-light">
        <Play className="ml-1 size-6 fill-current" aria-hidden />
      </span>
    </button>
  );
}
