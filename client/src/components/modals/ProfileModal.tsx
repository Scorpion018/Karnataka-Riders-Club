import { motion } from 'framer-motion';
import { Cake, CalendarDays, Globe, IdCard, MapPin, Motorbike, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { InstagramIcon, YoutubeIcon } from '@/components/common/BrandIcons';
import { Img } from '@/components/common/Img';
import { formatDate, instagramHandle, instagramUrl, telHref } from '@/utils/format';
import { Modal } from './Modal';

export interface ProfileDetails {
  name: string;
  photo: string;
  designation?: string;
  type?: string;
  memberId?: string;
  about?: string;
  intro?: string;
  motorcycle?: string;
  city?: string;
  instagram?: string;
  phone?: string;
  youtube?: string;
  website?: string;
  details?: string;
  dateJoined?: string;
  birthday?: string;
}

function InfoRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface-2/60 px-4 py-3">
      <span className="mt-0.5 text-brand">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-widest text-muted uppercase">{label}</p>
        <div className="truncate text-sm font-medium">{children}</div>
      </div>
    </div>
  );
}

export function ProfileModal({ profile, onClose }: { profile: ProfileDetails | null; onClose: () => void }) {
  return (
    <Modal open={Boolean(profile)} onClose={onClose} title={profile?.name ?? 'Profile'} hideTitle size="lg">
      {profile && (
        <div>
          <div data-testid="profile-modal-banner" className="relative z-0 h-36 overflow-hidden bg-linear-to-br from-brand-700 via-brand to-accent sm:h-44">
            <div className="absolute inset-0 animate-drift bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_55%)]" />
            <div className="noise absolute inset-0" />
          </div>
          <div className="relative z-10 -mt-20 px-6 pb-8 sm:px-10">
            <motion.div
              data-testid="profile-modal-avatar"
              className="relative z-10 mx-auto h-40 w-40 rounded-full p-1 ring-gradient shadow-2xl sm:h-44 sm:w-44"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 18, stiffness: 220, delay: 0.1 }}
            >
              <Img src={profile.photo} alt={profile.name} variant="thumb" eager className="h-full w-full rounded-full border-4 border-surface object-cover" />
            </motion.div>
            <div className="mt-5 text-center">
              <h3 className="display text-4xl sm:text-5xl">{profile.name}</h3>
              {(profile.designation || profile.type) && (
                <p className="mt-1 font-heading text-sm tracking-[0.25em] text-brand uppercase">
                  {[profile.type, profile.designation].filter(Boolean).join(' • ')}
                </p>
              )}
            </div>

            {(profile.about || profile.intro) && (
              <div className="mt-6">
                <p className="label">About</p>
                <p className="leading-relaxed whitespace-pre-line text-fg/85">{profile.about || profile.intro}</p>
              </div>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {profile.memberId && (
                <InfoRow icon={<IdCard className="h-4 w-4" />} label="Member ID">
                  {profile.memberId}
                </InfoRow>
              )}
              {profile.dateJoined && (
                <InfoRow icon={<CalendarDays className="h-4 w-4" />} label="Date of Joining">
                  {formatDate(profile.dateJoined)}
                </InfoRow>
              )}
              {profile.birthday && (
                <InfoRow icon={<Cake className="h-4 w-4" />} label="Birthday">
                  {formatDate(`2000-${profile.birthday}`, { day: 'numeric', month: 'long' })}
                </InfoRow>
              )}
              {profile.motorcycle && (
                <InfoRow icon={<Motorbike className="h-4 w-4" />} label="Motorcycle">
                  {profile.motorcycle}
                </InfoRow>
              )}
              {profile.city && (
                <InfoRow icon={<MapPin className="h-4 w-4" />} label="City">
                  {profile.city}
                </InfoRow>
              )}
              {profile.instagram && (
                <InfoRow icon={<InstagramIcon className="h-4 w-4" />} label="Instagram">
                  <a href={instagramUrl(profile.instagram)} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                    {instagramHandle(profile.instagram)}
                  </a>
                </InfoRow>
              )}
              {profile.phone && (
                <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone">
                  <a href={telHref(profile.phone)} className="text-brand hover:underline">
                    {profile.phone}
                  </a>
                </InfoRow>
              )}
              {profile.youtube && (
                <InfoRow icon={<YoutubeIcon className="h-4 w-4" />} label="YouTube">
                  <a href={profile.youtube} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                    Visit channel
                  </a>
                </InfoRow>
              )}
              {profile.website && (
                <InfoRow icon={<Globe className="h-4 w-4" />} label="Website">
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                    {profile.website.replace(/^https?:\/\//, '')}
                  </a>
                </InfoRow>
              )}
            </div>

            {profile.details && (
              <div className="mt-6 rounded-2xl border border-dashed border-line p-4">
                <p className="label">Additional details</p>
                <p className="text-sm leading-relaxed whitespace-pre-line text-fg/80">{profile.details}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
