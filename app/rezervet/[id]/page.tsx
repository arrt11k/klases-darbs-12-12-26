import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { cena, datums, ilgums, laiks } from "@/lib/format";
import { Ielade } from "../../components";
import { RezervacijasForma } from "./RezervacijasForma";

type LidojumaDati = {
  id: number;
  reiss_id: number;
  izlidosana: string;
  ielidosana: string;
  reisa_nr: string;
  no_pilseta: string;
  no_kods: string;
  uz_pilseta: string;
  uz_kods: string;
  ilgums_min: number;
  modelis: string;
  cena_ekonomiska: string;
  cena_biznesa: string;
  brivas_biznesa: number;
  brivas_ekonomiskas: number;
};

async function Rezervacija({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const [l] = (await db()`
    SELECT lt.id, lt.reiss_id, lt.izlidosana, lt.ielidosana,
      r.reisa_nr, r.no_pilseta, r.no_kods, r.uz_pilseta, r.uz_kods, r.ilgums_min,
      lm.modelis,
      (SELECT cena FROM cenas WHERE reiss_id = r.id AND klase = 'Ekonomiskā') AS cena_ekonomiska,
      (SELECT cena FROM cenas WHERE reiss_id = r.id AND klase = 'Biznesa')    AS cena_biznesa,
      lm.biznesa_vietas - (SELECT count(*) FROM biletes WHERE laika_tabula_id = lt.id AND klase = 'Biznesa')::int        AS brivas_biznesa,
      lm.ekonomiskas_vietas - (SELECT count(*) FROM biletes WHERE laika_tabula_id = lt.id AND klase = 'Ekonomiskā')::int AS brivas_ekonomiskas
    FROM laika_tabula lt
    JOIN reisi r       ON r.id = lt.reiss_id
    JOIN lidmasinas lm ON lm.id = r.lidmasina_id
    WHERE lt.id = ${id} AND lt.izlidosana > now()
  `) as LidojumaDati[];
  if (!l) notFound();

  return (
    <>
      <Link href={`/reisi/${l.reiss_id}`} className="text-sm text-sky-700 hover:underline">
        ← Atpakaļ uz reisu
      </Link>
      <h1 className="mt-4 mb-6 text-3xl font-semibold tracking-tight">Biļetes rezervācija</h1>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <div className="font-mono text-sm text-slate-500">{l.reisa_nr} · {l.modelis}</div>
          <div className="text-xl font-semibold">
            {l.no_pilseta} ({l.no_kods}) → {l.uz_pilseta} ({l.uz_kods})
          </div>
        </div>
        <div className="text-right">
          <div className="font-medium">{datums(l.izlidosana)}</div>
          <div className="text-slate-600">
            {laiks(l.izlidosana)} – {laiks(l.ielidosana)} · {ilgums(l.ilgums_min)}
          </div>
        </div>
      </div>

      <RezervacijasForma
        lidojumsId={l.id}
        klases={[
          { nosaukums: "Ekonomiskā", cena: cena(l.cena_ekonomiska), brivas: Number(l.brivas_ekonomiskas) },
          { nosaukums: "Biznesa", cena: cena(l.cena_biznesa), brivas: Number(l.brivas_biznesa) },
        ]}
      />
    </>
  );
}

export default function RezervetPage(props: PageProps<"/rezervet/[id]">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Suspense fallback={<Ielade />}>
        <Rezervacija params={props.params} />
      </Suspense>
    </div>
  );
}
