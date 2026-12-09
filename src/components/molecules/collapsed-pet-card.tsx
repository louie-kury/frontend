import { Avatar } from '@/components/atoms/avatar';
import type { PetTheme } from '@/components/home/home-data';

type CollapsedPetCardProps = {
  pet: PetTheme;
  onExpand: () => void;
  expandLabel?: string;
};

export function CollapsedPetCard({ pet, onExpand, expandLabel = 'OPEN' }: CollapsedPetCardProps) {
  return (
    <div className="flex h-16 w-full shrink-0 items-center gap-3 px-6">
      <Avatar src={pet.photo} alt={`${pet.name} 프로필`} size={44} />
      <div className="min-w-0 flex-1 text-white">
        <p className="truncate text-base leading-6 font-bold">{pet.name}</p>
        <p className="truncate text-[11px] leading-4 font-medium">{pet.detail}</p>
      </div>
      <button
        type="button"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={onExpand}
        className="flex h-11 w-[72px] shrink-0 touch-manipulation items-center justify-center rounded-xl bg-[rgba(255,255,255,0.22)] text-[11px] leading-4 font-medium text-white"
      >
        {expandLabel}
      </button>
    </div>
  );
}
