import mysql from 'mysql2/promise';

function coordinate(value: unknown) {
  if (value == null || value === '') return null;
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

export type ClinicVet = {
  vetUuid: string;
  accountUuid: string;
  vetName: string;
  specialty: string;
  hospitalUuid: string;
  hospitalName: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
};

export async function readAssignedClinic(vetUuid?: string, hospitalUuid?: string) {
  if (!vetUuid && !hospitalUuid) return null;
  const connection = await openClinic();
  try {
    const [rows] = await connection.query(
      `SELECT v.name AS vetName, v.specialty AS specialty, v.major AS major,
              h.name AS hospitalName, h.road_address AS address, h.tel AS tel
         FROM svc_clinic.hospital h
         LEFT JOIN svc_clinic.veterinarian v ON v.uuid = ?
        WHERE h.uuid = ?
        LIMIT 1`,
      [vetUuid ?? '', hospitalUuid ?? ''],
    );
    const row = (rows as Array<Record<string, unknown>>)[0];
    if (!row) return null;
    const specialty = text(row.specialty);
    const major = text(row.major);
    return {
      vetName: text(row.vetName),
      specialty: specialty || major,
      hospitalName: text(row.hospitalName),
      address: text(row.address),
      phone: text(row.tel),
    };
  } finally {
    await connection.end();
  }
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function openClinic() {
  return mysql.createConnection({
    host: process.env.MYSQL_HOST || '192.168.10.137',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USERNAME || '',
    password: process.env.MYSQL_PASSWORD || '',
    database: 'svc_clinic',
    allowPublicKeyRetrieval: true,
    connectTimeout: 2000,
  });
}

export async function listAvailableVets(method = '') {
  const channel = method.trim().toLowerCase();
  const video = channel === 'video' || channel === 'voice';
  const chat = channel === 'chat';
  const wantsVideo = video || (!video && !chat) ? 1 : 0;
  const wantsChat = chat || (!video && !chat) ? 1 : 0;
  const connection = await openClinic();
  try {
    const [rows] = await connection.query(
      `SELECT v.uuid AS vetUuid, v.account_uuid AS accountUuid, v.name AS vetName, v.specialty AS specialty,
              h.uuid AS hospitalUuid, h.name AS hospitalName, h.road_address AS address,
              h.latitude AS latitude, h.longitude AS longitude
       FROM veterinarian v
       JOIN vet_hospital_affiliation a ON a.vet_id = v.id AND a.ended_at IS NULL
       JOIN hospital h ON h.id = a.hospital_id
       JOIN vet_duty_session d ON d.vet_id = v.id AND d.ended_at IS NULL
       JOIN hospital_runtime r ON r.hospital_id = h.id AND r.is_accepting_consult = 1
       WHERE v.status = 'ACTIVE' AND v.is_available = 1
         AND ((? = 1 AND d.accept_video = 1) OR (? = 1 AND d.accept_chat = 1))
       ORDER BY v.id`,
      [wantsVideo, wantsChat],
    );
    return (
      rows as Array<
        Omit<ClinicVet, 'latitude' | 'longitude'> & { latitude: unknown; longitude: unknown }
      >
    ).map((row) => ({
      ...row,
      latitude: coordinate(row.latitude),
      longitude: coordinate(row.longitude),
    }));
  } finally {
    await connection.end();
  }
}
