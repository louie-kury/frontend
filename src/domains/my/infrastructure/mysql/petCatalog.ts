import mysql from 'mysql2/promise';
import {
  speciesLabel,
  type PetBreedOption,
  type PetSpeciesOption,
} from '@/domains/my/domain/catalog';

type SpeciesRow = { id?: string; name?: string };
type BreedRow = { id?: string; speciesId?: string; name?: string };

export async function listPetCatalog() {
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || '192.168.10.137',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USERNAME || '',
    password: process.env.MYSQL_PASSWORD || '',
    database: 'svc_pet',
    connectTimeout: 3000,
  });
  try {
    const [speciesRows] = await connection.query(
      'SELECT uuid AS id, name FROM species ORDER BY id',
    );
    const [breedRows] = await connection.query(
      `SELECT b.uuid AS id, s.uuid AS speciesId, b.name AS name
       FROM breed b
       JOIN species s ON s.id = b.species_id
       ORDER BY b.name`,
    );
    const species = (speciesRows as SpeciesRow[])
      .map((row): PetSpeciesOption | null => {
        if (!row.id || !row.name) return null;
        return { id: row.id, name: row.name, label: speciesLabel(row.name) };
      })
      .filter((row): row is PetSpeciesOption => Boolean(row));
    const breeds = (breedRows as BreedRow[])
      .map((row): PetBreedOption | null => {
        if (!row.id || !row.speciesId || !row.name) return null;
        return { id: row.id, speciesId: row.speciesId, name: row.name };
      })
      .filter((row): row is PetBreedOption => Boolean(row));
    return { species, breeds };
  } finally {
    await connection.end();
  }
}
