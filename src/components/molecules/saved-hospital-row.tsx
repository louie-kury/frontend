'use client';

import { useState } from 'react';
import Link from '@/components/ui/app-link';
import { HospitalBookmarkButton } from '@/components/molecules/hospital-bookmark-button';
import type { HospitalBookmarkItem } from '@/domains/find/domain/bookmarks';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function SavedHospitalRow({ hospital }: { hospital: HospitalBookmarkItem }) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <Section tone="white" className="flex items-start gap-2 p-4">
      <Link href={`/find/hospitals/${hospital.id}`} className="min-w-0 flex-1">
        <Text weight="bold">{hospital.name}</Text>
        <Text size="caption" tone="muted">
          {hospital.address}
        </Text>
        <Text size="caption">
          수의사 {hospital.vets}명 · 찜 {hospital.likes}
        </Text>
        {hospital.tags.length > 0 ? (
          <Text size="caption">{hospital.tags.join(' · ')}</Text>
        ) : null}
      </Link>
      <HospitalBookmarkButton
        hospitalId={hospital.id}
        saved
        onChange={(marked) => {
          if (!marked) setVisible(false);
        }}
      />
    </Section>
  );
}
