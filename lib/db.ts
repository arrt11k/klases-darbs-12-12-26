import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | undefined;

// Savienojums ar Neon Postgres datubāzi (DATABASE_URL iestata Vercel)
export function db() {
  if (!client) {
    if (!process.env.DATABASE_URL) {
      throw new Error("Nav iestatīts DATABASE_URL");
    }
    client = neon(process.env.DATABASE_URL);
  }
  return client;
}

export type Reiss = {
  id: number;
  reisa_nr: string;
  no_pilseta: string;
  no_kods: string;
  uz_pilseta: string;
  uz_kods: string;
  valsts: string;
  izlidosanas_laiks: string;
  ilgums_min: number;
  lidmasina_id: number;
  modelis: string;
  registracijas_nr: string;
  cena_ekonomiska: string;
  cena_biznesa: string;
};

export type Lidojums = {
  id: number;
  izlidosana: string;
  ielidosana: string;
  statuss: string;
  brivas_biznesa: number;
  brivas_ekonomiskas: number;
};

export type Bilete = {
  kods: string;
  klase: string;
  vieta: string;
  cena: string;
  izveidota: string;
  vards: string;
  uzvards: string;
  epasts: string;
  telefons: string | null;
  izlidosana: string;
  ielidosana: string;
  statuss: string;
  reisa_nr: string;
  no_pilseta: string;
  no_kods: string;
  uz_pilseta: string;
  uz_kods: string;
  modelis: string;
  registracijas_nr: string;
};

// Visi reisi ar lidmašīnu un cenām
export async function getReisi(): Promise<Reiss[]> {
  return (await db()`
    SELECT r.*, l.modelis, l.registracijas_nr,
      (SELECT cena FROM cenas WHERE reiss_id = r.id AND klase = 'Ekonomiskā') AS cena_ekonomiska,
      (SELECT cena FROM cenas WHERE reiss_id = r.id AND klase = 'Biznesa')    AS cena_biznesa
    FROM reisi r
    JOIN lidmasinas l ON l.id = r.lidmasina_id
    ORDER BY r.uz_pilseta
  `) as Reiss[];
}

export async function getReiss(id: number): Promise<Reiss | undefined> {
  const rows = (await db()`
    SELECT r.*, l.modelis, l.registracijas_nr,
      (SELECT cena FROM cenas WHERE reiss_id = r.id AND klase = 'Ekonomiskā') AS cena_ekonomiska,
      (SELECT cena FROM cenas WHERE reiss_id = r.id AND klase = 'Biznesa')    AS cena_biznesa
    FROM reisi r
    JOIN lidmasinas l ON l.id = r.lidmasina_id
    WHERE r.id = ${id}
  `) as Reiss[];
  return rows[0];
}

// Gaidāmie lidojumi konkrētam reisam ar brīvo vietu skaitu
export async function getLidojumi(reissId: number, limit = 14): Promise<Lidojums[]> {
  return (await db()`
    SELECT lt.id, lt.izlidosana, lt.ielidosana, lt.statuss,
      l.biznesa_vietas - count(b.id) FILTER (WHERE b.klase = 'Biznesa')        AS brivas_biznesa,
      l.ekonomiskas_vietas - count(b.id) FILTER (WHERE b.klase = 'Ekonomiskā') AS brivas_ekonomiskas
    FROM laika_tabula lt
    JOIN reisi r ON r.id = lt.reiss_id
    JOIN lidmasinas l ON l.id = r.lidmasina_id
    LEFT JOIN biletes b ON b.laika_tabula_id = lt.id
    WHERE lt.reiss_id = ${reissId} AND lt.izlidosana > now()
    GROUP BY lt.id, l.biznesa_vietas, l.ekonomiskas_vietas
    ORDER BY lt.izlidosana
    LIMIT ${limit}
  `) as Lidojums[];
}

export async function getBilete(kods: string): Promise<Bilete | undefined> {
  const rows = (await db()`
    SELECT b.kods, b.klase, b.vieta, b.cena, b.izveidota,
      u.vards, u.uzvards, u.epasts, u.telefons,
      lt.izlidosana, lt.ielidosana, lt.statuss,
      r.reisa_nr, r.no_pilseta, r.no_kods, r.uz_pilseta, r.uz_kods,
      l.modelis, l.registracijas_nr
    FROM biletes b
    JOIN lietotaji u     ON u.id = b.lietotajs_id
    JOIN laika_tabula lt ON lt.id = b.laika_tabula_id
    JOIN reisi r         ON r.id = lt.reiss_id
    JOIN lidmasinas l    ON l.id = r.lidmasina_id
    WHERE b.kods = ${kods.toUpperCase()}
  `) as Bilete[];
  return rows[0];
}

export async function getBiletesByEpasts(epasts: string): Promise<Bilete[]> {
  return (await db()`
    SELECT b.kods, b.klase, b.vieta, b.cena, b.izveidota,
      u.vards, u.uzvards, u.epasts, u.telefons,
      lt.izlidosana, lt.ielidosana, lt.statuss,
      r.reisa_nr, r.no_pilseta, r.no_kods, r.uz_pilseta, r.uz_kods,
      l.modelis, l.registracijas_nr
    FROM biletes b
    JOIN lietotaji u     ON u.id = b.lietotajs_id
    JOIN laika_tabula lt ON lt.id = b.laika_tabula_id
    JOIN reisi r         ON r.id = lt.reiss_id
    JOIN lidmasinas l    ON l.id = r.lidmasina_id
    WHERE lower(u.epasts) = lower(${epasts.trim()})
    ORDER BY lt.izlidosana
  `) as Bilete[];
}
