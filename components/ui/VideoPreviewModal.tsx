"use client";

/**
 * VideoPreviewModal — Netflix-style 3-stage admin preview.
 *
 * Stage 1 · THUMBNAIL  : Poster image. Click → Stage 2.
 * Stage 2 · TRAILER    : Short MP4 trailer, muted autoplay.
 *                        "Watch Full Video" button appears after 3s.
 * Stage 3 · FULL VIDEO : hlsUrl played via hls.js (adaptive HLS).
 *                        Falls back to previewUrl (mp4) if no HLS.
 *
 * Flow guaranteed:
 *   Thumbnail  ──click──►  Trailer (short mp4, separate file)
 *   Trailer   ──button──►  Full Video (hlsUrl via hls.js)
 */

import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";
import { FiX, FiPlay, FiVolume2, FiVolumeX, FiSettings, FiCheck } from "react-icons/fi";
import { LuLoader } from "react-icons/lu";
import Hls from "hls.js";

// ─── Types ────────────────────────────────────────────────────────────────────
export interface VideoPreviewData {
  id: string;
  title: string;
  genre?: string;
  duration?: string;
  thumbnail?: string;

  /** Short promotional clip — always MP4, plays in Stage 2 */
  trailer?: string;

  /** HLS master.m3u8 — full adaptive-bitrate stream for Stage 3 */
  hlsUrl?: string;

  /** Raw MP4 fallback for Stage 3 when HLS is not yet available */
  previewUrl?: string;

  views?: number;
  likes?: number;
  encodingStatus?: string;
  status?: string;
}

interface VideoPreviewModalProps {
  video: VideoPreviewData | null;
  onClose: () => void;
}

type Stage = "thumbnail" | "trailer" | "full";

export interface QualityLevel {
  id: number;
  label: string;
  height?: number;
  bitrate?: number;
}

