import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSettings } from '@/hooks/useSettings';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}

export function SEO({ title, description, image, type = 'website', noindex }: SEOProps) {
  const settings = useSettings();
  const { pathname } = useLocation();
  const siteTitle = settings.seo.title || settings.siteName;
  const fullTitle = title ? `${title} | ${settings.siteName}` : siteTitle;
  const desc = description || settings.seo.description || settings.description;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const img = image || settings.seo.ogImage;
  const imageUrl = img ? (img.startsWith('http') ? img : `${origin}${img}`) : '';

  return (
    <Helmet>
      <title>{fullTitle}</title>
      {desc && <meta name="description" content={desc} />}
      <link rel="canonical" href={`${origin}${pathname}`} />
      <meta property="og:title" content={fullTitle} />
      {desc && <meta property="og:description" content={desc} />}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={`${origin}${pathname}`} />
      <meta property="og:site_name" content={settings.siteName} />
      {imageUrl && <meta property="og:image" content={imageUrl} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      {desc && <meta name="twitter:description" content={desc} />}
      {imageUrl && <meta name="twitter:image" content={imageUrl} />}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
    </Helmet>
  );
}
