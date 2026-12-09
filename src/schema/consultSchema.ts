import { z } from 'zod';

const consultStartSchema = z.object({
  petId: z.enum(['choco', 'dubu', 'nabi']),
  urgency: z.literal('normal'),
  department: z.string().min(1, '진료과목을 선택해 주세요.'),
  criteria: z.string().min(1, '추천 기준을 선택해 주세요.'),
  symptoms: z.string().min(1, '증상을 선택해 주세요.'),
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

export { consultMessageSchema, consultReserveSchema, consultReviewSchema, consultStartSchema };
