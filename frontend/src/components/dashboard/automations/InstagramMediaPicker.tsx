import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Check,
  X,
  Loader2,
  Image as ImageIcon,
  Video,
  Layers,
  RefreshCw,
} from "lucide-react";

import { api } from "../../../lib/api";
import type { InstagramMedia } from "../../../types";

interface InstagramMediaPickerProps {
  accountId: string;
  onConfirm: (selectedMediaIds: string[]) => void;
  onClose: () => void;
}

interface MediaResponse {
  media: InstagramMedia[];
  paging?: {
    cursors?: {
      after?: string;
    };
  } | null;
}

const LOAD_AFTER_DRAGS = 12;
const Z_START = 1000;

/* ------------------------------------------------------------------ */
/* Torn-from-spiral page styling                                       */
/* ------------------------------------------------------------------ */

// The tear runs THROUGH the spiral holes: each hole is cut open at the top
// edge, leaving half-round notches with little paper "teeth" between them.
// These tiny ragged polygons only roughen those teeth, one per card variant.
const TORN_EDGES = [
  "polygon(0 2px, 5% 0, 11% 2px, 17% 0, 24% 2px, 31% 0, 38% 2px, 45% 1px, 52% 0, 60% 2px, 67% 0, 74% 2px, 82% 0, 90% 2px, 96% 0, 100% 2px, 100% 100%, 0 100%)",
  "polygon(0 0, 6% 2px, 13% 0, 20% 2px, 28% 1px, 35% 0, 43% 2px, 50% 0, 58% 2px, 65% 0, 72% 2px, 80% 1px, 87% 0, 94% 2px, 100% 0, 100% 100%, 0 100%)",
  "polygon(0 1px, 8% 0, 15% 2px, 23% 0, 30% 2px, 39% 0, 47% 2px, 55% 0, 63% 2px, 70% 0, 78% 2px, 86% 0, 93% 2px, 100% 1px, 100% 100%, 0 100%)",
];

// Spiral holes centred just below the top edge with a radius that breaks
// through it, so the page looks ripped out along the ring holes.
const HOLE_STRIP = 12;
const HOLE_GRADIENT =
  "radial-gradient(circle at 11px 1px, transparent 5px, #000 5.6px)";
const holeMask: React.CSSProperties = {
  maskImage: `${HOLE_GRADIENT}, linear-gradient(#000, #000)`,
  maskSize: `22px ${HOLE_STRIP}px, 100% calc(100% - ${HOLE_STRIP}px)`,
  maskPosition: `0 0, 0 ${HOLE_STRIP}px`,
  maskRepeat: "repeat-x, no-repeat",
  WebkitMaskImage: `${HOLE_GRADIENT}, linear-gradient(#000, #000)`,
  WebkitMaskSize: `22px ${HOLE_STRIP}px, 100% calc(100% - ${HOLE_STRIP}px)`,
  WebkitMaskPosition: `0 0, 0 ${HOLE_STRIP}px`,
  WebkitMaskRepeat: "repeat-x, no-repeat",
};

// Faint ruled lines, like a diary page.
const ruledLines: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(to bottom, transparent 0, transparent 13px, rgba(0,0,0,0.14) 13px, rgba(0,0,0,0.14) 14px)",
};

// Stable pseudo-random numbers from an id, so each page keeps its spot.
const hashString = (value: string) => {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
};

const getScatter = (id: string) => {
  const h = hashString(id);
  return {
    x: (h % 41) - 20, // -20px – 20px from the centre
    y: ((h >> 4) % 41) - 20,
    rotate: ((h >> 8) % 25) - 12, // -12deg – 12deg
    edge: (h >> 12) % TORN_EDGES.length,
  };
};

