import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  X,
  CarFront,
} from "lucide-react";

interface CarImageGalleryProps {
  images: string[];
  title: string;
}

function ImageFallback({ fullscreen = false }: { fullscreen?: boolean }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[var(--surface-secondary)] text-[var(--muted)]">
      <CarFront size={fullscreen ? 64 : 44} strokeWidth={1.4} />
      <span className="text-xs font-medium">Image unavailable</span>
    </div>
  );
}

export default function CarImageGallery({
  images,
  title,
}: CarImageGalleryProps) {
  const galleryImages = useMemo(
    () => (images.length > 0 ? images : ["/placeholder-car.jpg"]),
    [images],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<number>>(
    () => new Set(),
  );

  // Reset gallery state when the listing images change.
  useEffect(() => {
    setActiveIndex(0);
    setFailedImages(new Set());
    setIsFullscreen(false);
  }, [galleryImages]);

  const goNext = useCallback(() => {
    setActiveIndex((current) => (current + 1) % galleryImages.length);
  }, [galleryImages.length]);

  const goPrevious = useCallback(() => {
    setActiveIndex(
      (current) => (current - 1 + galleryImages.length) % galleryImages.length,
    );
  }, [galleryImages.length]);

  const handleImageError = (index: number) => {
    setFailedImages((previous) => {
      const next = new Set(previous);
      next.add(index);
      return next;
    });
  };

  // Keyboard navigation in fullscreen.
  useEffect(() => {
    if (!isFullscreen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goPrevious();

      if (event.key === "Escape") {
        setIsFullscreen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen, goNext, goPrevious]);

  // Lock background scrolling while fullscreen is open.
  useEffect(() => {
    if (!isFullscreen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isFullscreen]);

  return (
    <>
      <div className="space-y-4">
        {/* Main Image */}
        <div className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] sm:aspect-[16/9]">
          <AnimatePresence mode="wait">
            {failedImages.has(activeIndex) ? (
              <motion.div
                key={`fallback-${activeIndex}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0"
              >
                <ImageFallback />
              </motion.div>
            ) : (
              <motion.img
                key={galleryImages[activeIndex]}
                src={galleryImages[activeIndex]}
                alt={`${title} - Image ${activeIndex + 1}`}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35 }}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                draggable={false}
                onError={() => handleImageError(activeIndex)}
                className="absolute inset-0 h-full w-full select-none object-cover"
              />
            )}
          </AnimatePresence>

          {/* Image Counter */}
          <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3 py-2 text-xs font-medium text-white backdrop-blur-md">
            <Images size={15} />
            {activeIndex + 1} / {galleryImages.length}
          </div>

          {/* Fullscreen Button */}
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            aria-label="Open fullscreen gallery"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/70"
          >
            <Expand size={17} />
          </button>
        </div>

        {/* Thumbnails */}
        <div className="flex gap-3 overflow-x-auto pb-3">
          {galleryImages.map((image, index) => (
            <button
              key={`${index}-${image}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View image ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={`relative h-20 w-28 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-all duration-300 sm:h-24 sm:w-32 ${
                activeIndex === index
                  ? "border-[var(--accent)] opacity-100"
                  : "border-[var(--border)] opacity-70 hover:opacity-100"
              }`}
            >
              {failedImages.has(index) ? (
                <ImageFallback />
              ) : (
                <img
                  src={image}
                  alt={`${title} thumbnail ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  onError={() => handleImageError(index)}
                  className="pointer-events-none h-full w-full select-none object-cover"
                />
              )}

              {activeIndex === index && (
                <span className="pointer-events-none absolute inset-0 bg-[var(--accent)]/10" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Gallery */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col bg-black/95 p-4 sm:p-7"
            role="dialog"
            aria-modal="true"
            aria-label={`${title} image gallery`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-white sm:text-lg">
                  {title}
                </h3>

                <p className="mt-1 text-xs text-white/60">
                  Image {activeIndex + 1} of {galleryImages.length}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                aria-label="Close fullscreen gallery"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <X size={21} />
              </button>
            </div>

            {/* Fullscreen Main Image */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center py-5">
              <AnimatePresence mode="wait">
                {failedImages.has(activeIndex) ? (
                  <motion.div
                    key={`fullscreen-fallback-${activeIndex}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full w-full"
                  >
                    <ImageFallback fullscreen />
                  </motion.div>
                ) : (
                  <motion.img
                    key={galleryImages[activeIndex]}
                    src={galleryImages[activeIndex]}
                    alt={`${title} - Image ${activeIndex + 1}`}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.25 }}
                    decoding="async"
                    draggable={false}
                    onError={() => handleImageError(activeIndex)}
                    className="max-h-full max-w-full select-none rounded-xl object-contain"
                  />
                )}
              </AnimatePresence>

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrevious}
                    aria-label="Previous image"
                    className="absolute left-0 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-3"
                  >
                    <ChevronLeft size={24} />
                  </button>

                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next image"
                    className="absolute right-0 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-3"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}
            </div>

            {/* Fullscreen Thumbnails */}
            <div className="flex justify-center gap-2 overflow-x-auto pb-1">
              {galleryImages.map((image, index) => (
                <button
                  key={`${image}-fullscreen-${index}`}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={activeIndex === index}
                  className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-14 sm:w-20 ${
                    activeIndex === index
                      ? "border-[var(--accent)]"
                      : "border-transparent opacity-50 hover:opacity-100"
                  }`}
                >
                  {failedImages.has(index) ? (
                    <ImageFallback />
                  ) : (
                    <img
                      src={image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      onError={() => handleImageError(index)}
                      className="h-full w-full select-none object-cover"
                    />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
