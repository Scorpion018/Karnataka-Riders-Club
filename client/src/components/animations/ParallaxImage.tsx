import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Img } from '@/components/common/Img';
import { cn } from '@/utils/format';

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  strength?: number;
  eager?: boolean;
}

/** Background image that drifts slower than the page for a subtle depth effect. */
export function ParallaxImage({ src, alt, className, strength = 12, eager }: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`]);

  return (
    <div ref={ref} className={cn('absolute inset-0 overflow-hidden', className)}>
      <motion.div className="absolute -inset-y-[15%] inset-x-0" style={reduce ? undefined : { y }}>
        <Img src={src} alt={alt} eager={eager} responsive className="h-full w-full object-cover" />
      </motion.div>
    </div>
  );
}
