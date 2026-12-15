import { matchApiUrl } from '@/config/apiuri';
import { departments, symptomOptions } from '@/domains/consult/domain/catalog';
import { readApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

const ALL_SUBJECT = '전체';

export async function loadConsultCatalog() {
  const session = await readApiSession();
  if (!session?.token) {
    return { departments: [...departments], symptoms: [...symptomOptions] };
  }
  const headers = { Authorization: `Bearer ${session.token}` };
  const [subjects, symptoms] = await Promise.all([
    springFetch.get<Array<{ name?: string }>>(matchApiUrl.matching.medicalSubjects, {
      headers,
      timeout: 8000,
    }),
    springFetch.get<Array<{ name?: string }>>(matchApiUrl.matching.symptoms, {
      headers,
      timeout: 8000,
    }),
  ]);
  const departmentNames = subjects.success
    ? (subjects.data ?? [])
        .map((row) => row.name?.trim() ?? '')
        .filter((name) => name.length > 0 && name !== ALL_SUBJECT)
    : [...departments];
  const symptomNames = symptoms.success
    ? (symptoms.data ?? []).map((row) => row.name?.trim() ?? '').filter((name) => name.length > 0)
    : [...symptomOptions];
  return {
    departments: departmentNames.length > 0 ? departmentNames : [...departments],
    symptoms: symptomNames,
  };
}
