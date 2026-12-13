'use server';

import { z } from 'zod';
import { reportContentLimit, type ReportSubmission } from '@/domains/moderation/domain/report';
import {
  getMyReports,
  getReportReasons,
  postReport,
} from '@/domains/moderation/infrastructure/spring/reportAdapter';
import { readApiSession } from '@/lib/apiSession';

const targetTypeSchema = z.enum(['POST', 'MEMBER', 'COMMENT']);
const pageSchema = z.number().int().min(0).max(2147483647);
const submissionSchema = z
  .object({
    targetType: targetTypeSchema,
    targetId: z.string().uuid(),
    postUuid: z.string().uuid().optional(),
    reasonCode: z.string().trim().min(1),
    content: z
      .string()
      .refine((content) => Boolean(content.trim()) && [...content].length <= reportContentLimit),
  })
  .refine(({ targetType, postUuid }) => (targetType === 'MEMBER') === Boolean(postUuid));

const invalidInput = {
  ok: false as const,
  code: 'VALIDATION_ERROR',
  message: '신고 요청을 확인해 주세요.',
};
const loginRequired = {
  ok: false as const,
  code: '401',
  message: '아이디로 로그인한 뒤 다시 시도해 주세요.',
};

export async function loadReportReasons(targetType: ReportSubmission['targetType']) {
  const parsed = targetTypeSchema.safeParse(targetType);
  if (!parsed.success) return invalidInput;
  const session = await readApiSession();
  return session ? getReportReasons(parsed.data, session) : loginRequired;
}

export async function submitReport(input: ReportSubmission, requestId: string) {
  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success || !z.string().uuid().safeParse(requestId).success) return invalidInput;
  const session = await readApiSession();
  return session ? postReport(parsed.data, requestId, session) : loginRequired;
}

export async function loadMyReports(page: number) {
  const parsed = pageSchema.safeParse(page);
  if (!parsed.success) return invalidInput;
  const session = await readApiSession();
  return session ? getMyReports(parsed.data, session) : loginRequired;
}
