'use server';

import { revalidatePath } from 'next/cache';
import { findHospital } from '@/domains/find/domain/catalog';
import {
  bookmarkedHospitalIds,
  listHospitalBookmarks,
  toggleHospitalBookmarkRecord,
} from '@/domains/find/infrastructure/prisma/hospitalBookmarks';
import { readApiSession } from '@/lib/apiSession';

export async function loadHospitalBookmarks() {
  const session = await readApiSession();
  if (!session) return [];
  try {
    return await listHospitalBookmarks(session.accountId);
  } catch {
    return [];
  }
}

export async function loadBookmarkedHospitalIds() {
  const session = await readApiSession();
  if (!session) return [];
  try {
    return await bookmarkedHospitalIds(session.accountId);
  } catch {
    return [];
  }
}

export async function toggleHospitalBookmark(hospitalId: string) {
  const session = await readApiSession();
  if (!session) {
    return { ok: false as const, login: true, saved: false, message: '로그인 후 북마크할 수 있습니다.' };
  }
  const hospital = findHospital(hospitalId);
  if (!hospital) {
    return { ok: false as const, login: false, saved: false, message: '병원을 찾을 수 없습니다.' };
  }
  try {
    const saved = await toggleHospitalBookmarkRecord(session.accountId, hospital);
    revalidatePath('/find');
    revalidatePath('/my/saved');
    revalidatePath(`/find/hospitals/${hospitalId}`);
    return { ok: true as const, login: false, saved, message: '' };
  } catch {
    return {
      ok: false as const,
      login: false,
      saved: false,
      message: '북마크를 저장하지 못했습니다.',
    };
  }
}
