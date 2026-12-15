export type ReportTarget = {
  targetId: string;
  label: string;
} & ({ targetType: 'POST' | 'COMMENT' } | { targetType: 'MEMBER'; postUuid: string });

export type ReportTargetType = ReportTarget['targetType'];

export type ReportSubmission = {
  targetType: ReportTargetType;
  targetId: string;
  postUuid?: string;
  reasonCode: string;
  content: string;
};

export const reportContentLimit = 2000;

const reportIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isReportId(value: string) {
  return reportIdPattern.test(value);
}
