import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Img } from '@/components/common/Img';
import { Modal } from './Modal';

export interface LightboxImage {
  id: string;
  src: string;
  caption?: string;
  description?: string;
  downloadUrl?: string;
}

interface LightboxProps {
  images: LightboxImage[];
  index: number | null;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

export function Lightbox({ images, index, onClose, onIndexChange }: LightboxProps) {
  const touchStart = useRef<number | null>(null);
  const open = index !== null && images.length > 0;
  const current = open ? images[Math.min(index, images.length - 1)] : undefined;

  const go = (delta: number) => {
    if (index === null || !images.length) return;
    onIndexChange((index + delta + images.length) % images.length);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <Modal open={open} onClose={onClose} title={current?.caption || 'Image viewer'} hideTitle size="full" className="border-0 bg-black/95">
      {current && (
        <div
          className="relative flex h-full min-h-[100svh] flex-col"
          onTouchStart={(e) => (touchStart.current = e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            const start = touchStart.current;
            const end = e.changedTouches[0]?.clientX;
            if (start !== null && end !== undefined && Math.abs(end - start) > 50) go(end < start ? 1 : -1);
            touchStart.current = null;
          }}
        >
          <div className="relative flex flex-1 items-center justify-center px-2 py-16 sm:px-20">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                className="flex h-full max-h-[78svh] w-full items-center justify-center"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                <Img src={current.src} alt={current.caption || 'Gallery image'} eager className="max-h-[78svh] w-auto max-w-full rounded-xl object-contain shadow-2xl" />
              </motion.div>
            </AnimatePresence>
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="absolute left-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-brand sm:left-6"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="absolute right-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-brand sm:right-6"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
          <div className="flex flex-col gap-3 border-t border-white/10 bg-black/60 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              {current.caption && <p className="truncate font-heading tracking-wide uppercase">{current.caption}</p>}
              {current.description && <p className="mt-0.5 line-clamp-2 text-sm text-white/60">{current.description}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <span className="text-sm text-white/60" aria-live="polite">
                {(index ?? 0) + 1} / {images.length}
              </span>
              {current.downloadUrl && (
                <a href={current.downloadUrl} download className="btn btn-light btn-sm">
                  <Download className="h-4 w-4" /> Download
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
