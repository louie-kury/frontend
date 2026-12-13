import type { MediaObjectPort, MediaRegistryPort } from '@/domains/media/application/port';
import { s3MediaStore } from '@/domains/media/infrastructure/s3/objectStore';
import { springMediaRegistry } from '@/domains/media/infrastructure/spring/mediaAdapter';

export const mediaObjects: MediaObjectPort = s3MediaStore;
export const mediaRegistry: MediaRegistryPort = springMediaRegistry;
