import 'server-only';
import { consultPrisma } from '@/domains/consult/infrastructure/prisma/client';
import type { FindHospital } from '@/domains/find/domain/catalog';
import type { HospitalBookmarkItem } from '@/domains/find/domain/bookmarks';

const indexState = globalThis as typeof globalThis & { hospitalBookmarkIndex?: Promise<void> };

function ensureBookmarkIndex() {
  indexState.hospitalBookmarkIndex ??= consultPrisma
    .$runCommandRaw({
      createIndexes: 'hospital_bookmarks',
      indexes: [
        {
          key: { accountId: 1, hospitalId: 1 },
          name: 'account_hospital',
          unique: true,
        },
      ],
    })
    .then(() => undefined)
    .catch(() => undefined);
  return indexState.hospitalBookmarkIndex;
}

function item(row: {
  hospitalId: string;
  name: string;
  address: string;
  phone: string;
  vets: number;
  likes: number;
  tags: string[];
  badges: string[];
  createdAt: Date;
}): HospitalBookmarkItem {
  return {
    id: row.hospitalId,
    name: row.name,
    address: row.address,
    phone: row.phone,
    vets: row.vets,
    likes: row.likes,
    tags: row.tags,
    badges: row.badges,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listHospitalBookmarks(accountId: string): Promise<HospitalBookmarkItem[]> {
  if (!accountId) return [];
  await ensureBookmarkIndex();
  const rows = await consultPrisma.hospitalBookmark.findMany({
    where: { accountId },
    orderBy: { createdAt: 'desc' },
  });
  return rows.map(item);
}

export async function bookmarkedHospitalIds(accountId: string): Promise<string[]> {
  const rows = await listHospitalBookmarks(accountId);
  return rows.map((row) => row.id);
}

export async function toggleHospitalBookmarkRecord(accountId: string, hospital: FindHospital) {
  await ensureBookmarkIndex();
  const where = { accountId_hospitalId: { accountId, hospitalId: hospital.id } };
  const existing = await consultPrisma.hospitalBookmark.findUnique({ where });
  if (existing) {
    await consultPrisma.hospitalBookmark.delete({ where });
    return false;
  }
  await consultPrisma.hospitalBookmark.create({
    data: {
      accountId,
      hospitalId: hospital.id,
      name: hospital.name,
      address: hospital.address,
      phone: hospital.phone,
      vets: hospital.vets,
      likes: hospital.likes,
      tags: hospital.departments,
      badges: hospital.badges,
    },
  });
  return true;
}
