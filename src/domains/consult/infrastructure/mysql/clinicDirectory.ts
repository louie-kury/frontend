import mysql from 'mysql2/promise';

export type ClinicVet = {
  vetUuid: string;
  vetName: string;
  specialty: string;
  hospitalUuid: string;
  hospitalName: string;
  address: string;
};

export async function listAvailableVets() {
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || '192.168.10.137',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USERNAME || '',
    password: process.env.MYSQL_PASSWORD || '',
    database: 'svc_clinic',
  });
  try {
    const [rows] = await connection.query(
      `SELECT v.uuid AS vetUuid, v.name AS vetName, v.specialty AS specialty,
              h.uuid AS hospitalUuid, h.name AS hospitalName, h.road_address AS address
       FROM veterinarian v
       JOIN vet_hospital_affiliation a ON a.vet_id = v.id AND a.ended_at IS NULL
       JOIN hospital h ON h.id = a.hospital_id
       WHERE v.status = 'ACTIVE' AND v.is_available = 1
       ORDER BY v.id`,
    );
    return rows as ClinicVet[];
  } finally {
    await connection.end();
  }
}
