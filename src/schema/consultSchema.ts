import { z } from 'zod';
import { criteriaOptions } from '@/domains/consult/domain/catalog';

const consultPetIdSchema = z.string().trim().min(1, '반려동물을 선택해 주세요.').max(64);

const consultStartSchema = z.object({
  petId: consultPetIdSchema,
  urgency: z.literal('normal'),
  department: z.string().trim().max(100),
  criteria: z.union([z.literal(''), z.enum(criteriaOptions)]),
  symptoms: z
    .string()
    .trim()
    .min(1, '증상을 입력해 주세요.')
    .max(200, '200자까지 입력할 수 있어요.'),
  method: z.enum(['voice', 'video', 'chat'], { error: '상담 방식을 선택해 주세요.' }),
  addressLine: z.string().min(1, '주소를 설정해 주세요.'),
});

const consultReviewSchema = z.object({
  rating: z.number().int().min(1, '별점을 선택해 주세요.').max(5),
  review: z
    .string()
    .trim()
    .min(1, '1자 이상 입력해주세요.')
    .max(200, '200자까지 입력할 수 있어요.'),
});

const consultMessageSchema = z.string().trim().min(1, '메시지를 입력해 주세요.').max(300);

const consultReserveSchema = z.object({
  vetName: z.string().min(1),
  clinic: z.string().min(1),
  address: z.string().min(1),
});

const consultPetSchema = consultPetIdSchema;

const consultUrgencySchema = z.enum(['normal', 'emergency'], {
  error: '상담 유형을 선택해 주세요.',
});

const consultDepartmentSchema = z.string().trim().max(100, '진료과목을 확인해 주세요.');

const consultCriteriaSchema = z.union([
  z.literal(''),
  z.enum(criteriaOptions, { error: '추천 기준을 선택해 주세요.' }),
]);

const consultSymptomSchema = z
  .string()
  .trim()
  .min(1, '증상을 입력해 주세요.')
  .max(200, '200자까지 입력할 수 있어요.');

function coordinate(limit: number) {
  return z
    .string()
    .trim()
    .refine((value) => {
      const number = Number(value);
      return value !== '' && Number.isFinite(number) && Math.abs(number) <= limit;
    }, '위치를 확인해 주세요.');
}

const consultPointSchema = z
  .object({
    lat: coordinate(90),
    lng: coordinate(180),
  })
  .transform((value) => ({ lat: Number(value.lat), lng: Number(value.lng) }));

const consultLocateFailureSchema = z.enum(['unsupported', 'denied', 'unavailable', 'timeout']);

const consultAddressLineSchema = z.string().trim().min(1, '주소를 확인해 주세요.');

const consultEmergencyShareSchema = z.object({
  centerId: z.string().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export {
  consultAddressLineSchema,
  consultCriteriaSchema,
  consultDepartmentSchema,
  consultEmergencyShareSchema,
  consultLocateFailureSchema,
  consultMessageSchema,
  consultPetSchema,
  consultPointSchema,
  consultReserveSchema,
  consultReviewSchema,
  consultStartSchema,
  consultSymptomSchema,
  consultUrgencySchema,
};
