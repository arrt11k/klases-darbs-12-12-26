const TZ = "Europe/Riga";

export function datums(value: string | Date) {
  return new Intl.DateTimeFormat("lv-LV", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "long",
  }).format(new Date(value));
}

export function laiks(value: string | Date) {
  return new Intl.DateTimeFormat("lv-LV", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function cena(value: string | number) {
  return new Intl.NumberFormat("lv-LV", {
    style: "currency",
    currency: "EUR",
  }).format(Number(value));
}

export function ilgums(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h} h ${m.toString().padStart(2, "0")} min` : `${m} min`;
}
