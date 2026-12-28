import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DatePicker } from "@coss-app/ui/components/date-picker";
import { Field, FieldDescription, FieldLabel } from "@coss-app/ui/components/field";

const meta = {
  title: "Inputs/DatePicker",
  component: DatePicker,
  argTypes: {
    calendar: { control: "inline-radio", options: ["ad", "roc"] },
    min: { control: "text" },
    max: { control: "text" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    required: { control: "boolean" },
  },
  args: {
    calendar: "ad",
    defaultValue: "2026-12-28",
    disabled: false,
    readOnly: false,
    required: false,
    "aria-label": "到期日",
    className: "max-w-60",
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Roc: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`calendar=\"roc\"` 以民國年顯示與輸入，可輸入 `1151228`、`115/12/28`，四位數年份視為西元。值一律是西元 `yyyy-MM-dd`。",
      },
    },
  },
  render: () => {
    const [value, setValue] = React.useState("2026-12-28");
    return (
      <Field className="max-w-60">
        <FieldLabel htmlFor="roc-due">到期日</FieldLabel>
        <DatePicker id="roc-due" calendar="roc" value={value} onValueChange={setValue} />
        <FieldDescription>目前的值：{value || "未填"}</FieldDescription>
      </Field>
    );
  },
};

export const MinMax: Story = {
  parameters: {
    docs: {
      description: { story: "`min`、`max` 用 `yyyy-MM-dd`；月曆停用範圍外的日期，手動輸入超出範圍時顯示錯誤。" },
    },
  },
  render: () => (
    <Field className="max-w-60">
      <FieldLabel htmlFor="callback-date">預約回電日期</FieldLabel>
      <DatePicker id="callback-date" min="2026-12-01" max="2026-12-31" defaultValue="2026-12-28" />
      <FieldDescription>限 2026 年 12 月。</FieldDescription>
    </Field>
  ),
};

export const Invalid: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "離開欄位或按 Enter 時檢查。無法辨識的文字會原樣傳給 `onValueChange` 並顯示錯誤，不會變成空值；表單仍要自行驗證格式與範圍。",
      },
    },
  },
  render: () => <DatePicker aria-label="到期日" calendar="roc" defaultValue="1150230" className="max-w-60" />,
};

export const States: Story = {
  render: () => (
    <div className="flex max-w-60 flex-col gap-4">
      <DatePicker aria-label="未填" />
      <DatePicker aria-label="停用" disabled defaultValue="2026-12-28" />
      <DatePicker aria-label="唯讀" readOnly defaultValue="2026-12-28" />
    </div>
  ),
};
