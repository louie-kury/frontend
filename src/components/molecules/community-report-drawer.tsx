'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from '@/components/ui/app-link';
import { myInputClass, myLabelClass, myPrimaryClass } from '@/components/atoms/my-field';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { Text, textClass } from '@/components/ui/type';
import {
  reportContentLimit,
  type ReportSubmission,
  type ReportTarget,
} from '@/domains/moderation/domain/report';
import { loadReportReasons, submitReport } from '@/domains/moderation/interface/actions';

type Reasons = Awaited<ReturnType<typeof loadReportReasons>>;
type Submission = Awaited<ReturnType<typeof submitReport>>;

export function CommunityReportDrawer({
  target,
  returnTo,
  initialReasons,
  onClose,
  requestIdFor,
  onConfirmed,
}: {
  target: ReportTarget;
  returnTo: string;
  initialReasons: Promise<Reasons> | null;
  onClose: () => void;
  requestIdFor: (input: ReportSubmission) => string;
  onConfirmed: (input: ReportSubmission) => void;
}) {
  const [request, setRequest] = useState(initialReasons);
  const [reasons, setReasons] = useState<Reasons | null>(null);
  const [reasonCode, setReasonCode] = useState('');
  const [content, setContent] = useState('');
  const [result, setResult] = useState<Submission | null>(null);
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const contentLength = [...content].length;
  const submissionNeedsLogin = result?.ok === false && result.code === '401';

  useEffect(() => {
    let current = true;
    request?.then(
      (response) => {
        if (current) setReasons(response);
      },
      () => {
        if (current) {
          setReasons({
            ok: false,
            code: 'UNCONFIRMED',
            message: '신고 사유를 불러오지 못했습니다. 다시 시도해 주세요.',
          });
        }
      },
    );
    return () => {
      current = false;
    };
  }, [request]);

  function reloadReasons() {
    setReasons(null);
    setReasonCode('');
    setRequest(loadReportReasons(target.targetType));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      submitting.current ||
      submissionNeedsLogin ||
      !reasonCode ||
      !content.trim() ||
      contentLength > reportContentLimit
    ) {
      return;
    }

    const input: ReportSubmission = {
      targetType: target.targetType,
      targetId: target.targetId,
      postUuid: target.targetType === 'MEMBER' ? target.postUuid : undefined,
      reasonCode,
      content,
    };
    submitting.current = true;
    setPending(true);
    setResult(null);
    try {
      const response = await submitReport(input, requestIdFor(input));
      setResult(response);
      if (response.ok) {
        onConfirmed(input);
      } else if (response.code === 'INVALID_REPORT_REASON') {
        reloadReasons();
      }
    } catch {
      setResult({
        ok: false,
        code: 'UNCONFIRMED',
        message: '접수 결과를 확인하지 못했습니다. 다시 시도해 주세요.',
      });
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  const error = result?.ok === false ? result : reasons?.ok === false ? reasons : null;
  const reauthenticate = error?.code === '401';
  const loginRequired = !request || reauthenticate;
  const loginHref = `/login?callbackUrl=${encodeURIComponent(returnTo)}${reauthenticate ? '&reauth=1' : ''}`;
  const hasReasons = reasons?.ok && reasons.items.length > 0;
  return (
    <BottomDrawer
      open
      title={result?.ok ? '신고를 접수했어요' : target.label}
      onClose={() => {
        if (!submitting.current) onClose();
      }}
    >
      {result?.ok ? (
        <div className="flex flex-col gap-3">
          <Text role="status">신고 내역에서 접수 결과를 확인할 수 있습니다.</Text>
          <Link href="/my/reports" className={myPrimaryClass}>
            신고 내역 보기
          </Link>
        </div>
      ) : (
        <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-3">
          {!request ? <Text>아이디로 로그인하면 신고할 수 있습니다.</Text> : null}
          {error ? (
            <Text role="alert" size="caption" tone="danger">
              {error.message}
            </Text>
          ) : null}
          {!loginRequired || submissionNeedsLogin ? (
            <>
              {!reasons ? <Text role="status">신고 사유를 불러오는 중입니다.</Text> : null}
              {reasons && !hasReasons ? (
                <>
                  {reasons.ok ? <Text>선택할 수 있는 신고 사유가 없습니다.</Text> : null}
                  <button
                    type="button"
                    className={textClass({ tone: 'brand' })}
                    onClick={reloadReasons}
                  >
                    사유 다시 불러오기
                  </button>
                </>
              ) : null}
              {hasReasons ? (
                <label className={myLabelClass}>
                  신고 사유
                  <select
                    className={`${myInputClass} mt-1`}
                    value={reasonCode}
                    onChange={(event) => setReasonCode(event.target.value)}
                    disabled={pending || submissionNeedsLogin}
                    required
                  >
                    <option value="">신고 사유를 선택해 주세요</option>
                    {reasons.items.map((reason) => (
                      <option key={reason.reasonCode} value={reason.reasonCode}>
                        {reason.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
              <label className={myLabelClass}>
                상세 내용
                <textarea
                  className={`${myInputClass} mt-1 py-3`}
                  rows={4}
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  readOnly={pending || submissionNeedsLogin}
                  aria-invalid={contentLength > reportContentLimit}
                  aria-describedby="report-content-length"
                  required
                />
              </label>
              <Text
                id="report-content-length"
                size="caption"
                tone={contentLength > reportContentLimit ? 'danger' : 'muted'}
              >
                {contentLength > reportContentLimit
                  ? '신고 내용은 2,000자까지 입력할 수 있습니다. '
                  : ''}
                {contentLength} / {reportContentLimit}
              </Text>
              <button
                type="submit"
                className={myPrimaryClass}
                disabled={
                  pending ||
                  submissionNeedsLogin ||
                  !hasReasons ||
                  !reasonCode ||
                  !content.trim() ||
                  contentLength > reportContentLimit
                }
              >
                {pending ? '접수 중' : '신고하기'}
              </button>
            </>
          ) : null}
          {loginRequired ? (
            <Link href={loginHref} className={myPrimaryClass}>
              {reauthenticate ? '다시 로그인' : '로그인'}
            </Link>
          ) : null}
        </form>
      )}
    </BottomDrawer>
  );
}
