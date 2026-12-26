import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { ParallaxImage } from '@/components/animations/ParallaxImage';

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  image?: string;
  children?: ReactNode;
}

export function PageHero({ eyebrow, title, subtitle, image, children }: PageHeroProps) {
  const reduce = useReducedMotion();
  return (
    <section className="relative isolate flex min-h-[56svh] items-end overflow-hidden bg-ink text-white sm:min-h-[62svh]">
      <ParallaxImage src={image ?? ''} alt="" eager strength={10} />
      <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/55 to-black/30" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-bg to-transparent" />
      <div className="pointer-events-none absolute -right-24 top-24 h-72 w-72 animate-float rounded-full bg-brand/25 blur-3xl" aria-hidden="true" />
      <div className="container-x relative pt-32 pb-28 sm:pb-32">
        {eyebrow && (
          <motion.p
            className="eyebrow text-accent"
            initial={reduce ? false : { opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            {eyebrow}
          </motion.p>
        )}
        <motion.h1
          className="display mt-4 max-w-4xl text-6xl drop-shadow-2xl sm:text-7xl lg:text-8xl"
          initial={reduce ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
          >
            {subtitle}
          </motion.p>
        )}
        {children && (
          <motion.div initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
            {children}
          </motion.div>
        )}
      </div>
    </section>
  );
}
