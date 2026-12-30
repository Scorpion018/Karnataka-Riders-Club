import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/utils/format';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  light?: boolean;
  className?: string;
  children?: ReactNode;
  as?: 'h1' | 'h2';
}

export function SectionHeading({ eyebrow, title, subtitle, align = 'center', light, className, children, as = 'h2' }: SectionHeadingProps) {
  const reduce = useReducedMotion();
  const words = title.split(' ');
  const Heading = as === 'h1' ? motion.h1 : motion.h2;

  return (
    <div className={cn('max-w-3xl', align === 'center' ? 'mx-auto text-center' : 'text-left', className)}>
      {eyebrow && (
        <motion.p
          className={cn('eyebrow', align === 'center' && 'justify-center')}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
        >
          {eyebrow}
        </motion.p>
      )}
      <Heading
        className={cn('display mt-2 text-4xl sm:mt-3 sm:text-6xl lg:text-7xl', light ? 'text-white' : 'text-fg')}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-60px' }}
        transition={{ staggerChildren: reduce ? 0 : 0.06 }}
      >
        {words.map((word, i) => (
          <motion.span
            key={`${word}-${i}`}
            className="mr-[0.22em] inline-block"
            variants={{
              hidden: reduce ? { opacity: 1 } : { opacity: 0, y: '0.5em', rotateX: -40 },
              show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
            }}
          >
            {i === words.length - 1 ? <span className="text-gradient">{word}</span> : word}
          </motion.span>
        ))}
      </Heading>
      {subtitle && (
        <motion.p
          className={cn('mt-3 text-sm leading-relaxed sm:mt-4 sm:text-lg', light ? 'text-white/75' : 'text-muted')}
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          {subtitle}
        </motion.p>
      )}
      {children}
    </div>
  );
}
