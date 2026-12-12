import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getLidojumi, getReiss } from "@/lib/db";
import { cena, datums, ilgums, laiks } from "@/lib/format";
import { Ielade } from "../../components";

async function ReissInfo({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const reiss = await getReiss(id);
  if (!reiss) notFound();
  const lidojumi = await getLidojumi(id);

  return (
    <>
      <Link href="/reisi" className="text-sm text-sky-700 hover:underline">
        ← Visi reisi
      </Link>
      <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-slate-500">{reiss.reisa_nr}</p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {reiss.no_pilseta} → {reiss.uz_pilseta}
          </h1>
          <p className="mt-1 text-slate-600">
            {reiss.no_kods} → {reiss.uz_kods} · {reiss.valsts} · {ilgums(reiss.ilgums_min)}
          </p>
        </div>
      </div>

      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Lidmašīna</div>
          <div className="mt-1 font-semibold">{reiss.modelis}</div>
          <div className="font-mono text-sm text-slate-500">{reiss.registracijas_nr}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Ekonomiskā klase</div>
          <div className="mt-1 text-2xl font-semibold text-sky-700">{cena(reiss.cena_ekonomiska)}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Biznesa klase</div>
          <div className="mt-1 text-2xl font-semibold text-sky-700">{cena(reiss.cena_biznesa)}</div>
        </div>
      </div>

      <h2 className="mb-4 text-xl font-semibold">Laika tabula</h2>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Datums</th>
              <th className="px-4 py-3 font-medium">Izlido</th>
              <th className="px-4 py-3 font-medium">Ielido</th>
              <th className="px-4 py-3 font-medium">Brīvas vietas</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {lidojumi.map((l) => {
              const brivas = Number(l.brivas_biznesa) + Number(l.brivas_ekonomiskas);
              return (
                <tr key={l.id}>
                  <td className="px-4 py-3 font-medium">{datums(l.izlidosana)}</td>
                  <td className="px-4 py-3">{laiks(l.izlidosana)}</td>
                  <td className="px-4 py-3">{laiks(l.ielidosana)}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {l.brivas_ekonomiskas} ekon. · {l.brivas_biznesa} bizn.
                  </td>
                  <td className="px-4 py-3 text-right">
                    {brivas > 0 ? (
                      <Link
                        href={`/rezervet/${l.id}`}
                        className="rounded-md bg-sky-700 px-3 py-1.5 text-white hover:bg-sky-800"
                      >
                        Rezervēt
                      </Link>
                    ) : (
                      <span className="text-slate-400">Izpārdots</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function ReissPage(props: PageProps<"/reisi/[id]">) {
  return (
    <Suspense fallback={<Ielade />}>
      <ReissInfo params={props.params} />
    </Suspense>
  );
}
