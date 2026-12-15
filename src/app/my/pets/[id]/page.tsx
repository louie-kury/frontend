import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { MyGate } from '@/components/molecules/my-gate';
import { MyPetForm } from '@/components/organisms/my-pet-form';
import { loadMyPetPage, loadPetOptions, loadPetVaccinations } from '@/domains/my/interface/actions';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function EditPetPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <EditPetLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditPetLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, query, options] = await Promise.all([params, searchParams, loadPetOptions()]);
  const [loaded, vaccinations] = await Promise.all([loadMyPetPage(id), loadPetVaccinations(id)]);
  if (!loaded.ok) {
    return (
      <MyGate>
        <p className="px-4 py-16 text-center text-sm text-[#8d7266]">{loaded.message}</p>
      </MyGate>
    );
  }
  if (!loaded.pet) {
    notFound();
  }
  return (
    <MyGate>
      <MyPetForm
        pet={loaded.pet}
        error={query.error || (options.ok ? undefined : 'catalog')}
        speciesOptions={options.species}
        breeds={options.breeds}
        vaccinations={{
          vaccines: vaccinations.vaccines,
          records: vaccinations.records,
          message: vaccinations.ok ? '' : vaccinations.message,
        }}
      />
    </MyGate>
  );
}
