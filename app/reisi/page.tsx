import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getReisi } from "@/lib/db";
import { cena, ilgums } from "@/lib/format";
import { Ielade, Virsraksts } from "../components";

export const metadata: Metadata = { title: "Reisi" };

async function ReisuTabula() {
  await connection();
  const reisi = await getReisi();
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3 font-medium">Reiss</th>
            <th className="px-4 py-3 font-medium">Maršruts</th>
            <th className="px-4 py-3 font-medium">Izlidošana</th>
            <th className="px-4 py-3 font-medium">Ilgums</th>
            <th className="px-4 py-3 font-medium">Lidmašīna</th>
            <th className="px-4 py-3 font-medium">Cena no</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {reisi.map((r) => (
            <tr key={r.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-mono">{r.reisa_nr}</td>
              <td className="px-4 py-3">
                {r.no_pilseta} ({r.no_kods}) → <strong>{r.uz_pilseta}</strong> ({r.uz_kods})
              </td>
              <td className="px-4 py-3">katru dienu {r.izlidosanas_laiks.slice(0, 5)}</td>
              <td className="px-4 py-3">{ilgums(r.ilgums_min)}</td>
              <td className="px-4 py-3">{r.modelis}</td>
              <td className="px-4 py-3 font-medium text-sky-700">{cena(r.cena_ekonomiska)}</td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/reisi/${r.id}`}
                  className="rounded-md bg-sky-700 px-3 py-1.5 text-white hover:bg-sky-800"
                >
                  Izvēlēties
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ReisiPage() {
  return (
    <>
      <Virsraksts apraksts="Visi reisi no Rīgas lidostas (RIX). Izvēlies reisu, lai redzētu datumus un rezervētu biļeti.">
        Reisi
      </Virsraksts>
      <Suspense fallback={<Ielade />}>
        <ReisuTabula />
      </Suspense>
    </>
  );
}
