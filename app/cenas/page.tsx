import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getReisi } from "@/lib/db";
import { cena } from "@/lib/format";
import { Ielade, Virsraksts } from "../components";

export const metadata: Metadata = { title: "Cenas" };

async function CenuTabula() {
  await connection();
  const reisi = await getReisi();
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3 font-medium">Reiss</th>
            <th className="px-4 py-3 font-medium">Galamērķis</th>
            <th className="px-4 py-3 text-right font-medium">Ekonomiskā klase</th>
            <th className="px-4 py-3 text-right font-medium">Biznesa klase</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {reisi.map((r) => (
            <tr key={r.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-mono">{r.reisa_nr}</td>
              <td className="px-4 py-3">
                <Link href={`/reisi/${r.id}`} className="hover:text-sky-700 hover:underline">
                  {r.uz_pilseta} ({r.uz_kods})
                </Link>
              </td>
              <td className="px-4 py-3 text-right font-medium">{cena(r.cena_ekonomiska)}</td>
              <td className="px-4 py-3 text-right font-medium">{cena(r.cena_biznesa)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CenasPage() {
  return (
    <>
      <Virsraksts apraksts="Biļetes cena vienam pasažierim vienā virzienā. Cenā iekļauta rokas bagāža.">
        Cenas
      </Virsraksts>
      <Suspense fallback={<Ielade />}>
        <CenuTabula />
      </Suspense>
    </>
  );
}
