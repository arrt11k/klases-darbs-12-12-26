// Izveido datubāzes tabulas un aizpilda tās ar sākuma datiem.
// Palaišana: npm run db:setup  (nepieciešams DATABASE_URL failā .env.local)
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("Nav atrasts DATABASE_URL. Palaid: vercel env pull .env.local");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

const statements = [
  // Dzēš vecās tabulas (atkārtotai palaišanai)
  `DROP TABLE IF EXISTS biletes, cenas, laika_tabula, reisi, lidmasinas, lietotaji CASCADE`,

  `CREATE TABLE lietotaji (
    id          SERIAL PRIMARY KEY,
    vards       VARCHAR(50)  NOT NULL,
    uzvards     VARCHAR(50)  NOT NULL,
    epasts      VARCHAR(120) NOT NULL UNIQUE,
    telefons    VARCHAR(30),
    izveidots   TIMESTAMPTZ  NOT NULL DEFAULT now()
  )`,

  `CREATE TABLE lidmasinas (
    id                SERIAL PRIMARY KEY,
    modelis           VARCHAR(60) NOT NULL,
    registracijas_nr  VARCHAR(20) NOT NULL UNIQUE,
    biznesa_vietas    INT NOT NULL,
    ekonomiskas_vietas INT NOT NULL
  )`,

  `CREATE TABLE reisi (
    id                 SERIAL PRIMARY KEY,
    reisa_nr           VARCHAR(10) NOT NULL UNIQUE,
    no_pilseta         VARCHAR(60) NOT NULL,
    no_kods            CHAR(3)     NOT NULL,
    uz_pilseta         VARCHAR(60) NOT NULL,
    uz_kods            CHAR(3)     NOT NULL,
    valsts             VARCHAR(60) NOT NULL,
    izlidosanas_laiks  TIME        NOT NULL,
    ilgums_min         INT         NOT NULL,
    lidmasina_id       INT NOT NULL REFERENCES lidmasinas(id)
  )`,

  `CREATE TABLE laika_tabula (
    id          SERIAL PRIMARY KEY,
    reiss_id    INT NOT NULL REFERENCES reisi(id) ON DELETE CASCADE,
    izlidosana  TIMESTAMPTZ NOT NULL,
    ielidosana  TIMESTAMPTZ NOT NULL,
    statuss     VARCHAR(20) NOT NULL DEFAULT 'Plānots'
  )`,

  `CREATE TABLE cenas (
    id        SERIAL PRIMARY KEY,
    reiss_id  INT NOT NULL REFERENCES reisi(id) ON DELETE CASCADE,
    klase     VARCHAR(20) NOT NULL CHECK (klase IN ('Ekonomiskā', 'Biznesa')),
    cena      NUMERIC(8, 2) NOT NULL,
    UNIQUE (reiss_id, klase)
  )`,

  `CREATE TABLE biletes (
    id               SERIAL PRIMARY KEY,
    kods             CHAR(6) NOT NULL UNIQUE,
    lietotajs_id     INT NOT NULL REFERENCES lietotaji(id),
    laika_tabula_id  INT NOT NULL REFERENCES laika_tabula(id),
    klase            VARCHAR(20) NOT NULL,
    vieta            VARCHAR(4)  NOT NULL,
    cena             NUMERIC(8, 2) NOT NULL,
    izveidota        TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (laika_tabula_id, vieta)
  )`,

  // --- Sākuma dati ---
  `INSERT INTO lidmasinas (modelis, registracijas_nr, biznesa_vietas, ekonomiskas_vietas) VALUES
    ('Airbus A220-300', 'YL-KDA', 12, 133),
    ('Boeing 737-800',  'YL-KDB', 18, 171),
    ('ATR 72-600',      'YL-KDC',  6,  64)`,

  `INSERT INTO reisi (reisa_nr, no_pilseta, no_kods, uz_pilseta, uz_kods, valsts, izlidosanas_laiks, ilgums_min, lidmasina_id) VALUES
    ('KD101', 'Rīga', 'RIX', 'Londona',   'LHR', 'Lielbritānija', '07:30', 165, 1),
    ('KD103', 'Rīga', 'RIX', 'Parīze',    'CDG', 'Francija',      '09:15', 175, 2),
    ('KD105', 'Rīga', 'RIX', 'Berlīne',   'BER', 'Vācija',        '11:00', 105, 1),
    ('KD107', 'Rīga', 'RIX', 'Barselona', 'BCN', 'Spānija',       '06:45', 230, 2),
    ('KD109', 'Rīga', 'RIX', 'Oslo',      'OSL', 'Norvēģija',     '14:20', 100, 3),
    ('KD111', 'Rīga', 'RIX', 'Roma',      'FCO', 'Itālija',       '16:40', 200, 2),
    ('KD113', 'Rīga', 'RIX', 'Viļņa',     'VNO', 'Lietuva',       '18:10',  55, 3)`,

  `INSERT INTO cenas (reiss_id, klase, cena)
   SELECT r.id, c.klase, c.cena FROM reisi r
   JOIN (VALUES
     ('KD101', 'Ekonomiskā', 129.00), ('KD101', 'Biznesa', 389.00),
     ('KD103', 'Ekonomiskā', 139.00), ('KD103', 'Biznesa', 419.00),
     ('KD105', 'Ekonomiskā',  89.00), ('KD105', 'Biznesa', 279.00),
     ('KD107', 'Ekonomiskā', 159.00), ('KD107', 'Biznesa', 459.00),
     ('KD109', 'Ekonomiskā',  99.00), ('KD109', 'Biznesa', 299.00),
     ('KD111', 'Ekonomiskā', 149.00), ('KD111', 'Biznesa', 439.00),
     ('KD113', 'Ekonomiskā',  49.00), ('KD113', 'Biznesa', 149.00)
   ) AS c(reisa_nr, klase, cena) ON c.reisa_nr = r.reisa_nr`,

  // Laika tabula: katram reisam viens lidojums dienā nākamās 30 dienas
  `INSERT INTO laika_tabula (reiss_id, izlidosana, ielidosana)
   SELECT r.id,
          (d::date + r.izlidosanas_laiks) AT TIME ZONE 'Europe/Riga',
          (d::date + r.izlidosanas_laiks) AT TIME ZONE 'Europe/Riga' + make_interval(mins => r.ilgums_min)
   FROM reisi r
   CROSS JOIN generate_series(current_date + 1, current_date + 30, interval '1 day') AS d`,
];

for (const statement of statements) {
  await sql.query(statement);
}

const [counts] = await sql`
  SELECT
    (SELECT count(*) FROM lidmasinas)   AS lidmasinas,
    (SELECT count(*) FROM reisi)        AS reisi,
    (SELECT count(*) FROM cenas)        AS cenas,
    (SELECT count(*) FROM laika_tabula) AS laika_tabula
`;
console.log("Datubāze sagatavota:", counts);
