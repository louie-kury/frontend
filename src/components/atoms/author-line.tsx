import { ProfileMark } from '@/components/atoms/profile-mark';
import { Text } from '@/components/ui/type';

export type AuthorPet = {
  name: string;
  species: string;
  photo?: string;
};

export function AuthorLine({
  name,
  photo,
  mine = false,
  pet,
}: {
  name: string;
  photo?: string;
  mine?: boolean;
  pet?: AuthorPet;
}) {
  const petLabel = pet
    ? pet.name === pet.species
      ? pet.species
      : `${pet.name} · ${pet.species}`
    : '';
  return (
    <span className="flex min-w-0 items-center gap-2 text-left">
      <ProfileMark src={photo} name={name} size={36} />
      <span className="min-w-0">
        <span className="flex items-baseline gap-1.5">
          <Text as="span" weight="medium" className="truncate">
            {name}
          </Text>
          {mine ? (
            <Text as="span" size="caption" tone="muted">
              나
            </Text>
          ) : null}
        </span>
        {pet ? (
          <span className="mt-0.5 flex items-center gap-1">
            <ProfileMark src={pet.photo} name={petLabel} size={16} />
            <Text as="span" size="caption" tone="muted">
              {petLabel}
            </Text>
          </span>
        ) : null}
      </span>
    </span>
  );
}
