/** Formats an ISO date or timestamp in Spanish (Bolivia) without shifting date-only strings. */
export function formatSpanishDate(
  dateInput: string | null,
  timeZone = "America/La_Paz"
): string | null {
  if (!dateInput) return null

  const isDateOnly = dateInput.length === 10
  const normalized = isDateOnly ? `${dateInput}T12:00:00Z` : dateInput
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return dateInput

  return new Intl.DateTimeFormat("es-BO", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: isDateOnly ? "UTC" : timeZone,
  }).format(date)
}
