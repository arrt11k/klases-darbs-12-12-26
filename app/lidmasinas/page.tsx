import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { Ielade, Virsraksts } from "../components";

export const metadata: Metadata = { title: "Lidmašīnas" };

type Lidmasina = {
  id: number;
  modelis: string;
  registracijas_nr: string;
  biznesa_vietas: number;
  ekonomiskas_vietas: number;
  reisi: string[] | null;
};

async function Saraksts() {
  await connection();
  const lidmasinas = (await db()`
    SELECT l.*, array_agg(r.reisa_nr || ' ' || r.uz_pilseta ORDER BY r.reisa_nr)
      FILTER (WHERE r.id IS NOT NULL) AS reisi
    FROM lidmasinas l
    LEFT JOIN reisi r ON r.lidmasina_id = l.id
    GROUP BY l.id
    ORDER BY l.id
  `) as Lidmasina[];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {lidmasinas.map((l) => (
        <div key={l.id} className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="font-mono text-sm text-slate-500">{l.registracijas_nr}</div>
          <div className="mt-1 text-lg font-semibold">{l.modelis}</div>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
            <div className="rounded-lg bg-slate-50 p-2">
              <dt className="text-slate-500">Biznesa</dt>
              <dd className="font-semibold">{l.biznesa_vietas}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <dt className="text-slate-500">Ekonom.</dt>
              <dd className="font-semibold">{l.ekonomiskas_vietas}</dd>
            </div>
            <div className="rounded-lg bg-sky-50 p-2">
              <dt className="text-slate-500">Kopā</dt>
              <dd className="font-semibold">{l.biznesa_vietas + l.ekonomiskas_vietas}</dd>
            </div>
          </dl>
          <div className="mt-4 text-sm">
            <div className="text-slate-500">Reisi:</div>
            <ul className="mt-1 space-y-0.5">
              {(l.reisi ?? []).map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function LidmasinasPage() {
  return (
    <>
      <Virsraksts apraksts="Lidmašīnas, kas apkalpo reisus, un to vietu skaits.">Lidmašīnas</Virsraksts>
      <Suspense fallback={<Ielade />}>
        <Saraksts />
      </Suspense>
    </>
  );
}
