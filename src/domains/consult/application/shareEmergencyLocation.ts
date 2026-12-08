import type {
  EmergencyLocationShare,
  EmergencyPort,
  EmergencyShareResult,
} from '@/domains/consult/application/port';
import { emergencyCenters } from '@/domains/consult/domain/emergencyCenter';

export async function shareEmergencyLocation(
  port: EmergencyPort,
  input: EmergencyLocationShare,
): Promise<EmergencyShareResult> {
  const center = emergencyCenters.find((item) => item.id === input.centerId);
  if (!center) {
    return { ok: false, reason: 'unknown-center' };
  }
  if (!center.joined) {
    return { ok: false, reason: 'not-joined' };
  }
  return port.shareLocation(input);
}
