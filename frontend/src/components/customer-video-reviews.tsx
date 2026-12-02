"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

import type { CustomerVideoReview } from "@/lib/types";

function getInstagramEmbedUrl(url: string): string | null {
  const match = url.match(/instagram\.com\/(reel|p|tv)\/([A-Za-z0-9_-]+)/);
  if (!match) return null;
  return `https://www.instagram.com/${match[1]}/${match[2]}/embed/`;
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

interface ReviewVideoPlayerProps {
  src: string;
  poster?: string;
  title: string;
  playerId: string;
  activePlayingId: string | null;
  onActivatePlay: (id: string) => void;
  defaultMuted?: boolean;
  autoPlay?: boolean;
  wrapperClassName?: string;
  onOpenLightbox?: () => void;
}

function ReviewVideoPlayer({
  src,
  poster,
  title,
  playerId,
  activePlayingId,
  onActivatePlay,
  defaultMuted = true,
  autoPlay = false,
  wrapperClassName = "aspect-[9/16] w-full",
  onOpenLightbox,
}: ReviewVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(defaultMuted);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const onFsChange = () => {
      const container = containerRef.current;
      const video = videoRef.current;
      setIsFullscreen(
        Boolean(
          document.fullscreenElement &&
            (document.fullscreenElement === container ||
              document.fullscreenElement === video)
        )
      );
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (activePlayingId !== playerId && isPlaying && videoRef.current) {
      videoRef.current.pause();
    }
  }, [activePlayingId, isPlaying, playerId]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = defaultMuted;
    setIsMuted(defaultMuted);
    if (autoPlay) {
      onActivatePlay(playerId);
      video.play().catch(() => {
        video.muted = true;
        setIsMuted(true);
        video.play().catch(() => {});
      });
    }
  }, [src, autoPlay, defaultMuted, onActivatePlay, playerId]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      onActivatePlay(playerId);
      video.play().catch(() => {
        video.muted = true;
        setIsMuted(true);
        video.play().catch(() => {});
      });
    } else {
      video.pause();
    }
  }, [onActivatePlay, playerId]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    const video = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!container) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (container.requestFullscreen) {
        await container.requestFullscreen();
      } else if (video?.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    } catch {
      // Ignore fullscreen rejection if user gesture was interrupted.
    }
  }, []);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const nextTime = Number(e.target.value);
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-black select-none ${wrapperClassName}`}
      onClick={togglePlay}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster || undefined}
        playsInline
        loop
        muted={isMuted}
        preload="metadata"
        aria-label={title}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={() => {
          if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
        }}
        onLoadedMetadata={() => {
          if (videoRef.current) setDuration(videoRef.current.duration || 0);
        }}
        onDurationChange={() => {
          if (videoRef.current) setDuration(videoRef.current.duration || 0);
        }}
        className="h-full w-full cursor-pointer object-cover"
      />

      {/* Top quick buttons (Mute/Unmute + Lightbox) */}
      <div
        className="absolute right-3 top-3 z-20 flex items-center gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label={isMuted ? "Unmute video" : "Mute video"}
          title={isMuted ? "Unmute" : "Mute"}
          onClick={toggleMute}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-sm transition-colors hover:bg-[#c8963e] cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </button>

        {onOpenLightbox && (
          <button
            type="button"
            aria-label="Open in Fancybox"
            title="Expand video"
            onClick={onOpenLightbox}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-sm transition-colors hover:bg-[#c8963e] cursor-pointer"
          >
            <Expand className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Center Play Overlay when paused */}
      {!isPlaying && (
        <button
          type="button"
          aria-label="Play video"
          onClick={(e) => {
            e.stopPropagation();
            togglePlay();
          }}
          className="absolute left-1/2 top-1/2 z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#c8963e]/70 bg-black/70 text-white shadow-xl backdrop-blur-sm transition-transform duration-200 hover:scale-110 hover:bg-[#c8963e] cursor-pointer"
        >
          <Play className="ml-0.5 h-6 w-6 fill-current" />
        </button>
      )}

      {/* Bottom Controls: Play/Pause, Seekbar, Time, Mute/Unmute, Native Fullscreen */}
      <div
        className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-3 pt-8 transition-opacity duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.1}
          value={Math.min(currentTime, duration || 100)}
          onChange={handleSeek}
          aria-label="Seek video"
          className="mb-2 h-1 w-full cursor-pointer accent-[#c8963e]"
        />
        <div className="flex items-center justify-between gap-2 text-xs text-white">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={isPlaying ? "Pause video" : "Play video"}
              onClick={togglePlay}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 hover:bg-[#c8963e] transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
              )}
            </button>
            <button
              type="button"
              aria-label={isMuted ? "Unmute video" : "Mute video"}
              onClick={toggleMute}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 hover:bg-[#c8963e] transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
            </button>
            <span className="font-mono text-[11px] text-white/85">
              {formatDuration(currentTime)} / {formatDuration(duration)}
            </span>
          </div>

          <button
            type="button"
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            onClick={toggleFullscreen}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 hover:bg-[#c8963e] transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CustomerVideoReviews({
  videos,
}: {
  videos: CustomerVideoReview[];
}) {
  const validVideos = (videos || []).filter(
    (v) =>
      Boolean(v.video_url) || Boolean(getInstagramEmbedUrl(v.instagram_url || ""))
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [activePlayingId, setActivePlayingId] = useState<string | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(validVideos.length > 1);

  const updateScrollButtons = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [updateScrollButtons, validVideos.length]);

  const scrollSlider = useCallback((direction: "prev" | "next") => {
    const el = sliderRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 20 : el.clientWidth * 0.8;
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  }, []);

  const handleOpenLightbox = useCallback((idx: number) => {
    setActivePlayingId(`lightbox-${idx}`);
    setActiveIndex(idx);
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
        setActivePlayingId(null);
      }
      if (e.key === "ArrowRight") {
        setActiveIndex((i) => {
          const next = i === null ? null : (i + 1) % validVideos.length;
          if (next !== null) setActivePlayingId(`lightbox-${next}`);
          return next;
        });
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((i) => {
          const prev =
            i === null
              ? null
              : (i - 1 + validVideos.length) % validVideos.length;
          if (prev !== null) setActivePlayingId(`lightbox-${prev}`);
          return prev;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, validVideos.length]);

  if (validVideos.length === 0) return null;

  const activeVideo = activeIndex !== null ? validVideos[activeIndex] : null;
  const activeEmbedUrl = activeVideo?.instagram_url
    ? getInstagramEmbedUrl(activeVideo.instagram_url)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 pt-4 border-t border-neutral-200">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#c8963e]">
            Customer Stories
          </p>
          <h3 className="mt-0.5 text-xl sm:text-2xl font-bold text-[#141414]">
            Customer Video{" "}
            <span className="font-serif italic text-[#c8963e]">Reviews</span>
          </h3>
        </div>

        {validVideos.length > 1 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Previous video reviews"
              disabled={!canScrollLeft}
              onClick={() => scrollSlider("prev")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 bg-white text-[#141414] shadow-sm transition-colors hover:border-[#c8963e] hover:bg-[#c8963e] hover:text-white disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next video reviews"
              disabled={!canScrollRight}
              onClick={() => scrollSlider("next")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 bg-white text-[#141414] shadow-sm transition-colors hover:border-[#c8963e] hover:bg-[#c8963e] hover:text-white disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={sliderRef}
        onScroll={updateScrollButtons}
        className="flex flex-nowrap gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {validVideos.map((vid, idx) => {
          const embedUrl = vid.instagram_url
            ? getInstagramEmbedUrl(vid.instagram_url)
            : null;

          return (
            <div
              key={vid.id}
              className="group relative w-[84%] sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)] shrink-0 snap-start overflow-hidden rounded-2xl border border-neutral-200 bg-black shadow-sm transition-colors hover:border-[#c8963e]"
            >
              {vid.video_url ? (
                <ReviewVideoPlayer
                  src={vid.video_url}
                  poster={
                    vid.thumbnail_url &&
                    !vid.thumbnail_url.startsWith("/images/")
                      ? vid.thumbnail_url
                      : undefined
                  }
                  title={vid.title}
                  playerId={`card-${vid.id}`}
                  activePlayingId={activePlayingId}
                  onActivatePlay={setActivePlayingId}
                  defaultMuted
                  wrapperClassName="aspect-[4/5] w-full"
                  onOpenLightbox={() => handleOpenLightbox(idx)}
                />
              ) : embedUrl ? (
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-black">
                  <button
                    type="button"
                    aria-label="Open in Fancybox"
                    onClick={() => handleOpenLightbox(idx)}
                    className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-[#c8963e] cursor-pointer"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                  <iframe
                    src={embedUrl}
                    title={vid.title}
                    scrolling="no"
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                    className="pointer-events-auto absolute -top-[55px] -left-[1px] h-[calc(100%+260px)] w-[calc(100%+2px)] border-0 bg-black"
                    loading="lazy"
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Fancybox Lightbox */}
      {activeVideo && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => {
            setActiveIndex(null);
            setActivePlayingId(null);
          }}
        >
          <button
            type="button"
            aria-label="Close video"
            onClick={() => {
              setActiveIndex(null);
              setActivePlayingId(null);
            }}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#c8963e] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {validVideos.length > 1 && (
            <button
              type="button"
              aria-label="Previous video"
              onClick={(e) => {
                e.stopPropagation();
                const prev =
                  (activeIndex - 1 + validVideos.length) % validVideos.length;
                handleOpenLightbox(prev);
              }}
              className="absolute left-3 sm:left-8 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#c8963e] cursor-pointer"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          <div
            className="relative w-[min(90vw,calc(85vh*0.8),420px)] overflow-hidden rounded-2xl border-2 border-[#c8963e]/60 bg-black shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {activeVideo.video_url ? (
              <ReviewVideoPlayer
                key={activeVideo.video_url}
                src={activeVideo.video_url}
                poster={
                  activeVideo.thumbnail_url &&
                  !activeVideo.thumbnail_url.startsWith("/images/")
                    ? activeVideo.thumbnail_url
                    : undefined
                }
                title={activeVideo.title}
                playerId={`lightbox-${activeIndex}`}
                activePlayingId={activePlayingId}
                onActivatePlay={setActivePlayingId}
                defaultMuted={false}
                autoPlay
                wrapperClassName="aspect-[9/16] max-h-[85vh] w-full"
              />
            ) : activeEmbedUrl ? (
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-black">
                <iframe
                  key={activeEmbedUrl}
                  src={activeEmbedUrl}
                  title={activeVideo.title}
                  scrolling="no"
                  sandbox="allow-scripts allow-same-origin allow-presentation"
                  className="pointer-events-auto absolute -top-[55px] -left-[1px] h-[calc(100%+260px)] w-[calc(100%+2px)] border-0 bg-black"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              </div>
            ) : null}
          </div>

          {validVideos.length > 1 && (
            <button
              type="button"
              aria-label="Next video"
              onClick={(e) => {
                e.stopPropagation();
                const next = (activeIndex + 1) % validVideos.length;
                handleOpenLightbox(next);
              }}
              className="absolute right-3 sm:right-8 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#c8963e] cursor-pointer"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
