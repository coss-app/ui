"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { zhTW } from "react-day-picker/locale/zh-TW"
import {
  formatDateText,
  formatYear,
  getDateError,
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
  "value" | "defaultValue" | "onChange" | "type" | "min" | "max"
> & {
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  calendar?: DateCalendar
  min?: string
  max?: string
}

function getMonthRange(
  calendar: DateCalendar,
  selected?: Date,
  min?: string,
  max?: string
) {
  const thisYear = new Date().getFullYear()
  const minDate = parseIsoDate(min)
  const maxDate = parseIsoDate(max)
  const firstYear = Math.max(thisYear - 100, calendar === "roc" ? 1912 : 0)
  const lastYear = maxDate?.getFullYear() ?? thisYear
  const start =
    minDate ??
    new Date(lastYear < firstYear ? lastYear - 100 : firstYear, 0, 1)
  const end =
    maxDate ??
    new Date(Math.max(thisYear, minDate?.getFullYear() ?? 0) + 10, 11, 31)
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
  onKeyDown,
  "aria-invalid": ariaInvalid,
  ...props
}: DatePickerProps) {
  const [innerValue, setInnerValue] = React.useState(defaultValue)
  const [draft, setDraft] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const isMobile = useIsMobile()
  const panelRef = React.useRef<HTMLDivElement>(null)

  const controlled = valueProp !== undefined
  const [wasControlled, setWasControlled] = React.useState(controlled)
  if (wasControlled !== controlled) {
    setWasControlled(controlled)
    if (!controlled) setInnerValue("")
  }

  const value = controlled ? (valueProp ?? "") : innerValue
  const limits = { calendar, min, max }
  const invalid = Boolean(getDateError(value, limits))
  const selected = parseIsoDate(value)
  const locked = disabled || readOnly

  function emit(next: string) {
    setDraft(null)
    if (next === value) return
    setInnerValue(next)
    onValueChange?.(next)
  }

  function commit(text: string) {
    const date = parseDateText(text, calendar)
    emit(date ? toIsoDate(date) : text.trim())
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
        Boolean(getDateError(toIsoDate(date), limits))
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
        className="text-primary dark:text-primary-muted-foreground"
        disabled={Boolean(getDateError(today, limits))}
        onClick={() => pick(today)}
      >
        今天
      </Button>
    </div>
  )

  return (
    <div data-slot="date-picker" className={cn("w-full min-w-0", className)}>
      <InputGroup>
        <InputGroupInput
          inputMode="numeric"
          autoComplete="off"
          placeholder={calendar === "roc" ? "民國年/月/日" : "年/月/日"}
          {...props}
          value={draft ?? formatDateText(value, calendar)}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={invalid || ariaInvalid}
          onChange={(event) => {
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
              draft !== null
            ) {
              commit(draft)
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
    </div>
  )
}

export { DatePicker }
