import { AnimatePresence, motion } from 'framer-motion';
import { Info, X } from 'lucide-react';
import { useState } from 'react';
import { ScrollRestoration, useLocation, useOutlet } from 'react-router-dom';
import { useSettings } from '@/hooks/useSettings';
import { Footer } from './Footer';
import { Header } from './Header';
import { ScrollProgress } from './ScrollProgress';

function SampleNotice() {
  const settings = useSettings();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('krc-sample-notice') === '1';
    } catch {
      return false;
    }
  });
  if (!settings.showSampleNotice || dismissed) return null;
  return (
    <motion.div
      className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 items-center gap-3 rounded-2xl border border-line bg-surface/95 px-4 py-3 text-xs text-muted shadow-2xl backdrop-blur"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2 }}
      role="note"
    >
      <Info className="h-4 w-4 shrink-0 text-accent" />
      <p className="flex-1">
        <strong className="text-fg">Demo content:</strong> names, rides, statistics and partners shown are samples, not verified club facts.
      </p>
      <button
        type="button"
        onClick={() => {
          setDismissed(true);
          try {
            sessionStorage.setItem('krc-sample-notice', '1');
          } catch {
            // Ignore storage errors.
          }
        }}
        className="rounded-full p-1 transition hover:bg-surface-2 hover:text-fg"
        aria-label="Dismiss demo content notice"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}

export function Layout() {
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          id="main"
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="min-h-[70vh]"
        >
          {outlet}
        </motion.main>
      </AnimatePresence>
      <Footer />
      <SampleNotice />
      <ScrollRestoration />
    </>
  );
}
