import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getReisi } from "@/lib/db";
import { Ielade, ReissKarte } from "./components";

async function Galamerki() {
  await connection();
  const reisi = await getReisi();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {reisi.map((r) => (
        <ReissKarte key={r.id} reiss={r} />
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="mb-12 rounded-2xl bg-gradient-to-br from-sky-700 to-sky-900 px-8 py-14 text-white">
        <p className="text-sm font-medium uppercase tracking-widest text-sky-200">
          Lidosta Rīga · RIX
        </p>
        <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight">
          Rezervē lidojumu uz Eiropas pilsētām
        </h1>
        <p className="mt-4 max-w-lg text-sky-100">
          Izvēlies galamērķi, apskati laika tabulu un cenas un rezervē biļeti dažu minūšu laikā.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/reisi"
            className="rounded-lg bg-white px-5 py-2.5 font-medium text-sky-800 hover:bg-sky-50"
          >
            Skatīt reisus
          </Link>
          <Link
            href="/manas-biletes"
            className="rounded-lg border border-white/40 px-5 py-2.5 font-medium hover:bg-white/10"
          >
            Manas biļetes
          </Link>
        </div>
      </section>

      <h2 className="mb-4 text-xl font-semibold">Galamērķi</h2>
      <Suspense fallback={<Ielade />}>
        <Galamerki />
      </Suspense>
    </>
  );
}
