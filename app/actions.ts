"use server";

import { randomInt } from "node:crypto";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export type RezervacijasStavoklis = {
  kluda?: string;
  laukuKludas?: Partial<Record<"vards" | "uzvards" | "epasts" | "telefons" | "klase", string>>;
  vertibas?: Record<string, string>;
};

const KLASES = ["Ekonomiskā", "Biznesa"] as const;
const EPASTA_FORMA = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KODA_SIMBOLI = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function jaunsKods() {
  let kods = "";
  for (let i = 0; i < 6; i++) kods += KODA_SIMBOLI[randomInt(KODA_SIMBOLI.length)];
  return kods;
}

// Vietas apzīmējums: biznesa klase rindās pa 4 (A C D F), ekonomiskā pa 6 (A–F)
function vietasNr(klase: string, kartasNr: number, biznesaVietas: number) {
  if (klase === "Biznesa") {
    return `${Math.floor(kartasNr / 4) + 1}${"ACDF"[kartasNr % 4]}`;
  }
  const biznesaRindas = Math.ceil(biznesaVietas / 4);
  return `${biznesaRindas + Math.floor(kartasNr / 6) + 1}${"ABCDEF"[kartasNr % 6]}`;
}

export async function rezervet(
  lidojumsId: number,
  _prev: RezervacijasStavoklis,
  formData: FormData,
): Promise<RezervacijasStavoklis> {
  const vertibas = {
    vards: String(formData.get("vards") ?? "").trim(),
    uzvards: String(formData.get("uzvards") ?? "").trim(),
    epasts: String(formData.get("epasts") ?? "").trim().toLowerCase(),
    telefons: String(formData.get("telefons") ?? "").trim(),
    klase: String(formData.get("klase") ?? ""),
  };

  const laukuKludas: RezervacijasStavoklis["laukuKludas"] = {};
  if (vertibas.vards.length < 2) laukuKludas.vards = "Ievadiet vārdu";
  if (vertibas.uzvards.length < 2) laukuKludas.uzvards = "Ievadiet uzvārdu";
  if (!EPASTA_FORMA.test(vertibas.epasts)) laukuKludas.epasts = "Nepareizs e-pasta formāts";
  if (vertibas.telefons && !/^\+?[\d\s-]{7,20}$/.test(vertibas.telefons))
    laukuKludas.telefons = "Nepareizs tālruņa numurs";
  if (!KLASES.includes(vertibas.klase as (typeof KLASES)[number]))
    laukuKludas.klase = "Izvēlieties klasi";

  if (Object.keys(laukuKludas).length > 0) {
    return { laukuKludas, vertibas };
  }

  const sql = db();

  // Lidojums, cena un brīvās vietas
  const [lidojums] = (await sql`
    SELECT lt.id, lt.izlidosana, l.biznesa_vietas, l.ekonomiskas_vietas, c.cena,
      (SELECT count(*) FROM biletes b WHERE b.laika_tabula_id = lt.id AND b.klase = ${vertibas.klase})::int AS aiznemtas
    FROM laika_tabula lt
    JOIN reisi r      ON r.id = lt.reiss_id
    JOIN lidmasinas l ON l.id = r.lidmasina_id
    JOIN cenas c      ON c.reiss_id = r.id AND c.klase = ${vertibas.klase}
    WHERE lt.id = ${lidojumsId}
  `) as {
    id: number;
    izlidosana: string;
    biznesa_vietas: number;
    ekonomiskas_vietas: number;
    cena: string;
    aiznemtas: number;
  }[];

  if (!lidojums) return { kluda: "Lidojums nav atrasts.", vertibas };
  if (new Date(lidojums.izlidosana) <= new Date())
    return { kluda: "Šis lidojums jau ir izlidojis.", vertibas };

  const ietilpiba =
    vertibas.klase === "Biznesa" ? lidojums.biznesa_vietas : lidojums.ekonomiskas_vietas;
  if (lidojums.aiznemtas >= ietilpiba) {
    return { kluda: `${vertibas.klase} klasē vairs nav brīvu vietu.`, vertibas };
  }

  // Lietotājs: atrod pēc e-pasta vai izveido jaunu
  const [lietotajs] = (await sql`
    INSERT INTO lietotaji (vards, uzvards, epasts, telefons)
    VALUES (${vertibas.vards}, ${vertibas.uzvards}, ${vertibas.epasts}, ${vertibas.telefons || null})
    ON CONFLICT (epasts) DO UPDATE
      SET vards = EXCLUDED.vards, uzvards = EXCLUDED.uzvards,
          telefons = COALESCE(EXCLUDED.telefons, lietotaji.telefons)
    RETURNING id
  `) as { id: number }[];

  // Biļete: ja vieta vai kods jau aizņemts, mēģina vēlreiz
  for (let meginajums = 0; meginajums < 5; meginajums++) {
    const kods = jaunsKods();
    const vieta = vietasNr(vertibas.klase, lidojums.aiznemtas + meginajums, lidojums.biznesa_vietas);
    const rows = (await sql`
      INSERT INTO biletes (kods, lietotajs_id, laika_tabula_id, klase, vieta, cena)
      VALUES (${kods}, ${lietotajs.id}, ${lidojums.id}, ${vertibas.klase}, ${vieta}, ${lidojums.cena})
      ON CONFLICT DO NOTHING
      RETURNING kods
    `) as { kods: string }[];
    if (rows.length > 0) redirect(`/bilete/${rows[0].kods}`);
  }

  return { kluda: "Neizdevās rezervēt vietu. Mēģiniet vēlreiz.", vertibas };
}
