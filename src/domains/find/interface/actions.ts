'use server';

import { redirect } from 'next/navigation';

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim();
}

export async function requestVisit(formData: FormData) {
  const back = text(formData, 'back') || '/find/reserve';
  if (
    !text(formData, 'pet') ||
    !text(formData, 'subject') ||
    !text(formData, 'day') ||
    !text(formData, 'time')
  ) {
    redirect(`${back}?error=required`);
  }
  if (text(formData, 'memo').length > 50) {
    redirect(`${back}?error=memo`);
  }
  redirect('/my/reservations?notice=reserved');
}
