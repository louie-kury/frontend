import { z } from 'zod';
import { matchApiUrl } from '@/config/apiuri';
import type { ReportSubmission, ReportTargetType } from '@/domains/moderation/domain/report';
import type { ApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

const reasonsSchema = z.array(z.object({ reasonCode: z.string().min(1), name: z.string().min(1) }));
const receiptSchema = z.object({ reportId: z.string().uuid(), receivedAt: z.iso.datetime() });
const historySchema = z.object({
  content: z.array(
    z.object({
      reportId: z.string().uuid(),
      targetType: z.enum(['POST', 'MEMBER', 'COMMENT']),
      targetId: z.string().uuid(),
      targetDeleted: z.boolean(),
      postUuid: z.string().uuid().nullish(),
      reasonName: z.string().nullable(),
      content: z.string(),
      status: z.enum(['RECEIVED', 'IN_PROGRESS', 'COMPLETED']),
      receivedAt: z.iso.datetime(),
    }),
  ),
  page: z.number().int().nonnegative(),
  hasNext: z.boolean(),
});

export type ReportHistory = z.infer<typeof historySchema>;

function requestOptions(session: ApiSession) {
  return {
    cache: 'no-store' as const,
    timeout: 8000,
    headers: { Authorization: `Bearer ${session.token}` },
  };
}

const failureMessages: Record<string, string> = {
  '401': '로그인 상태가 만료되었습니다. 다시 로그인해 주세요.',
  '403': '신고 기능을 이용할 권한이 없습니다.',
  REPORT_ALREADY_EXISTS: '이미 접수된 신고입니다.',
  IDEMPOTENCY_CONFLICT: '이전 접수 요청과 내용이 다릅니다. 작성 내용을 확인해 주세요.',
  INVALID_REPORT_REASON: '신고 사유가 변경되었습니다. 다시 선택해 주세요.',
  SELF_REPORT_NOT_ALLOWED: '내 글, 댓글 또는 내 계정은 신고할 수 없습니다.',
  VALIDATION_ERROR: '신고 사유와 내용을 확인해 주세요.',
  NOT_FOUND: '신고 대상에 접근할 수 없습니다.',
  MEMBER_NOT_FOUND: '신고 대상에 접근할 수 없습니다.',
  MEMBER_WITHDRAWN: '신고 대상에 접근할 수 없습니다.',
};

function failure(response: { code: string | number; errorCode?: string }, fallback: string) {
  const status = String(response.code);
  const errorCode = response.errorCode ?? status;
  const code =
    status === '401' || errorCode === 'UNAUTHORIZED'
      ? '401'
      : status === '403' || errorCode === 'FORBIDDEN'
        ? '403'
        : errorCode;
  const message = Object.hasOwn(failureMessages, code) ? failureMessages[code] : fallback;
  return { ok: false as const, code, message };
}

export async function getReportReasons(targetType: ReportTargetType, session: ApiSession) {
  const response = await springFetch.get<unknown>(matchApiUrl.moderation.reportReasons, {
    ...requestOptions(session),
    params: { targetType },
  });
  const parsed = reasonsSchema.safeParse(response.data);
  if (!response.success || !parsed.success) {
    return failure(response, '신고 사유를 불러오지 못했습니다. 다시 시도해 주세요.');
  }
  return { ok: true as const, items: parsed.data };
}

export async function postReport(input: ReportSubmission, requestId: string, session: ApiSession) {
  const options = requestOptions(session);
  const response = await springFetch.post<unknown>(matchApiUrl.moderation.reports, input, {
    ...options,
    headers: { ...options.headers, 'Idempotency-Key': requestId },
  });
  if (!response.success) {
    return failure(response, '신고를 접수하지 못했습니다. 다시 시도해 주세요.');
  }
  const parsed = receiptSchema.safeParse(response.data);
  if (response.code !== 201 || !parsed.success) {
    return {
      ok: false as const,
      code: 'UNCONFIRMED',
      message: '접수 결과를 확인하지 못했습니다. 다시 시도해 주세요.',
    };
  }
  return { ok: true as const, items: parsed.data };
}

export async function getMyReports(page: number, session: ApiSession) {
  const response = await springFetch.get<unknown>(matchApiUrl.moderation.myReports, {
    ...requestOptions(session),
    params: { page, size: 10 },
  });
  const parsed = historySchema.safeParse(response.data);
  if (!response.success || !parsed.success || parsed.data.page !== page) {
    return failure(response, '신고 내역을 불러오지 못했습니다. 다시 시도해 주세요.');
  }
  return { ok: true as const, items: parsed.data };
}
