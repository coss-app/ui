export type DateCalendar = "ad" | "roc"

const ROC_OFFSET = 1911
const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

function pad(value: number) {
  return String(value).padStart(2, "0")
}

function toDate(year: number, month: number, day: number) {
  const date = new Date(year, month - 1, day)
  const exists =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  return exists ? date : undefined
}

export function parseIsoDate(value: string | null | undefined) {
  const match = ISO_PATTERN.exec(value ?? "")
  return match
    ? toDate(Number(match[1]), Number(match[2]), Number(match[3]))
    : undefined
}

export function toIsoDate(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0")
  return `${year}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function formatYear(date: Date, calendar: DateCalendar) {
  const year = date.getFullYear()
  return calendar === "roc" && year > ROC_OFFSET
    ? String(year - ROC_OFFSET)
    : String(year)
}

export function formatDateText(
  value: string | null | undefined,
  calendar: DateCalendar = "ad"
) {
  const date = parseIsoDate(value)
  return date
    ? `${formatYear(date, calendar)}/${pad(date.getMonth() + 1)}/${pad(date.getDate())}`
    : (value ?? "")
}

export function parseDateText(text: string, calendar: DateCalendar = "ad") {
  const normalized = text.normalize("NFKC").replace(/\s/g, "")
  const roc = calendar === "roc"
  const match =
    /^(\d{4})(\d{2})(\d{2})$/.exec(normalized) ??
    /^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?$/.exec(normalized) ??
    (roc
      ? (/^(?:民國)?(\d{2,3})(\d{2})(\d{2})$/.exec(normalized) ??
        /^(?:民國)?(\d{1,3})[-/.年](\d{1,2})[-/.月](\d{1,2})日?$/.exec(
          normalized
        ))
      : null)

  if (!match) return undefined

  const year = Number(match[1])
  const isRocYear = match[1].length < 4
  if (isRocYear && year === 0) return undefined

  return toDate(
    isRocYear ? year + ROC_OFFSET : year,
    Number(match[2]),
    Number(match[3])
  )
}

export function getDateError(
  value: string | null | undefined,
  {
    calendar = "ad",
    min,
    max,
  }: { calendar?: DateCalendar; min?: string; max?: string } = {}
) {
  if (!value) return undefined
  if (!parseIsoDate(value)) {
    return `日期不正確，請輸入如 ${formatDateText("2026-12-28", calendar)}`
  }
  if (min && value < min) return `不可早於 ${formatDateText(min, calendar)}`
  if (max && value > max) return `不可晚於 ${formatDateText(max, calendar)}`
  return undefined
}
