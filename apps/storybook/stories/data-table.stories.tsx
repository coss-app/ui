import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "@coss-app/ui/components/badge";
import { Button } from "@coss-app/ui/components/button";
import { DataTable, type DataTableColumn } from "@coss-app/ui/components/data-table";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@coss-app/ui/components/empty";
import { Input } from "@coss-app/ui/components/input";

type Status = "待受理" | "處理中" | "已結案" | "逾期";
type Ticket = {
  id: string;
  subject: string;
  customer: string;
  status: Status;
  replies: number;
  refund: number | null;
};

const statusVariant = {
  待受理: "warning",
  處理中: "info",
  已結案: "success",
  逾期: "destructive",
} as const;

const subjects = ["無法登入會員帳號", "訂單重複扣款", "發票抬頭需更正", "商品到貨破損", "修改配送地址"];
const customers = ["王小明", "陳怡君", "張志豪", "李佳穎", "丁宗翰"];
const statuses: Status[] = ["處理中", "待受理", "已結案", "逾期"];

const tickets: Ticket[] = Array.from({ length: 23 }, (_, index) => ({
  id: `#${1001 + index}`,
  subject: subjects[index % 5],
  customer: customers[(index * 3) % 5],
  status: statuses[index % 4],
  replies: (index * 7) % 12,
  refund: index % 3 === 0 ? null : (index * 385) % 5000,
}));

const money = new Intl.NumberFormat("zh-TW");
const totalRefund = tickets.reduce((sum, ticket) => sum + (ticket.refund ?? 0), 0);

const columns: DataTableColumn<Ticket>[] = [
  { accessorKey: "id", header: "工單編號", enableHiding: false, footer: "合計" },
  { accessorKey: "subject", header: "主旨" },
  { accessorKey: "customer", header: "客戶" },
  {
    accessorKey: "status",
    header: "狀態",
    cell: ({ row }) => <Badge variant={statusVariant[row.original.status]}>{row.original.status}</Badge>,
  },
  { accessorKey: "replies", header: "回覆數", meta: { align: "right" } },
  {
    accessorKey: "refund",
    header: "退款金額",
    meta: { align: "right" },
    cell: ({ row }) => (row.original.refund === null ? "—" : money.format(row.original.refund)),
    footer: () => money.format(totalRefund),
  },
];

const getRowId = (ticket: Ticket) => ticket.id;

const meta = {
  title: "Data Display/DataTable",
  component: DataTable<Ticket>,
  argTypes: {
    columns: { control: false },
    data: { control: false },
    getRowId: { control: false },
    loading: { control: "boolean" },
    selectable: { control: "boolean" },
    columnMenu: { control: "boolean" },
    paginated: { control: "boolean" },
  },
  args: {
    columns,
    data: tickets,
    getRowId,
    label: "客服工單",
    defaultPageSize: 10,
    defaultSorting: [{ id: "id", desc: false }],
    loading: false,
    selectable: false,
    columnMenu: true,
    paginated: true,
  },
} satisfies Meta<typeof DataTable<Ticket>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Selection: Story = {
  args: { selectable: true, selectionActions: <Button variant="outline">轉派</Button> },
  parameters: {
    docs: {
      description: { story: "表頭只勾選本頁；本頁全選後可再「選取全部 N 筆」。換頁、排序不會清掉選取；已不在 `data` 裡的列（篩掉或刪除）會移出選取，並呼叫 `onRowSelectionChange`。" },
    },
  },
};

export const ServerSide: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`manual` 表示 `data` 只有目前這一頁，排序與分頁由後端處理：依 `sorting`、`pagination` 重新查詢，並傳入總筆數 `rowCount`；沒有總筆數時可省略，只顯示目前範圍。總筆數變少、目前頁已不存在時，會以最後一頁呼叫 `onPaginationChange`。改變排序時會自動回到第 1 頁。合計也要由後端提供。",
      },
    },
  },
  render: (args) => {
    const [sorting, setSorting] = React.useState([{ id: "id", desc: true }]);
    const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 5 });
    const { id, desc } = sorting[0] ?? { id: "id", desc: false };
    const key = id as keyof Ticket;
    const sorted = [...tickets].sort((a, b) => String(a[key]).localeCompare(String(b[key]), "zh-Hant", { numeric: true }));
    if (desc) sorted.reverse();
    const start = pagination.pageIndex * pagination.pageSize;
    return (
      <DataTable
        {...args}
        manual
        data={sorted.slice(start, start + pagination.pageSize)}
        rowCount={sorted.length}
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
      />
    );
  },
};

export const WithToolbar: Story = {
  render: (args) => {
    const [keyword, setKeyword] = React.useState("");
    return (
      <DataTable
        {...args}
        data={tickets.filter((ticket) => ticket.subject.includes(keyword.trim()))}
        toolbar={
          <Input
            aria-label="搜尋主旨"
            placeholder="搜尋主旨"
            className="max-w-60"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        }
        empty={
          <Empty>
            <EmptyHeader>
              <EmptyTitle>找不到符合的工單</EmptyTitle>
              <EmptyDescription>換個關鍵字，或清除搜尋條件。</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={() => setKeyword("")}>
                清除搜尋
              </Button>
            </EmptyContent>
          </Empty>
        }
      />
    );
  },
};

const wideColumns: DataTableColumn<Ticket>[] = [
  ...columns,
  ...Array.from({ length: 8 }, (_, index) => ({
    id: `month${index + 1}`,
    accessorFn: (ticket: Ticket) => (ticket.replies * (index + 3)) % 40,
    header: `${index + 1} 月處理次數`,
    meta: { align: "right" as const },
  })),
];

export const WideTable: Story = {
  args: { columns: wideColumns, selectable: true },
  parameters: { docs: { description: { story: "欄位超出寬度時可橫向捲動，首欄固定，右緣漸隱提示還有內容。" } } },
};

export const Loading: Story = { args: { data: [], loading: true } };

export const NoData: Story = { args: { data: [] } };
