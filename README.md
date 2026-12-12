# Biļešu rezervācijas sistēma · Lidosta

Klases darbs 12.12.2026. Lidostas biļešu rezervācijas sistēma, veidota ar Next.js un Neon Postgres datubāzi, publicēta Vercel platformā.

## Sadaļas

| Lapa | Apraksts |
|---|---|
| `/` | Sākums ar galamērķiem |
| `/reisi` | Visi reisi; reisa lapā – laika tabula un rezervācija |
| `/laika-tabula` | Izlidošanas tuvākajās 7 dienās |
| `/lidmasinas` | Lidmašīnas un vietu skaits |
| `/cenas` | Cenas pa klasēm |
| `/rezervet/[id]` | Rezervācijas forma |
| `/bilete/[kods]` | Biļete pēc rezervācijas |
| `/manas-biletes` | Lietotāja biļetes pēc e-pasta |

## Datubāze

| Tabula | Saturs |
|---|---|
| `lietotaji` | Pasažieri: vārds, uzvārds, e-pasts, tālrunis |
| `lidmasinas` | Modelis, reģistrācijas nr., biznesa un ekonomiskās vietas |
| `reisi` | Reisa nr., maršruts, izlidošanas laiks, ilgums, lidmašīna |
| `laika_tabula` | Konkrēti lidojumi: izlidošanas un ielidošanas laiks, statuss |
| `cenas` | Cena katram reisam pa klasēm |
| `biletes` | Rezervācijas kods, lietotājs, lidojums, klase, vieta, cena |

Tabulas izveido un aizpilda `scripts/setup-db.mjs`.

## Palaišana lokāli

Vienkāršākais veids: Windows datorā divreiz noklikšķini uz **`weblaunch.bat`**. Tas palaiž lapu un atver to pārlūkā. Ja nav faila `.env.local` ar datubāzes savienojumu, tas piedāvā atvērt tiešsaistes versiju: https://klases-darbs-12-12-26.vercel.app

Vai ar komandām:

```bash
npm install
vercel env pull .env.local   # DATABASE_URL no Vercel
npm run db:setup             # izveido tabulas un sākuma datus
npm run dev
```
