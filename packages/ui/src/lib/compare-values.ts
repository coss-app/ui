const collator = new Intl.Collator("zh-Hant-TW", { numeric: true })

function isBlank(value: unknown) {
  return (
    value === null ||
    value === undefined ||
    value === "" ||
    (typeof value === "number" && Number.isNaN(value))
  )
}

function toComparable(value: unknown) {
  return value instanceof Date ? value.getTime() : value
}

export function compareValues(left: unknown, right: unknown) {
  const a = toComparable(left)
  const b = toComparable(right)
  if (isBlank(a) || isBlank(b)) {
    return Number(isBlank(b)) - Number(isBlank(a))
  }

  if (typeof a === "number" && typeof b === "number") return a - b
  return collator.compare(String(a), String(b))
}
