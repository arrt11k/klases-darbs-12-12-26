import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getBiletesByEpasts } from "@/lib/db";
import { cena, datums, laiks } from "@/lib/format";
import { Ielade, Virsraksts } from "../components";

export const metadata: Metadata = { title: "Manas biļetes" };

async function Rezultati({ searchParams }: { searchParams: Promise<{ epasts?: string | string[] }> }) {
  const epasts = String((await searchParams).epasts ?? "").trim();

  return (
    <>
      <form className="mb-8 flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-5">
        <label className="flex-1">
          <span className="sr-only">E-pasts</span>
          <input
            name="epasts"
            type="email"
            required
            defaultValue={epasts}
            placeholder="E-pasts, ko norādījāt rezervējot"
            className="w-full min-w-60 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
          />
        </label>
        <button className="rounded-lg bg-sky-700 px-5 py-2 font-medium text-white hover:bg-sky-800">
          Meklēt
        </button>
      </form>

      {epasts && <Saraksts epasts={epasts} />}
    </>
  );
}

async function Saraksts({ epasts }: { epasts: string }) {
  const biletes = await getBiletesByEpasts(epasts);
  if (biletes.length === 0) {
    return <p className="text-slate-600">Ar šo e-pastu biļetes nav atrastas.</p>;
  }

  const pasazieris = `${biletes[0].vards} ${biletes[0].uzvards}`;
  return (
    <>
      <div className="mb-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="text-sm text-slate-500">Lietotājs</div>
        <div className="text-lg font-semibold">{pasazieris}</div>
        <div className="text-sm text-slate-600">
          {biletes[0].epasts}
          {biletes[0].telefons && ` · ${biletes[0].telefons}`}
        </div>
      </div>
      <div className="space-y-3">
        {biletes.map((b) => (
          <Link
            key={b.kods}
            href={`/bilete/${b.kods}`}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 hover:border-sky-400"
          >
            <div>
              <div className="font-mono text-sm text-slate-500">
                {b.kods} · {b.reisa_nr}
              </div>
              <div className="font-semibold">
                {b.no_pilseta} → {b.uz_pilseta}
              </div>
              <div className="text-sm text-slate-600">
                {datums(b.izlidosana)}, {laiks(b.izlidosana)} · {b.klase} · vieta {b.vieta}
              </div>
            </div>
            <div className="font-semibold text-sky-700">{cena(b.cena)}</div>
          </Link>
        ))}
      </div>
    </>
  );
}

export default function ManasBiletesPage(props: PageProps<"/manas-biletes">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Virsraksts apraksts="Ievadiet e-pastu, ko norādījāt rezervācijā, lai redzētu savas biļetes un lidojuma datus.">
        Manas biļetes
      </Virsraksts>
      <Suspense fallback={<Ielade />}>
        <Rezultati searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
