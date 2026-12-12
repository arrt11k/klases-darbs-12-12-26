import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getBilete } from "@/lib/db";
import { BiletesKarte, Ielade } from "../../components";

async function Bilete({ params }: { params: Promise<{ kods: string }> }) {
  const kods = (await params).kods;
  if (!/^[A-Za-z0-9]{6}$/.test(kods)) notFound();

  const bilete = await getBilete(kods);
  if (!bilete) notFound();

  return (
    <>
      <div className="mb-6 rounded-xl bg-emerald-50 px-5 py-4 text-emerald-800">
        <p className="font-semibold">Rezervācija apstiprināta!</p>
        <p className="text-sm">
          Saglabājiet rezervācijas kodu <strong className="font-mono">{bilete.kods}</strong>. Savas
          biļetes var atrast sadaļā „Manas biļetes”, ievadot e-pastu.
        </p>
      </div>
      <BiletesKarte bilete={bilete} />
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={`/manas-biletes?epasts=${encodeURIComponent(bilete.epasts)}`}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
        >
          Visas manas biļetes
        </Link>
        <Link href="/reisi" className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800">
          Rezervēt vēl
        </Link>
      </div>
    </>
  );
}

export default function BiletePage(props: PageProps<"/bilete/[kods]">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Suspense fallback={<Ielade />}>
        <Bilete params={props.params} />
      </Suspense>
    </div>
  );
}
