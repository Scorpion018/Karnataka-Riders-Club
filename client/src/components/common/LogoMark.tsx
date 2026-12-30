import { withBasePath } from '@/utils/sitePath';

export function LogoMark({ className = 'h-10 w-10' }: { className?: string }) {
  return <img src={withBasePath('/logo.jpg')} alt="" aria-hidden="true" className={className} />;
}
