import { AnimatePresence, motion } from 'framer-motion';
import { ScrollRestoration, useLocation, useOutlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';
import { ScrollProgress } from './ScrollProgress';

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
      <ScrollRestoration />
    </>
  );
}
