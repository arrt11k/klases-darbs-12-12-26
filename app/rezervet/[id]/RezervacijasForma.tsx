"use client";

import { useActionState } from "react";
import { rezervet, type RezervacijasStavoklis } from "../../actions";

type Klase = { nosaukums: string; cena: string; brivas: number };

export function RezervacijasForma({ lidojumsId, klases }: { lidojumsId: number; klases: Klase[] }) {
  const [stavoklis, darbiba, sutaSe] = useActionState<RezervacijasStavoklis, FormData>(
    rezervet.bind(null, lidojumsId),
    {},
  );
  const v = stavoklis.vertibas ?? {};
  const k = stavoklis.laukuKludas ?? {};
  const pirmaBriva = klases.find((x) => x.brivas > 0)?.nosaukums;

  return (
    <form action={darbiba} className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
      <fieldset>
        <legend className="mb-3 font-semibold">Klase</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {klases.map((klase) => (
            <label
              key={klase.nosaukums}
              className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-4 has-checked:border-sky-600 has-checked:bg-sky-50 has-disabled:cursor-not-allowed has-disabled:opacity-50"
            >
              <span className="flex items-center gap-3">
                <input
                  type="radio"
                  name="klase"
                  value={klase.nosaukums}
                  defaultChecked={(v.klase ?? pirmaBriva) === klase.nosaukums}
                  disabled={klase.brivas <= 0}
                  className="accent-sky-700"
                />
                <span>
                  <span className="block font-medium">{klase.nosaukums}</span>
                  <span className="text-sm text-slate-500">{klase.brivas} brīvas vietas</span>
                </span>
              </span>
              <span className="font-semibold text-sky-700">{klase.cena}</span>
            </label>
          ))}
        </div>
        {k.klase && <p className="mt-2 text-sm text-red-600">{k.klase}</p>}
      </fieldset>

      <fieldset>
        <legend className="mb-3 font-semibold">Pasažiera dati</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Lauks nosaukums="Vārds" name="vards" vertiba={v.vards} kluda={k.vards} autoComplete="given-name" required />
          <Lauks nosaukums="Uzvārds" name="uzvards" vertiba={v.uzvards} kluda={k.uzvards} autoComplete="family-name" required />
          <Lauks nosaukums="E-pasts" name="epasts" type="email" vertiba={v.epasts} kluda={k.epasts} autoComplete="email" required />
          <Lauks nosaukums="Tālrunis (nav obligāts)" name="telefons" type="tel" vertiba={v.telefons} kluda={k.telefons} autoComplete="tel" />
        </div>
      </fieldset>

      {stavoklis.kluda && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{stavoklis.kluda}</p>
      )}

      <button
        type="submit"
        disabled={sutaSe || !pirmaBriva}
        className="w-full rounded-lg bg-sky-700 px-5 py-3 font-medium text-white hover:bg-sky-800 disabled:opacity-60"
      >
        {sutaSe ? "Rezervē…" : "Apstiprināt rezervāciju"}
      </button>
    </form>
  );
}

function Lauks({
  nosaukums,
  name,
  vertiba,
  kluda,
  type = "text",
  ...rest
}: {
  nosaukums: string;
  name: string;
  vertiba?: string;
  kluda?: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-slate-600">{nosaukums}</span>
      <input
        name={name}
        type={type}
        defaultValue={vertiba}
        aria-invalid={kluda ? true : undefined}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 aria-invalid:border-red-500"
        {...rest}
      />
      {kluda && <span className="mt-1 block text-red-600">{kluda}</span>}
    </label>
  );
}