const formatDate = (timestamp: string) => {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const InstagramMediaPicker: React.FC<
  InstagramMediaPickerProps
> = ({ accountId, onConfirm, onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const draggedCardRef = useRef<string | null>(null);
  const exploredIdsRef = useRef(new Set<string>());
  const nextLoadAtRef = useRef(LOAD_AFTER_DRAGS);
  const nextCursorRef = useRef<string | null>(null);
  const loadingMoreRef = useRef(false);
  const zCounterRef = useRef(Z_START);

  const [media, setMedia] = useState<InstagramMedia[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  // Every page you touch goes on top of the pile and stays there.
  const [zMap, setZMap] = useState<Record<string, number>>({});

  // Newest posts always appear first.
  const sortNewestFirst = (items: InstagramMedia[]) => {
    return [...items].sort(
      (a, b) =>
        new Date(b.timestamp).getTime() -
        new Date(a.timestamp).getTime(),
    );
  };

  const fetchMedia = useCallback(
    async (cursor?: string) => {
      if (cursor) {
        loadingMoreRef.current = true;
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await api.get<MediaResponse>(
          `/api/instagram-accounts/${accountId}/media`,
          {
            params: cursor ? { after: cursor } : {},
          },
        );

        const newMedia = response.data.media ?? [];
        const next = response.data.paging?.cursors?.after ?? null;

        setMedia((previous) => {
          const existingIds = new Set(previous.map((item) => item.id));

          const uniqueMedia = newMedia.filter(
            (item) => !existingIds.has(item.id),
          );

          return sortNewestFirst(
            cursor ? [...previous, ...uniqueMedia] : newMedia,
          );
        });

        nextCursorRef.current = next;
        setNextCursor(next);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Couldn't load Instagram posts.",
        );
      } finally {
        setLoading(false);
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
    },
    [accountId],
  );

  useEffect(() => {
    exploredIdsRef.current.clear();
    nextLoadAtRef.current = LOAD_AFTER_DRAGS;
    nextCursorRef.current = null;
    loadingMoreRef.current = false;
    zCounterRef.current = Z_START;

    setMedia([]);
    setSelectedIds([]);
    setNextCursor(null);
    setZMap({});

    fetchMedia();
  }, [fetchMedia]);

  // Automatically load another page after 12 different cards are dragged.
  const loadMoreAutomatically = useCallback(async () => {
    const cursor = nextCursorRef.current;

    if (!cursor || loadingMoreRef.current) return;

    if (exploredIdsRef.current.size < nextLoadAtRef.current) return;

    await fetchMedia(cursor);

    // Move the next loading threshold forward only after a successful page.
    // A failed request can be retried on the next drag.
    if (nextCursorRef.current !== cursor) {
      nextLoadAtRef.current += LOAD_AFTER_DRAGS;
    }
  }, [fetchMedia]);

  const bringToFront = (mediaId: string) => {
    zCounterRef.current += 1;
    const z = zCounterRef.current;
    setZMap((previous) => ({ ...previous, [mediaId]: z }));
  };

  const handleDragStart = (mediaId: string) => {
    draggedCardRef.current = mediaId;
    bringToFront(mediaId);

    if (!exploredIdsRef.current.has(mediaId)) {
      exploredIdsRef.current.add(mediaId);
      loadMoreAutomatically();
    }
  };

  const handleDragEnd = (mediaId: string) => {
    // Motion fires the click after pointer release.
    // Ignore that click if this card was dragged.
    window.setTimeout(() => {
      if (draggedCardRef.current === mediaId) {
        draggedCardRef.current = null;
      }
    }, 200);
  };

  const toggleSelection = (mediaId: string) => {
    setSelectedIds((previous) =>
      previous.includes(mediaId)
        ? previous.filter((id) => id !== mediaId)
        : [...previous, mediaId],
    );
  };

  const handleCardClick = (mediaId: string) => {
    if (draggedCardRef.current === mediaId) {
      draggedCardRef.current = null;
      return;
    }

    toggleSelection(mediaId);
  };

  const handleConfirm = () => {
    if (selectedIds.length === 0) return;
    onConfirm(selectedIds);
  };

  const getMediaImage = (item: InstagramMedia) => {
    if (item.media_type === "VIDEO") {
      return item.thumbnail_url ?? item.media_url;
    }

    return item.media_url ?? item.thumbnail_url;
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-0 sm:p-5">
      <div className="relative flex flex-col w-full h-full sm:max-w-5xl sm:max-h-[92vh] bg-[#F6C8B5] border-0 sm:border-2 border-black shadow-[8px_8px_0px_0px_#000] overflow-hidden">

        {/* Header */}
        <div className="relative z-30 flex items-center justify-between gap-3 p-4 sm:p-6 bg-white border-b-2 border-black">
          <div>
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D0181E]">
              Instagram Media Library
            </span>

            <h2 className="font-editorial text-2xl sm:text-3xl uppercase tracking-tight text-black leading-none mt-1">
              SELECT YOUR POSTS
            </h2>

            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mt-2">
              Drag to explore · Click to select
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="shrink-0 p-2 border-2 border-black bg-white hover:bg-neutral-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selection counter */}
        <div className="relative z-20 flex items-center justify-between px-4 sm:px-6 py-3 bg-black text-white">
          <span className="text-[10px] font-black uppercase tracking-wider">
            Your selection
          </span>

          <span className="text-xs font-black uppercase tracking-wider">
            <span className="text-[#F6C8B5]">
              {selectedIds.length}
            </span>{" "}
            POSTS SELECTED
          </span>
        </div>

        {/* Desk with scattered diary pages */}
        {/* `isolate` keeps the pages' z-indexes inside this area, so they
            never climb over the header or footer. */}
        <div className="relative isolate flex-1 overflow-hidden">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#D0181E]" />
              <p className="text-xs font-black uppercase tracking-wider">
                Loading your memories...
              </p>
            </div>
          ) : error && media.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 p-6 text-center">
              <p className="text-sm font-bold text-red-700">{error}</p>

              <button
                type="button"
                onClick={() => fetchMedia()}
                className="flex items-center gap-2 px-4 py-2 bg-black text-white text-xs font-black uppercase"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            </div>
          ) : media.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
              <ImageIcon className="w-12 h-12 text-neutral-500" />
              <h3 className="font-editorial text-2xl uppercase">
                No Posts Found
              </h3>
              <p className="text-xs font-bold text-neutral-600">
                We couldn't find any Instagram media for this account.
              </p>
            </div>
          ) : (
            <>
              <div
                ref={containerRef}
                className="absolute inset-0 overflow-hidden"
              >
                {media.map((item, index) => {
                  const isSelected = selectedIds.includes(item.id);
                  const imageUrl = getMediaImage(item);
                  const scatter = getScatter(item.id);
                  const date = formatDate(item.timestamp);

                  return (
                    <div
                      key={item.id}
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                      style={{ zIndex: zMap[item.id] ?? media.length - index }}
                    >
                    <motion.div
                      drag
                      dragConstraints={containerRef}
                      dragMomentum
                      dragElastic={0.65}
                      whileDrag={{ scale: 1.05 }}
                      onDragStart={() => handleDragStart(item.id)}
                      onDragEnd={() => handleDragEnd(item.id)}
                      onMouseDown={() => bringToFront(item.id)}
                      onTouchStart={() => bringToFront(item.id)}
                      onClick={() => handleCardClick(item.id)}
                      role="checkbox"
                      aria-checked={isSelected}
                      aria-label={item.caption || "Instagram post"}
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          toggleSelection(item.id);
                        }
                      }}
                      initial={{
                        x: scatter.x,
                        y: scatter.y + 25,
                        rotate: scatter.rotate,
                        opacity: 0,
                        scale: 0.92,
                      }}
                      animate={{
                        x: scatter.x,
                        y: scatter.y,
                        rotate: scatter.rotate,
                        opacity: 1,
                        scale: 1,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 180,
                        damping: 22,
                        delay: Math.min(index * 0.015, 0.3),
                      }}
                      style={{
                        touchAction: "none",
                        // Shadow lives on the wrapper because the paper
                        // itself is masked (holes) and clipped (tear).
                        filter:
                          "drop-shadow(2px 4px 5px rgba(0,0,0,0.35))",
                      }}
                      className="relative pointer-events-auto w-[150px] sm:w-[220px] cursor-grab active:cursor-grabbing select-none"
                    >
                      {/* The torn page */}
                      <div
                        className="relative flex flex-col w-full aspect-[11/16] bg-[#FFFBF2] px-2.5 pb-2.5"
                        style={{
                          paddingTop: HOLE_STRIP + 8,
                          clipPath: TORN_EDGES[scatter.edge],
                          ...holeMask,
                        }}
                      >
                        {/* Photo frame */}
                        <div
                          className={`relative flex-1 min-h-0 overflow-hidden bg-neutral-200 border-2 ${
                            isSelected
                              ? "border-[#D0181E]"
                              : "border-black"
                          }`}
                        >
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={item.caption || "Instagram post"}
                              draggable={false}
                              loading="lazy"
                              className="w-full h-full object-cover pointer-events-none"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="w-8 h-8 text-neutral-400" />
                            </div>
                          )}

                          <div className="absolute top-1.5 right-1.5 p-1 bg-black/70 text-white">
                            {item.media_type === "VIDEO" ? (
                              <Video className="w-3 h-3" />
                            ) : item.media_type === "CAROUSEL_ALBUM" ? (
                              <Layers className="w-3 h-3" />
                            ) : (
                              <ImageIcon className="w-3 h-3" />
                            )}
                          </div>

                          {isSelected && (
                            <div className="absolute inset-0 bg-[#D0181E]/15 flex items-start justify-start p-2">
                              <div className="w-7 h-7 bg-[#D0181E] border-2 border-white rounded-full flex items-center justify-center shadow-md">
                                <Check className="w-4 h-4 text-white stroke-[3]" />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Caption frame (ruled like a diary page) */}
                        <div
                          className={`mt-2 h-[52px] sm:h-[62px] shrink-0 px-2 py-1 overflow-hidden border-2 ${
                            isSelected
                              ? "border-[#D0181E]"
                              : "border-black"
                          }`}
                          style={ruledLines}
                        >
                          {date && (
                            <p className="text-[8px] sm:text-[9px] font-black uppercase tracking-wider text-[#D0181E] leading-[14px]">
                              {date}
                            </p>
                          )}
                          <p className="text-[9px] sm:text-[10px] font-bold text-black leading-[14px] line-clamp-2">
                            {item.caption || "No caption"}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                    </div>
                  );
                })}
              </div>

              {/* Background loading indicator */}
              <div
                className="absolute bottom-4 left-0 right-0 flex justify-center pointer-events-none"
                style={{ zIndex: 2147483000 }}
              >
                {loadingMore ? (
                  <div className="flex items-center gap-2 px-4 py-2 bg-black text-white shadow-lg">
                    <Loader2 className="w-4 h-4 animate-spin text-[#F6C8B5]" />
                    <span className="text-[10px] font-black uppercase tracking-wider">
                      Bringing in more memories...
                    </span>
                  </div>
                ) : error ? (
                  <button
                    type="button"
                    onClick={() => loadMoreAutomatically()}
                    className="pointer-events-auto flex items-center gap-2 px-4 py-2 bg-black text-white text-[10px] font-black uppercase"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Couldn't load more · Retry
                  </button>
                ) : nextCursor ? (
                  <p className="px-3 py-1.5 bg-black/70 text-white text-[9px] font-black uppercase tracking-wider">
                    Drag posts to discover more
                  </p>
                ) : (
                  <p className="px-3 py-1.5 bg-black/70 text-white text-[9px] font-black uppercase tracking-wider">
                    You've reached the end
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="relative z-[300] flex items-center justify-between gap-3 p-4 sm:px-6 bg-white border-t-2 border-black">
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-wider text-black">
              {selectedIds.length} selected
            </p>
            <p className="text-[9px] font-bold uppercase text-neutral-500 mt-1">
              Choose at least one post
            </p>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={selectedIds.length === 0}
            className="shrink-0 px-5 sm:px-8 py-3 bg-[#D0181E] text-white border-2 border-black shadow-[3px_3px_0px_0px_#000] font-black text-xs uppercase tracking-wider hover:bg-[#b01318] active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none transition-all"
          >
            Continue →
          </button>
        </div>
      </div>
    </div>
  );
};