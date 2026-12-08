export type DevicePosition =
  | { ok: true; lat: number; lng: number }
  | { ok: false; reason: 'unsupported' | 'denied' | 'unavailable' | 'timeout' };

export type DevicePositionReason = Extract<DevicePosition, { ok: false }>['reason'];

export function readDevicePosition(): Promise<DevicePosition> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.resolve({ ok: false, reason: 'unsupported' });
  }
  return ask({ enableHighAccuracy: false, timeout: 6000, maximumAge: 120000 }).then((first) => {
    if (first.ok || first.reason === 'denied') {
      return first;
    }
    return ask({ enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
  });
}

function ask(options: PositionOptions): Promise<DevicePosition> {
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          ok: true,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          resolve({ ok: false, reason: 'denied' });
          return;
        }
        if (error.code === error.TIMEOUT) {
          resolve({ ok: false, reason: 'timeout' });
          return;
        }
        resolve({ ok: false, reason: 'unavailable' });
      },
      options,
    );
  });
}
