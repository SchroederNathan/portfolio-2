"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon, SpotifyIcon } from "./ui/svg-icons";

interface MusicCardProps {
  trackId?: string;
  search?: string;
  spotifyTopTrack?: boolean;
}

interface TrackData {
  id: number;
  name: string;
  artist: string;
  album: string;
  artwork: string;
  preview_url: string;
  itunes_url: string;
}

const formatTime = (seconds: number): string => {
  if (isNaN(seconds) || !isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

const MusicCard = ({ trackId, search, spotifyTopTrack }: MusicCardProps) => {
  const [trackData, setTrackData] = useState<TrackData | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressContainerRef = useRef<HTMLDivElement | null>(null);
  const isScrubbingRef = useRef(false);
  const wasPlayingBeforeScrubRef = useRef(false);
  const lastDisplayedSecRef = useRef(-1);

  const setBarProgress = (ratio: number) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${clamped})`;
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchTrack = async () => {
      try {
        setIsLoading(true);
        setError(null);

        let url: string;
        if (spotifyTopTrack) {
          url = "/api/spotify/top-track";
        } else if (trackId) {
          url = `/api/itunes/track?id=${trackId}`;
        } else if (search) {
          url = `/api/itunes/track?search=${encodeURIComponent(search)}`;
        } else {
          throw new Error("Track ID or search query required");
        }

        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to fetch track");
        }

        const data = await response.json();
        setTrackData(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Failed to load track");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchTrack();
    return () => controller.abort();
  }, [trackId, search, spotifyTopTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    lastDisplayedSecRef.current = 0;
    setCurrentTime(0);
    setDuration(0);
    setBarProgress(0);

    const stopAnimation = () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };

    const updateProgress = () => {
      const el = audioRef.current;
      if (!el) return;

      if (isScrubbingRef.current) {
        animationFrameRef.current = requestAnimationFrame(updateProgress);
        return;
      }

      if (!el.paused && !el.ended) {
        const current = el.currentTime;
        const dur = el.duration;

        const wholeSec = Math.floor(current);
        if (wholeSec !== lastDisplayedSecRef.current) {
          lastDisplayedSecRef.current = wholeSec;
          setCurrentTime(wholeSec);
        }

        if (dur > 0 && !isNaN(dur) && isFinite(dur)) {
          setBarProgress(current / dur);
        }

        animationFrameRef.current = requestAnimationFrame(updateProgress);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      lastDisplayedSecRef.current = 0;
      setCurrentTime(0);
      setBarProgress(0);
      stopAnimation();
    };

    const handlePlay = () => {
      setIsPlaying(true);
      stopAnimation();
      updateProgress();
    };

    const handlePause = () => {
      setIsPlaying(false);
      stopAnimation();
      if (!isScrubbingRef.current && audio.duration > 0) {
        setBarProgress(audio.currentTime / audio.duration);
      }
    };

    const handleError = () => {
      setIsPlaying(false);
      stopAnimation();
    };

    const syncDuration = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
        if (audio.currentTime === 0 && !isScrubbingRef.current) {
          setBarProgress(0);
        }
      }
    };

    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("error", handleError);
    audio.addEventListener("loadedmetadata", syncDuration);
    audio.addEventListener("canplay", syncDuration);

    if (audio.readyState >= 1) {
      syncDuration();
    }

    return () => {
      stopAnimation();
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("loadedmetadata", syncDuration);
      audio.removeEventListener("canplay", syncDuration);
    };
  }, [trackData]);

  const scrubToClientX = (clientX: number) => {
    const audio = audioRef.current;
    const container = progressContainerRef.current;
    if (!audio || !container || !trackData?.preview_url || duration === 0)
      return;

    const { left, width } = container.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - left) / width));
    const newTime = ratio * duration;

    audio.currentTime = newTime;
    setBarProgress(ratio);

    const wholeSec = Math.floor(newTime);
    if (wholeSec !== lastDisplayedSecRef.current) {
      lastDisplayedSecRef.current = wholeSec;
      setCurrentTime(wholeSec);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons > 0 || isScrubbingRef.current) {
      scrubToClientX(e.clientX);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !trackData?.preview_url || duration === 0) return;

    isScrubbingRef.current = true;
    scrubToClientX(e.clientX);
    wasPlayingBeforeScrubRef.current = !audio.paused;

    if (wasPlayingBeforeScrubRef.current) {
      audio.pause();
    }

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerUp = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (duration > 0) {
      setBarProgress(audio.currentTime / duration);
    }

    isScrubbingRef.current = false;

    if (wasPlayingBeforeScrubRef.current) {
      audio.play().catch((err) => {
        console.error("Playback error:", err);
      });
    }
  };

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio || !trackData?.preview_url) {
      if (trackData?.itunes_url) {
        window.open(trackData.itunes_url, "_blank");
      }
      return;
    }

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch((err) => {
        console.error("Playback error:", err);
      });
    }
  };

  if (isLoading) {
    return (
      <div className="mb-8" id="music-card">
        {spotifyTopTrack && (
          <div className="flex items-center gap-2 mb-6 text-muted">
            <SpotifyIcon size={20} />
            <span className="text-sm leading-0">top played track this month</span>
          </div>
        )}
        <div className="flex flex-row items-center gap-4 pb-1">
          <div className="w-24 h-24 rounded-md bg-muted/20 animate-pulse shrink-0" />
          <div className="flex-1 flex flex-col gap-4">
            <div>
              <div className="h-5 w-40 bg-muted/20 rounded animate-pulse mb-2" />
              <div className="h-4 w-28 bg-muted/20 rounded animate-pulse" />
            </div>
            <div className="h-8 w-full bg-muted/10 rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !trackData) {
    return (
      <div className="mb-8 p-4 rounded-md">
        <p className="text-muted">{error || "Failed to load track"}</p>
      </div>
    );
  }

  return (
    <div className="group/music mb-8" id="music-card">
      {spotifyTopTrack && (
        <div className="flex items-center gap-2 mb-6 text-muted">
          <SpotifyIcon size={20} />
          <span className="text-sm leading-0 ">top played track this month</span>
        </div>
      )}
      <div className="flex flex-row items-center gap-4 relative pb-1">
        {/* Album Art */}
        <div className="relative">
          <div className="w-24 h-24 rounded-md overflow-hidden">
            <Image
              width={96}
              height={96}
              src={trackData.artwork}
              alt={`${trackData.name} by ${trackData.artist} — album art`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        {/* Track Info */}
        <div className="flex-1 min-w-0 flex flex-col gap-4 ">
          <div className="">
            <p className="text-lg text-foreground font-medium truncate  -mt-2 -mb-1">
              {trackData.name}
            </p>
            <p className="text-muted truncate">{trackData.artist}</p>
          </div>
          <div className="flex flex-row items-center gap-3">
            <button
              type="button"
              onClick={togglePlayback}
              className="bg-foreground rounded-full p-2 w-8 h-8 flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 active:scale-[0.96] transition-transform duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <PauseIcon size={24} className="text-background" />
              ) : (
                <PlayIcon size={24} className="text-background" />
              )}
            </button>
            {/* Progress Bar */}
            {trackData.preview_url && (
              <div className="group/progress flex-1 flex flex-col gap-1 -mb-2">
                <div
                  ref={progressContainerRef}
                  className="relative w-full cursor-pointer touch-none select-none py-2 -my-2"
                  onPointerMove={handlePointerMove}
                  onPointerDown={handlePointerDown}
                  onPointerUp={handlePointerUp}
                >
                  <div className="w-full h-[2px] group-hover/progress:h-[4px] transition-[height] duration-200 ease-out bg-muted/20 rounded-full overflow-hidden">
                    <div
                      ref={progressBarRef}
                      className="h-full w-full origin-left bg-foreground"
                      style={{ transform: "scaleX(0)" }}
                    />
                  </div>
                </div>
                <div className="flex flex-row items-center justify-between text-xs text-muted">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Hidden audio element */}
        {trackData.preview_url && (
          <audio
            ref={audioRef}
            src={trackData.preview_url}
            preload="metadata"
          />
        )}
      </div>
    </div>
  );
};

export default MusicCard;
