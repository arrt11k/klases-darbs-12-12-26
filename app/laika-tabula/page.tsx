import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { datums, laiks } from "@/lib/format";
import { Ielade, Virsraksts } from "../components";

export const metadata: Metadata = { title: "Laika tabula" };

type Rinda = {
  id: number;
  izlidosana: string;
  ielidosana: string;
  statuss: string;
  reisa_nr: string;
  uz_pilseta: string;
  uz_kods: string;
};

async function Tabula() {
  await connection();
  // Tuvāko 7 dienu lidojumi
  const rindas = (await db()`
    SELECT lt.id, lt.izlidosana, lt.ielidosana, lt.statuss, r.reisa_nr, r.uz_pilseta, r.uz_kods
    FROM laika_tabula lt
    JOIN reisi r ON r.id = lt.reiss_id
    WHERE lt.izlidosana > now() AND lt.izlidosana < now() + interval '7 days'
    ORDER BY lt.izlidosana
  `) as Rinda[];

  const pecDienam = new Map<string, Rinda[]>();
  for (const r of rindas) {
    const diena = datums(r.izlidosana);
    pecDienam.set(diena, [...(pecDienam.get(diena) ?? []), r]);
  }

  return (
    <div className="space-y-8">
      {[...pecDienam].map(([diena, lidojumi]) => (
        <section key={diena}>
          <h2 className="mb-3 font-semibold capitalize">{diena}</h2>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="w-24 px-4 py-2 font-medium">Izlido</th>
                  <th className="w-24 px-4 py-2 font-medium">Reiss</th>
                  <th className="px-4 py-2 font-medium">Galamērķis</th>
                  <th className="w-24 px-4 py-2 font-medium">Ielido</th>
                  <th className="w-28 px-4 py-2 font-medium">Statuss</th>
                  <th className="w-28 px-4 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lidojumi.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-2 font-mono font-medium">{laiks(l.izlidosana)}</td>
                    <td className="px-4 py-2 font-mono">{l.reisa_nr}</td>
                    <td className="px-4 py-2">
                      {l.uz_pilseta} <span className="font-mono text-slate-400">{l.uz_kods}</span>
                    </td>
                    <td className="px-4 py-2 font-mono">{laiks(l.ielidosana)}</td>
                    <td className="px-4 py-2 text-emerald-700">{l.statuss}</td>
                    <td className="px-4 py-2 text-right">
                      <Link href={`/rezervet/${l.id}`} className="text-sky-700 hover:underline">
                        Rezervēt
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}

export default function LaikaTabulaPage() {
  return (
    <>
      <Virsraksts apraksts="Izlidošanas no Rīgas lidostas (RIX) tuvākajās 7 dienās. Laiks norādīts pēc Rīgas laika.">
        Laika tabula
      </Virsraksts>
      <Suspense fallback={<Ielade />}>
        <Tabula />
      </Suspense>
    </>
  );
}
