import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Download, Maximize2, ShieldCheck } from 'lucide-react';
import { useId, useState } from 'react';
import { Reveal } from '@/components/animations/Reveal';
import { Img } from '@/components/common/Img';
import { SafeHtml } from '@/components/common/SafeHtml';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Lightbox } from '@/components/modals/Lightbox';
import { rulesDownloadUrl } from '@/config/site';
import type { RuleSection, Rules } from '@/types';
import { cn } from '@/utils/format';

const officialRulesPdf = '/KRC_Official_Rules_Regulations_01_to_28.pdf';

function RuleItem({ rule, index, open, onToggle }: { rule: RuleSection; index: number; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <div className={cn('overflow-hidden rounded-2xl border transition-colors duration-300', open ? 'border-brand/40 bg-surface' : 'border-line bg-surface/60')}>
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          className="flex w-full items-center gap-4 px-5 py-4 text-left"
        >
          <span className={cn('font-display text-2xl transition-colors', open ? 'text-brand' : 'text-muted')}>{String(index + 1).padStart(2, '0')}</span>
          <span className="flex-1 font-heading text-base font-semibold tracking-wide uppercase sm:text-lg">{rule.title}</span>
          <ChevronDown className={cn('h-5 w-5 shrink-0 transition-transform duration-300', open && 'rotate-180 text-brand')} />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <SafeHtml html={rule.content} className="px-5 pb-5 pl-[4.25rem] text-sm" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function RulesSection({ rules }: { rules: Rules }) {
  const [openId, setOpenId] = useState<string | null>(rules.sections[0]?.id ?? null);
  const [viewer, setViewer] = useState<number | null>(null);
  const hasText = rules.showText && (rules.sections.length > 0 || Boolean(rules.intro));

  if (!rules.image && !hasText) return null;

  return (
    <section className="section relative overflow-hidden" aria-labelledby="rules-heading" id="rules">
      <div className="container-x">
        <div id="rules-heading">
          <SectionHeading eyebrow="Ride Responsibly" title={rules.heading || 'CLUB RULES & REGULATIONS'} subtitle={rules.subtitle} />
        </div>
        <div className={cn('mt-14 grid gap-10', rules.image && hasText && 'lg:grid-cols-2 lg:gap-14')}>
          {rules.image && (
            <Reveal direction="right">
              <div className="group relative overflow-hidden rounded-[2rem] border border-line bg-ink shadow-2xl lg:sticky lg:top-28">
                <button type="button" onClick={() => setViewer(0)} className="block w-full" aria-label="View rules image full screen">
                  <Img src={rules.image} alt={rules.heading || 'Club rules and regulations'} className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur">
                    <Maximize2 className="h-4 w-4" />
                  </span>
                </button>
                <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-black/70 px-5 py-4 text-white">
                  <span className="flex items-center gap-2 font-heading text-sm tracking-widest uppercase">
                    <ShieldCheck className="h-5 w-5 text-accent" /> Safety first
                  </span>
                  {rules.allowDownload && (
                    <a href={rulesDownloadUrl(officialRulesPdf)} download className="btn btn-light btn-sm">
                      <Download className="h-4 w-4" /> Download
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          )}
          {hasText && (
            <Reveal direction="left" delay={0.1}>
              {rules.intro && <SafeHtml html={rules.intro} className="mb-6 text-muted" />}
              <div className="space-y-3">
                {rules.sections.map((rule, index) => (
                  <RuleItem key={rule.id} rule={rule} index={index} open={openId === rule.id} onToggle={() => setOpenId(openId === rule.id ? null : rule.id)} />
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </div>
      {rules.image && (
        <Lightbox
          images={[{ id: 'rules', src: rules.image, caption: rules.heading, downloadUrl: rules.allowDownload ? rulesDownloadUrl(officialRulesPdf) : undefined }]}
          index={viewer}
          onClose={() => setViewer(null)}
          onIndexChange={setViewer}
        />
      )}
    </section>
  );
}
