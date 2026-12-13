import { pets, type PetTheme } from '@/components/home/home-data';
import type { MyPet } from '@/domains/my/domain/catalog';

export function registeredPetThemes(list: MyPet[]): PetTheme[] {
  return list.map((pet, index) => {
    const look = pets[index % pets.length];
    const detail = [pet.breed, pet.age, pet.weight].filter(Boolean).join(' · ');
    return {
      ...look,
      id: pet.id,
      name: pet.name,
      meta: [pet.name, pet.species, detail].filter(Boolean).join(' · '),
      detail: detail || pet.species,
      greeting: [`오늘 ${pet.name}는`, '어떤 하루였나요?'],
      photo: pet.photo,
      photoAlt: `${pet.name} 프로필`,
      recentTitle: `${pet.name}의 최근 대화`,
      guardianText: '최근 상담이 생기면 여기에 보여요',
      mode: 'example',
    };
  });
}
