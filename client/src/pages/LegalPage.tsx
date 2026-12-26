import { SafeHtml } from '@/components/common/SafeHtml';
import { SEO } from '@/components/common/SEO';
import { PageHero } from '@/components/layout/PageHero';
import { useSettings } from '@/hooks/useSettings';

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const settings = useSettings();
  const title = kind === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions';
  const html = kind === 'privacy' ? settings.footer.privacyHtml : settings.footer.termsHtml;
  return (
    <>
      <SEO title={title} />
      <PageHero eyebrow="Legal" title={title} image={settings.pageImages.legal || settings.seo.ogImage} />
      <div className="container-x py-16">
        <div className="card mx-auto max-w-3xl p-8 sm:p-12">
          {html ? <SafeHtml html={html} /> : <p className="text-muted">This page has not been written yet.</p>}
        </div>
      </div>
    </>
  );
}
