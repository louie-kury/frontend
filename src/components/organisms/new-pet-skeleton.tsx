import { Skeleton } from '@/components/ui/skeleton';
import { MyScreen } from '@/components/templates/my-screen';

export function NewPetSkeleton() {
  return (
    <MyScreen
      title="반려동물 등록"
      backHref="/my/pets"
      footer={<Skeleton className="h-12 w-full rounded-2xl" />}
    >
      <div role="status" aria-live="polite" className="flex flex-col gap-4">
        <span className="sr-only">반려동물 등록 화면을 불러오는 중입니다.</span>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-1 w-full rounded-full" />
          <Skeleton className="h-5 w-24 rounded-md" />
        </div>
        <div className="flex flex-col items-center gap-3 rounded-[22px] border border-dashed border-[#e6d8d2] bg-white px-6 py-8">
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-md" />
          <Skeleton className="h-4 w-56 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
        <Skeleton className="h-4 w-64 self-center rounded-md" />
        <div className="flex items-center justify-between rounded-[22px] bg-white px-4 py-4 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]">
          <span className="flex flex-col gap-2">
            <Skeleton className="h-4 w-28 rounded-md" />
            <Skeleton className="h-3 w-44 rounded-md" />
          </span>
          <Skeleton className="h-6 w-11 rounded-full" />
        </div>
      </div>
    </MyScreen>
  );
}
