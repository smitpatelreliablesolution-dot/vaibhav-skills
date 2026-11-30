export function formatLocalizedNumber(num: number, locale = "en"): string {
  return locale === "ar" ? num.toLocaleString("ar-EG", { useGrouping: false }) : String(num);
}

export function formatDynamicCount(template: string, count: number, locale = "en"): string {
  const formatted = formatLocalizedNumber(count, locale);
  return template.includes("{count}") ? template.replaceAll("{count}", formatted) : template;
}

export function formatEstablishedYear(template: string, year: number, locale = "en"): string {
  const formatted = formatLocalizedNumber(year, locale);
  return template.includes("{year}") ? template.replaceAll("{year}", formatted) : template;
}
