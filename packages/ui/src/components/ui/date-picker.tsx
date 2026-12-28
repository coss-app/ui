"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { zhTW } from "react-day-picker/locale"
import {
  formatDateText,
  formatYear,
  parseDateText,
  parseIsoDate,
  toIsoDate,
  type DateCalendar,
} from "@/lib/date-text"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type DatePickerProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  "value" | "defaultValue" | "type" | "min" | "max"
> & {
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  calendar?: DateCalendar
  min?: string
  max?: string
}

function getDateError(
  value: string,
  calendar: DateCalendar,
  min?: string,
  max?: string
) {
  if (!value) return undefined
  if (!parseIsoDate(value)) {
    return `日期不正確，請輸入如 ${formatDateText("2026-12-28", calendar)}`
  }
  if (min && value < min) return `不可早於 ${formatDateText(min, calendar)}`
  if (max && value > max) return `不可晚於 ${formatDateText(max, calendar)}`
  return undefined
}

function getMonthRange(
  calendar: DateCalendar,
  selected?: Date,
  min?: string,
  max?: string
) {
  const thisYear = new Date().getFullYear()
  const firstYear = Math.max(thisYear - 100, calendar === "roc" ? 1912 : 0)
  const start = parseIsoDate(min) ?? new Date(firstYear, 0, 1)
  const end = parseIsoDate(max) ?? new Date(thisYear + 10, 11, 31)
  return {
    startMonth: selected && selected < start ? selected : start,
    endMonth: selected && selected > end ? selected : end,
  }
}

function DatePicker({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  calendar = "ad",
  min,
  max,
  className,
  name,
  disabled,
  readOnly,
  required,
  onBlur,
  onChange,
  onKeyDown,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: DatePickerProps) {
  const [innerValue, setInnerValue] = React.useState(defaultValue)
  const [draft, setDraft] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const isMobile = useIsMobile()
  const errorId = React.useId()
  const groupRef = React.useRef<HTMLDivElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)

  const value = valueProp === undefined ? innerValue : (valueProp ?? "")
  const error = getDateError(value, calendar, min, max)
  const selected = parseIsoDate(value)
  const locked = disabled || readOnly

  React.useEffect(() => {
    groupRef.current?.querySelector("input")?.setCustomValidity(error ?? "")
  }, [error])

  function emit(next: string) {
    setDraft(null)
    if (next === value) return
    setInnerValue(next)
    onValueChange?.(next)
  }

  function commit(text: string) {
    const date = parseDateText(text, calendar)
    const next = date ? toIsoDate(date) : text.trim()
    emit(next)
    return getDateError(next, calendar, min, max)
  }

  function pick(next: string) {
    emit(next)
    setOpen(false)
  }

  function focusDay() {
    return (
      panelRef.current?.querySelector<HTMLElement>(
        "button[data-day][tabindex='0']"
      ) ?? true
    )
  }

  const trigger = (
    <InputGroupButton
      size="icon-sm"
      aria-label="開啟月曆"
      disabled={disabled}
    />
  )

  const today = toIsoDate(new Date())
  const panel = (
    <Calendar
      mode="single"
      locale={zhTW}
      captionLayout="dropdown"
      selected={selected}
      defaultMonth={selected}
      onSelect={(date) => pick(date ? toIsoDate(date) : value)}
      disabled={(date) =>
        Boolean(getDateError(toIsoDate(date), calendar, min, max))
      }
      className={cn("p-0", isMobile && "mx-auto [--cell-size:--spacing(11)]")}
      formatters={{
        formatYearDropdown: (date) => `${formatYear(date, calendar)} 年`,
      }}
      labels={{
        labelDayButton: (date, modifiers) =>
          [
            modifiers.today && "今天",
            date.toLocaleDateString("zh-TW", {
              calendar: calendar === "roc" ? "roc" : "gregory",
              dateStyle: "full",
            }),
            modifiers.selected && "已選取",
          ]
            .filter(Boolean)
            .join("，"),
      }}
      {...getMonthRange(calendar, selected, min, max)}
    />
  )
  const actions = (
    <div className="flex justify-between">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={required || !value}
        onClick={() => pick("")}
      >
        清除
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-primary"
        disabled={Boolean(getDateError(today, calendar, min, max))}
        onClick={() => pick(today)}
      >
        今天
      </Button>
    </div>
  )

  return (
    <div data-slot="date-picker" className={cn("w-full min-w-0", className)}>
      <InputGroup ref={groupRef}>
        <InputGroupInput
          inputMode="numeric"
          autoComplete="off"
          placeholder={calendar === "roc" ? "民國年/月/日" : "年/月/日"}
          {...props}
          value={draft ?? formatDateText(value, calendar)}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={error ? true : ariaInvalid}
          aria-describedby={
            [describedBy, error && errorId].filter(Boolean).join(" ") ||
            undefined
          }
          onChange={(event) => {
            onChange?.(event)
            setDraft(event.target.value)
          }}
          onBlur={(event) => {
            if (draft !== null) commit(draft)
            onBlur?.(event)
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            if (event.defaultPrevented || locked) return
            if (event.key === "ArrowDown" && event.altKey) {
              event.preventDefault()
              if (draft !== null) commit(draft)
              setOpen(true)
            }
            if (
              event.key === "Enter" &&
              !event.nativeEvent.isComposing &&
              draft !== null &&
              commit(draft)
            ) {
              event.preventDefault()
            }
          }}
        />
        {!readOnly && (
          <InputGroupAddon align="inline-end">
            {isMobile ? (
              <Drawer open={open} onOpenChange={setOpen} showSwipeHandle>
                <DrawerTrigger render={trigger}>
                  <CalendarIcon />
                </DrawerTrigger>
                <DrawerContent initialFocus={focusDay}>
                  <DrawerHeader>
                    <DrawerTitle>選擇日期</DrawerTitle>
                  </DrawerHeader>
                  <div ref={panelRef} className="min-h-0 overflow-y-auto p-5">
                    {panel}
                  </div>
                  <DrawerFooter>{actions}</DrawerFooter>
                </DrawerContent>
              </Drawer>
            ) : (
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger render={trigger}>
                  <CalendarIcon />
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  aria-label="選擇日期"
                  className="w-auto"
                  initialFocus={focusDay}
                >
                  <div ref={panelRef}>{panel}</div>
                  {actions}
                </PopoverContent>
              </Popover>
            )}
          </InputGroupAddon>
        )}
      </InputGroup>
      {name && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          data-slot="date-picker-error"
          className="mt-1 text-sm font-semibold text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export { DatePicker }
