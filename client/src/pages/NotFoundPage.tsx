import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/common/SEO';

export function NotFoundPage({ message = 'The road you are looking for does not exist.' }: { message?: string }) {
  return (
    <section className="relative flex min-h-[90svh] items-center overflow-hidden bg-ink text-white">
      <SEO title="Page not found" noindex />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(220,38,38,0.35),transparent_55%)]" aria-hidden="true" />
      <div className="container-x relative pt-24 text-center">
        <motion.p
          className="text-outline font-display text-[10rem] leading-none text-white/30 sm:text-[16rem]"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          404
        </motion.p>
        <h1 className="display -mt-6 text-5xl sm:text-7xl">Wrong Turn</h1>
        <p className="mx-auto mt-4 max-w-md text-white/70">{message}</p>
        <Link to="/" className="btn btn-primary group mt-10">
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to home
        </Link>
      </div>
    </section>
  );
}
