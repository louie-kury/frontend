export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { startMatchCdcPublisher } =
    await import('@/domains/consult/infrastructure/kafka/matchCdcPublisher');
  void startMatchCdcPublisher().catch(() => undefined);
}