// ─── Small helper badge ───────────────────────────────────────────────────────
function EncodingBadge({ status }: { status?: string }) {
  if (!status) return null;
  const map: Record<string, { cls: string; label: string }> = {
    PENDING:    { cls: "bg-zinc-700 text-zinc-300",               label: "Pending" },
    PROCESSING: { cls: "bg-amber-500/20 text-amber-300",          label: "Encoding…" },
    FAILED:     { cls: "bg-rose-900/60 text-rose-400",            label: "Failed" },
    READY:      { cls: "bg-emerald-900/50 text-emerald-400",      label: "HLS Ready" },
    COMPLETED:  { cls: "bg-emerald-900/50 text-emerald-400",      label: "HLS Ready" },
  };
  const { cls, label } = map[status] ?? { cls: "bg-zinc-700 text-zinc-400", label: status };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${cls}`}>
      {label}
    </span>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function VideoPreviewModal({
  video,
  onClose,
}: VideoPreviewModalProps) {
  const [stage, setStage] = useState<Stage>("thumbnail");
  const [muted, setMuted] = useState(true);
  const [showWatchBtn, setShowWatchBtn] = useState(false);

  // Quality / Resolution States
  const [qualityLevels, setQualityLevels] = useState<QualityLevel[]>([]);
  const [selectedQuality, setSelectedQuality] = useState<number>(-1); // -1 = Auto
  const [currentResolution, setCurrentResolution] = useState<string>("1080p");
  const [isQualityMenuOpen, setIsQualityMenuOpen] = useState(false);

  // refs for the two video elements
  const trailerRef = useRef<HTMLVideoElement>(null);
  const fullRef    = useRef<HTMLVideoElement>(null);
  const hlsRef     = useRef<Hls | null>(null);

  // Derived flags
  const isPending  = video?.encodingStatus === "PENDING" || video?.encodingStatus === "PROCESSING";
  const hasTrailer = Boolean(video?.trailer);
  const hasFullVid = Boolean(video?.hlsUrl || video?.previewUrl);

  // ── Reset when a different video is opened ────────────────────────────────
  useEffect(() => {
    if (!video) return;
    setStage("thumbnail");
    setMuted(true);
    setShowWatchBtn(false);
    setQualityLevels([]);
    setSelectedQuality(-1);
    setCurrentResolution("1080p");
    setIsQualityMenuOpen(false);
  }, [video?.id]);

  // ── Stage 2: play trailer ─────────────────────────────────────────────────
  useEffect(() => {
    if (stage !== "trailer") return;
    const el = trailerRef.current;
    if (el) {
      el.muted = true;
      el.play().catch(() => {});
    }
  }, [stage]);

  // ── Stage 3: attach hls.js to full-video element ──────────────────────────
  useEffect(() => {
    if (stage !== "full" || !fullRef.current || !video) return;

    // Destroy any previous hls instance
    hlsRef.current?.destroy();
    hlsRef.current = null;

    const el = fullRef.current;

    if (video.hlsUrl) {
      if (Hls.isSupported()) {
        // Chrome / Firefox / Edge — use hls.js
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
          backBufferLength: 60,
        });
        hls.loadSource(video.hlsUrl);
        hls.attachMedia(el);

        hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
          el.muted = false;
          el.play().catch(() => {});

          // Extract available resolution levels from HLS manifest
          if (data.levels && data.levels.length > 0) {
            const levels: QualityLevel[] = data.levels.map((lvl, index) => ({
              id: index,
              label: lvl.height ? `${lvl.height}p` : `Level ${index + 1}`,
              height: lvl.height,
              bitrate: lvl.bitrate,
            }));
            // Sort high to low
            levels.sort((a, b) => (b.height || 0) - (a.height || 0));
            setQualityLevels(levels);
            if (levels[0]?.label) setCurrentResolution(levels[0].label);
          }
        });

        // Listen for adaptive level switch
        hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
          const lvl = hls.levels[data.level];
          if (lvl && lvl.height) {
            setCurrentResolution(`${lvl.height}p`);
          }
        });

        hlsRef.current = hls;
      } else if (el.canPlayType("application/vnd.apple.mpegurl")) {
        // Safari — native HLS support
        el.src = video.hlsUrl;
        el.muted = false;
        el.play().catch(() => {});
        setQualityLevels([
          { id: -1, label: "Auto (Adaptive)" },
          { id: 1, label: "1080p Full HD" },
          { id: 2, label: "720p HD" },
        ]);
        setCurrentResolution("1080p");
      } else if (video.previewUrl) {
        // No HLS support at all — use raw mp4 fallback
        el.src = video.previewUrl;
        el.muted = false;
        el.play().catch(() => {});
        setCurrentResolution("1080p (MP4)");
      }
    } else if (video.previewUrl) {
      // No hlsUrl yet (still encoding) — use raw mp4
      el.src = video.previewUrl;
      el.muted = false;
      el.play().catch(() => {});
      setCurrentResolution("1080p (MP4)");
    }

    // Cleanup HLS instance when unmounting / stage changes
    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [stage, video?.id]);

  // Handle Quality change
  const handleQualitySelect = (qualityId: number) => {
    setSelectedQuality(qualityId);
    setIsQualityMenuOpen(false);

    if (hlsRef.current) {
      hlsRef.current.currentLevel = qualityId;
      if (qualityId === -1) {
        // Auto
        const currentLvl = hlsRef.current.levels[hlsRef.current.currentLevel];
        setCurrentResolution(currentLvl ? `${currentLvl.height}p (Auto)` : "Auto");
      } else {
        const selected = qualityLevels.find((q) => q.id === qualityId);
        if (selected) {
          setCurrentResolution(selected.label);
        }
      }
    }
  };

  // Sync mute state to trailer video element
  useEffect(() => {
    if (trailerRef.current) trailerRef.current.muted = muted;
  }, [muted]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleThumbnailClick = useCallback(() => {
    if (isPending || !hasTrailer) return;
    setStage("trailer");
  }, [isPending, hasTrailer]);

  const handleWatchFull = useCallback(() => {
    setMuted(false);
    setStage("full");
  }, []);

  const handleTrailerTimeUpdate = useCallback(() => {
    const el = trailerRef.current;
    if (el && el.currentTime > 3) setShowWatchBtn(true);
  }, []);

  // ── Nothing to render ─────────────────────────────────────────────────────
  if (!video) return null;

  const statusCls =
    video.status === "PUBLISH" || video.status === "Published"
      ? "bg-emerald-900/40 text-emerald-400"
      : "bg-zinc-800 text-zinc-400";

  const STAGES: Stage[] = ["thumbnail", "trailer", "full"];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-zinc-950 rounded-3xl shadow-2xl overflow-hidden w-full max-w-2xl mx-4 border border-zinc-800/50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ══════════════════════════════════════════════════════════════════
            VIDEO AREA
        ══════════════════════════════════════════════════════════════════ */}
        <div className="relative w-full aspect-video bg-black group">

          {/* ── STAGE 1: Thumbnail ──────────────────────────────────────── */}
          {stage === "thumbnail" && (
            <div
              className={`w-full h-full relative ${!isPending && hasTrailer ? "cursor-pointer" : ""}`}
              onClick={handleThumbnailClick}
            >
              {video.thumbnail ? (
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className={`w-full h-full object-cover transition-[filter] duration-300 ${
                    !isPending && hasTrailer ? "group-hover:brightness-75" : ""
                  } ${isPending ? "brightness-50" : ""}`}
                />
              ) : (
                <div className="w-full h-full bg-zinc-900" />
              )}

              {/* gradient vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

              {/* Encoding spinner overlay */}
              {isPending && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <LuLoader size={40} className="text-[#c5a85a] animate-spin" />
                  <p className="text-sm font-bold text-zinc-200">Encoding in progress…</p>
                  <p className="text-xs text-zinc-500">Preview available once ready.</p>
                </div>
              )}

              {/* Hover play button */}
              {!isPending && hasTrailer && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <div className="w-16 h-16 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-2xl hover:scale-110 transition-transform">
                    <FiPlay size={24} className="text-white ml-1" />
                  </div>
                </div>
              )}

              {/* Bottom hint */}
              {!isPending && hasTrailer && (
                <p className="absolute bottom-3 left-0 right-0 text-center text-[11px] text-white/50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  Click to preview trailer
                </p>
              )}
            </div>
          )}

          {/* ── STAGE 2: Trailer (short MP4, separate file, muted autoplay) ── */}
          {stage === "trailer" && (
            <div className="w-full h-full relative">
              {/*
                TRAILER is always a separate short MP4 clip uploaded by admin.
                It is NOT the full video — it is the dedicated `trailer` field.
              */}
              <video
                ref={trailerRef}
                key={`trailer-${video.id}`}
                poster={video.thumbnail}
                playsInline
                loop={false}
                onTimeUpdate={handleTrailerTimeUpdate}
                onEnded={() => setShowWatchBtn(true)}
                className="w-full h-full object-contain bg-black"
              >
                <source src={video.trailer} type="video/mp4" />
                Your browser does not support video.
              </video>

              {/* Bottom gradient */}
              <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-black/90 to-transparent pointer-events-none" />

              {/* Mute toggle */}
              <button
                onClick={() => setMuted((m) => !m)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 border border-white/15 flex items-center justify-center text-white hover:bg-black/80 transition cursor-pointer z-10"
                title={muted ? "Unmute trailer" : "Mute trailer"}
              >
                {muted ? <FiVolumeX size={14} /> : <FiVolume2 size={14} />}
              </button>

              {/* "Watch Full Video" CTA — appears after 3s */}
              <div
                className={`absolute bottom-5 left-0 right-0 flex flex-col items-center gap-2 transition-all duration-500 ${
                  showWatchBtn && hasFullVid
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-4 pointer-events-none"
                }`}
              >
                <button
                  onClick={handleWatchFull}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-zinc-950 text-xs font-bold shadow-2xl hover:bg-zinc-100 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <FiPlay size={13} className="ml-0.5" />
                  Watch Full Video
                </button>
                <p className="text-[10px] text-white/40">
                  Full HLS stream · adaptive quality
                </p>
              </div>
            </div>
          )}

          {/* ── STAGE 3: Full Video via hls.js ─────────────────────────────
              hlsUrl (master.m3u8)  → hls.js adaptive bitrate player
              previewUrl (raw mp4)  → native <video> fallback
              trailer (mp4)         → last-resort fallback
          ─────────────────────────────────────────────────────────────── */}
          {stage === "full" && (
            <div className="w-full h-full relative">
              <video
                ref={fullRef}
                key={`full-${video.id}`}
                poster={video.thumbnail}
                controls
                playsInline
                className="w-full h-full object-contain bg-black"
              />

              {/* Quality / Resolution Selector Button & Menu */}
              <div className="absolute top-3 right-3 z-30">
                <button
                  type="button"
                  onClick={() => setIsQualityMenuOpen(!isQualityMenuOpen)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 hover:bg-black/90 border border-white/20 text-white text-[11px] font-bold backdrop-blur-md shadow-lg transition-all cursor-pointer"
                >
                  <FiSettings size={12} className={isQualityMenuOpen ? "text-[#e0b343] rotate-45 transition-transform" : "text-zinc-400"} />
                  <span>{currentResolution}</span>
                </button>

                {/* Quality Dropdown Popover */}
                {isQualityMenuOpen && (
                  <div className="absolute top-9 right-0 z-40 w-44 bg-zinc-950/95 border border-zinc-800 rounded-2xl p-1.5 shadow-2xl backdrop-blur-xl flex flex-col gap-1 text-left">
                    <div className="px-2.5 py-1 text-[10px] font-bold text-zinc-500 uppercase tracking-wider border-b border-zinc-800/80">
                      Select Quality
                    </div>

                    {/* Auto Option */}
                    <button
                      type="button"
                      onClick={() => handleQualitySelect(-1)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        selectedQuality === -1
                          ? "bg-[#e0b343]/15 text-[#e0b343]"
                          : "text-zinc-300 hover:bg-zinc-800/60"
                      }`}
                    >
                      <span>Auto (Adaptive)</span>
                      {selectedQuality === -1 && <FiCheck size={13} />}
                    </button>

                    {/* Extracted / Available Quality Levels */}
                    {qualityLevels.map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => handleQualitySelect(lvl.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          selectedQuality === lvl.id
                            ? "bg-[#e0b343]/15 text-[#e0b343]"
                            : "text-zinc-300 hover:bg-zinc-800/60"
                        }`}
                      >
                        <span>{lvl.label}</span>
                        {selectedQuality === lvl.id && <FiCheck size={13} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Close button (always on top) ──────────────────────────────── */}
          <button
            onClick={onClose}
            className="absolute top-3 left-3 w-8 h-8 rounded-full bg-black/60 border border-white/15 flex items-center justify-center text-white hover:bg-black/80 transition cursor-pointer z-20"
            aria-label="Close preview"
          >
            <FiX size={15} />
          </button>

          {/* ── Stage indicator dots ──────────────────────────────────────── */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 pointer-events-none">
            {STAGES.map((s) => (
              <span
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  stage === s ? "bg-white w-5" : "bg-white/30 w-1.5"
                }`}
              />
            ))}
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            INFO PANEL
        ══════════════════════════════════════════════════════════════════ */}
        <div className="px-5 py-4 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">{video.title}</h2>
              <p className="text-[11px] font-semibold text-zinc-500 mt-0.5">
                {[video.genre, video.duration].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="flex gap-2 items-center flex-shrink-0">
              <EncodingBadge status={video.encodingStatus} />
              {video.status && (
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusCls}`}>
                  {video.status}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <div className="flex gap-4">
              <span className="text-zinc-500">
                Views: <span className="text-white font-bold">{(video.views ?? 0).toLocaleString()}</span>
              </span>
              <span className="text-zinc-500">
                Likes: <span className="text-white font-bold">{(video.likes ?? 0).toLocaleString()}</span>
              </span>
            </div>
            <span className="text-[10px] italic text-zinc-600">
              {stage === "thumbnail" && (hasTrailer ? "Hover & click for trailer" : "No trailer uploaded")}
              {stage === "trailer"   && "Trailer · muted autoplay"}
              {stage === "full"      && (video.hlsUrl ? "HLS adaptive stream (hls.js)" : "MP4 fallback")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
