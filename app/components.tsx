import Link from "next/link";
import type { Bilete, Reiss } from "@/lib/db";
import { cena, datums, ilgums, laiks } from "@/lib/format";

export function Virsraksts({ children, apraksts }: { children: React.ReactNode; apraksts?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-semibold tracking-tight">{children}</h1>
      {apraksts && <p className="mt-2 text-slate-600">{apraksts}</p>}
    </div>
  );
}

export function Ielade() {
  return <p className="text-slate-500">Ielādē datus…</p>;
}

export function ReissKarte({ reiss }: { reiss: Reiss }) {
  return (
    <Link
      href={`/reisi/${reiss.id}`}
      className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition hover:border-sky-400 hover:shadow-sm"
    >
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span className="font-mono">{reiss.reisa_nr}</span>
        <span>{ilgums(reiss.ilgums_min)}</span>
      </div>
      <div className="mt-3 text-xl font-semibold">
        {reiss.uz_pilseta}{" "}
        <span className="font-mono text-base font-normal text-slate-400">{reiss.uz_kods}</span>
      </div>
      <div className="text-sm text-slate-500">{reiss.valsts}</div>
      <div className="mt-4 flex items-end justify-between">
        <span className="text-sm text-slate-500">
          katru dienu {reiss.izlidosanas_laiks.slice(0, 5)}
        </span>
        <span className="text-right">
          <span className="block text-xs text-slate-500">no</span>
          <span className="text-lg font-semibold text-sky-700">{cena(reiss.cena_ekonomiska)}</span>
        </span>
      </div>
    </Link>
  );
}

export function BiletesKarte({ bilete }: { bilete: Bilete }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between bg-sky-700 px-6 py-3 text-white">
        <span className="font-semibold">Biļete</span>
        <span className="font-mono text-lg tracking-widest">{bilete.kods}</span>
      </div>
      <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div>
          <div className="font-mono text-3xl font-semibold">{bilete.no_kods}</div>
          <div className="text-slate-600">{bilete.no_pilseta}</div>
          <div className="mt-2 text-lg font-medium">{laiks(bilete.izlidosana)}</div>
        </div>
        <div className="text-center text-2xl text-slate-400">✈</div>
        <div className="sm:text-right">
          <div className="font-mono text-3xl font-semibold">{bilete.uz_kods}</div>
          <div className="text-slate-600">{bilete.uz_pilseta}</div>
          <div className="mt-2 text-lg font-medium">{laiks(bilete.ielidosana)}</div>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-dashed border-slate-300 p-6 text-sm sm:grid-cols-4">
        <Dati nosaukums="Pasažieris" vertiba={`${bilete.vards} ${bilete.uzvards}`} />
        <Dati nosaukums="Datums" vertiba={datums(bilete.izlidosana)} />
        <Dati nosaukums="Reiss" vertiba={bilete.reisa_nr} />
        <Dati nosaukums="Statuss" vertiba={bilete.statuss} />
        <Dati nosaukums="Klase" vertiba={bilete.klase} />
        <Dati nosaukums="Vieta" vertiba={bilete.vieta} />
        <Dati nosaukums="Lidmašīna" vertiba={`${bilete.modelis} (${bilete.registracijas_nr})`} />
        <Dati nosaukums="Cena" vertiba={cena(bilete.cena)} />
        <Dati nosaukums="E-pasts" vertiba={bilete.epasts} />
        {bilete.telefons && <Dati nosaukums="Tālrunis" vertiba={bilete.telefons} />}
      </dl>
    </div>
  );
}

function Dati({ nosaukums, vertiba }: { nosaukums: string; vertiba: string }) {
  return (
    <div>
      <dt className="text-slate-500">{nosaukums}</dt>
      <dd className="font-medium">{vertiba}</dd>
    </div>
  );
}
