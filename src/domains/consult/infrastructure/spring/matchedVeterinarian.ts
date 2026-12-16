import { matchApiUrl } from '@/config/apiuri';
import { readAssignedClinic } from '@/domains/consult/infrastructure/mysql/clinicDirectory';
import { readApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type MatchedVeterinarian =
  | { state: 'pending' }
  | {
      state: 'matched';
      vetUuid: string;
      vetName: string;
      specialty: string;
      hospitalUuid: string;
      hospitalName: string;
      address: string;
      phone: string;
    };

type StatusBody = {
  status?: string;
  veterinarianId?: string;
  hospitalId?: string;
};

type VeterinarianBody = {
  veterinarianId?: string;
  name?: string;
  hospital?: { hospitalId?: string; name?: string };
};

function text(value: string | undefined) {
  return value?.trim() ?? '';
}

export async function loadMatchedVeterinarian(
  requestUuid: string,
): Promise<MatchedVeterinarian | null> {
  if (!UUID.test(requestUuid)) return null;
  const session = await readApiSession();
  if (!session?.token) return null;
  const headers = { Authorization: `Bearer ${session.token}` };
  const status = await springFetch.get<StatusBody>(
    matchApiUrl.matching.consultationStatus(requestUuid),
    { headers, timeout: 2000 },
  );
  const state = status.success ? status.data?.status : '';
  if (!state) return null;
  if (state === 'MATCHING') return { state: 'pending' };
  if (state !== 'MATCHED') return null;
  const vet = await springFetch.get<VeterinarianBody>(
    matchApiUrl.matching.consultationVeterinarian(requestUuid),
    { headers, timeout: 2000 },
  );
  const body = vet.success ? vet.data : null;
  const vetUuid = text(body?.veterinarianId) || text(status.data?.veterinarianId);
  const hospitalUuid = text(body?.hospital?.hospitalId) || text(status.data?.hospitalId);
  const clinic = await Promise.race([
    readAssignedClinic(vetUuid, hospitalUuid).catch(() => null),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 400)),
  ]);
  return {
    state: 'matched',
    vetUuid,
    vetName: text(body?.name) || clinic?.vetName || '',
    specialty: clinic?.specialty || '',
    hospitalUuid,
    hospitalName: text(body?.hospital?.name) || clinic?.hospitalName || '',
    address: clinic?.address || '',
    phone: clinic?.phone || '',
  };
}
