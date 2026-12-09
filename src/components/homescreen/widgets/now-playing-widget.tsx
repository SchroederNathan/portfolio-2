"use client";

import { PauseIcon, PlayIcon } from "@/components/ui/svg-icons";
import { useHomeScreen } from "@/context/homescreen-context";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface TrackData {
  name: string;
  artist: string;
  artwork: string;
  preview_url: string;
}

export default function NowPlayingWidget() {
  const { launchApp, tap } = useHomeScreen();
  const [track, setTrack] = useState<TrackData | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/spotify/top-track", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.name && !data?.unavailable) setTrack(data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    tap();
    const audio = audioRef.current;
    if (!audio || !track?.preview_url) {
      launchApp("music-dock");
      return;
    }
    if (isPlaying) audio.pause();
    else void audio.play().catch(() => {});
  };

  if (!track) {
    return (
      <button
        type="button"
        className="ios-widget flex h-full w-full flex-col justify-end text-left"
        onClick={() => launchApp("music-dock")}
      >
        <p className="ios-widget-muted text-xs font-medium">Now Playing</p>
        <p className="ios-widget-muted mt-1 text-sm">Spotify unavailable</p>
      </button>
    );
  }

  return (
    <div className="ios-widget relative h-full w-full overflow-hidden">
      <div className="absolute inset-0 opacity-40" aria-hidden>
        <Image src={track.artwork} alt="" fill className="scale-110 object-cover blur-xl" sizes="200px" />
      </div>
      <button
        type="button"
        className="relative z-0 flex h-full w-full flex-col justify-between p-3 pt-3 text-left"
        onClick={() => launchApp("music-dock")}
      >
        <p className="ios-widget-muted text-[10px] font-semibold uppercase tracking-wider">
          Now Playing
        </p>
        <h3 className="sr-only">{track.name}</h3>
      </button>
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end gap-2">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md shadow-md">
          <Image src={track.artwork} alt="" fill sizes="44px" className="object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{track.name}</p>
          <p className="ios-widget-muted truncate text-xs">{track.artist}</p>
        </div>
      </div>
      <button
        type="button"
        className="absolute bottom-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-black"
        onClick={togglePlay}
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
      </button>
      {track.preview_url && (
        <audio
          ref={audioRef}
          src={track.preview_url}
          preload="none"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      )}
    </div>
  );
}