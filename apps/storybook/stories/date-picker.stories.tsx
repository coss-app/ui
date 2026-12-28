import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@coss-app/ui/components/button";
import { DatePicker } from "@coss-app/ui/components/date-picker";
import { Field, FieldDescription, FieldLabel } from "@coss-app/ui/components/field";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@coss-app/ui/components/form";
import { getDateError } from "@coss-app/ui/lib/date-text";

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
      description: { story: "`min`、`max` 用 `yyyy-MM-dd`；月曆停用範圍外的日期，手動輸入超出範圍時標示錯誤。" },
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

const dueLimits = { calendar: "roc", min: "2026-12-01" } as const;
const dueSchema = z.object({
  due: z
    .string()
    .min(1, "請輸入到期日")
    .superRefine((value, context) => {
      const message = getDateError(value, dueLimits);
      if (message) context.addIssue({ code: "custom", message });
    }),
});

function DueForm() {
  const [saved, setSaved] = React.useState("");
  const form = useForm({ resolver: zodResolver(dueSchema), defaultValues: { due: "" } });
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(({ due }) => setSaved(due))} className="flex max-w-60 flex-col gap-4">
        <FormField
          control={form.control}
          name="due"
          render={({ field: { onChange, ...field } }) => (
            <FormItem>
              <FormLabel>到期日</FormLabel>
              <FormControl>
                <DatePicker {...dueLimits} {...field} onValueChange={onChange} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">儲存</Button>
        {saved && <p className="text-sm text-muted-foreground">已儲存：{saved}</p>}
      </form>
    </Form>
  );
}

export const WithForm: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "元件只標示錯誤狀態，錯誤訊息由表單顯示。無法辨識的文字會原樣傳給 `onValueChange`，不會變成空值；用 `@coss-app/ui/lib/date-text` 的 `getDateError` 檢查格式與範圍並取得訊息。",
      },
    },
  },
  render: () => <DueForm />,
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
