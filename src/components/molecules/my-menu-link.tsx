import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Bell,
  Bookmark,
  Building2,
  CalendarDays,
  ChevronRight,
  FileText,
  Flag,
  Heart,
  KeyRound,
  Link2,
  MapPin,
  Megaphone,
  MessageCircle,
  PawPrint,
  PenLine,
  Settings,
  Shield,
  Star,
  Stethoscope,
  UserRound,
  Wallet,
  CircleHelp,
} from 'lucide-react';
import Link from '@/components/ui/app-link';
import { Text } from '@/components/ui/type';

export function MyMenuGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      {title ? (
        <Text as="p" size="caption" weight="bold" tone="muted" className="px-1">
          {title}
        </Text>
      ) : null}
      <div className="overflow-hidden rounded-[22px] border border-[#eadfd9] bg-white">
        {children}
      </div>
    </section>
  );
}

export function MyMenuLink({
  href,
  label,
  hint,
  tone = 'ink',
}: {
  href: string;
  label: string;
  hint?: string;
  tone?: 'ink' | 'danger';
}) {
  const Icon = iconFor(href);
  const danger = tone === 'danger';
  return (
    <Link
      href={href}
      className="flex min-h-16 items-center gap-3 border-b border-[#f3ebe7] px-4 py-3 last:border-b-0"
    >
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${
          danger ? 'bg-[#f8ecec] text-[#b14040]' : 'bg-[#f7f1ee] text-[#77565e]'
        }`}
      >
        <Icon size={18} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <Text as="span" weight="medium" tone={tone} className="block">
          {label}
        </Text>
        {hint ? (
          <Text as="span" size="caption" tone="muted" className="mt-0.5 block truncate">
            {hint}
          </Text>
        ) : null}
      </span>
      <ChevronRight size={18} className="shrink-0 text-[#c4b4ae]" aria-hidden />
    </Link>
  );
}

function iconFor(href: string): LucideIcon {
  if (href.startsWith('/my/profile/edit')) return PenLine;
  if (href.startsWith('/my/profile')) return UserRound;
  if (href.startsWith('/my/pets')) return PawPrint;
  if (href.startsWith('/my/points')) return Wallet;
  if (href.startsWith('/find')) return Building2;
  if (href.startsWith('/my/saved')) return Bookmark;
  if (href.startsWith('/my/consults')) return Stethoscope;
  if (href.startsWith('/my/reservations')) return CalendarDays;
  if (href.startsWith('/my/reviews')) return Star;
  if (href.startsWith('/community')) return MessageCircle;
  if (href.startsWith('/notices')) return Megaphone;
  if (href.startsWith('/my/posts')) return PenLine;
  if (href.startsWith('/my/likes')) return Heart;
  if (href.startsWith('/my/reports')) return Flag;
  if (href.startsWith('/my/inquiries')) return CircleHelp;
  if (href.startsWith('/my/faq')) return CircleHelp;
  if (href.startsWith('/my/settings/password')) return KeyRound;
  if (href.startsWith('/my/settings/notifications')) return Bell;
  if (href.startsWith('/my/settings/login')) return Link2;
  if (href.startsWith('/my/settings/withdraw')) return Flag;
  if (href.startsWith('/my/settings/privacy')) return Shield;
  if (href.startsWith('/my/settings/location')) return MapPin;
  if (href.startsWith('/my/settings/')) return FileText;
  if (href.startsWith('/my/settings')) return Settings;
  return ChevronRight;
}
