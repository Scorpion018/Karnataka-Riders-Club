import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/utils/format';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  hideTitle?: boolean;
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  variant?: 'center' | 'drawer';
  closeOnBackdrop?: boolean;
}

const sizes = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-6xl',
  full: 'max-w-none h-full rounded-none',
};

/** Open dialogs, top-most last, so only the top dialog reacts to Escape and Tab. */
const stack: string[] = [];

/** Accessible dialog: focus trap, Escape to close, scroll lock and focus restoration. */
export function Modal({ open, onClose, title, hideTitle, children, className, size = 'md', variant = 'center', closeOnBackdrop = true }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const reduce = useReducedMotion();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const drawer = variant === 'drawer';

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    stack.push(titleId);
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const target = panelRef.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panelRef.current;
      target?.focus();
    }, 40);

    const onKey = (event: KeyboardEvent) => {
      if (stack[stack.length - 1] !== titleId) return;
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const nodes = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0]!;
      const last = nodes[nodes.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
      const at = stack.lastIndexOf(titleId);
      if (at !== -1) stack.splice(at, 1);
      if (!stack.length) document.body.style.overflow = '';
      previous?.focus?.();
    };
  }, [open, titleId]);

  const panelMotion = drawer
    ? { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: { type: 'spring' as const, damping: 32, stiffness: 300 } }
    : {
        initial: reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 },
        transition: { type: 'spring' as const, damping: 28, stiffness: 320 },
      };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className={cn('fixed inset-0 z-[100] flex', drawer ? 'justify-end' : 'items-center justify-center', !drawer && size !== 'full' && 'p-3 sm:p-6')}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="absolute inset-0 bg-black/75 backdrop-blur-md" onClick={closeOnBackdrop ? onClose : undefined} aria-hidden="true" />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className={cn(
              'relative z-10 flex w-full flex-col overflow-hidden border border-line bg-surface shadow-2xl outline-none',
              drawer ? 'h-full max-w-5xl border-y-0 border-r-0' : cn('max-h-full rounded-3xl', sizes[size]),
              className,
            )}
            {...panelMotion}
          >
            <h2 id={titleId} className={hideTitle ? 'sr-only' : 'shrink-0 border-b border-line px-6 py-4 pr-16 font-heading text-lg tracking-wide uppercase'}>
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-surface-2/90 text-fg backdrop-blur transition hover:rotate-90 hover:bg-brand hover:text-white"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
