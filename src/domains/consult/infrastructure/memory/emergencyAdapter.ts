import type { EmergencyLocationShare, EmergencyPort } from '@/domains/consult/application/port';

const sharedLocations: EmergencyLocationShare[] = [];

export const memoryEmergencyAdapter: EmergencyPort = {
  async shareLocation(input) {
    sharedLocations.push(input);
    return { ok: true };
  },
};
