"use client"

import * as React from "react"
import {
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  functionalUpdate,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type Column,
  type ColumnDef,
  type ColumnVisibilityState,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type Updater,
} from "@tanstack/react-table"
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  Settings2Icon,
} from "lucide-react"
import { compareValues } from "@/lib/compare-values"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import {
  Pagination,
  PaginationContent,
  PaginationInfo,
  PaginationItem,
} from "@/components/ui/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type DataTableColumnMeta = {
  label?: string
  align?: "left" | "right"
}

const features = tableFeatures({
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  columnMeta: metaHelper<DataTableColumnMeta>(),
})

type DataTableFeatures = typeof features
type DataTableColumn<TData extends RowData> = ColumnDef<
  DataTableFeatures,
  TData
>

type DataTableProps<TData extends RowData> = {
  columns: DataTableColumn<TData>[]
  data: TData[]
  getRowId: (row: TData) => string
  label: string
  className?: string
  toolbar?: React.ReactNode
  empty?: React.ReactNode
  loading?: boolean
  columnMenu?: boolean
  selectable?: boolean
  selectionActions?: React.ReactNode
  paginated?: boolean
  manual?: boolean
  rowCount?: number
  sorting?: SortingState
  defaultSorting?: SortingState
  onSortingChange?: (sorting: SortingState) => void
  pagination?: PaginationState
  defaultPageSize?: number
  onPaginationChange?: (pagination: PaginationState) => void
  columnVisibility?: ColumnVisibilityState
  defaultColumnVisibility?: ColumnVisibilityState
  onColumnVisibilityChange?: (visibility: ColumnVisibilityState) => void
  rowSelection?: RowSelectionState
  onRowSelectionChange?: (selection: RowSelectionState) => void
}

const SKELETON_ROWS = 5

function useControllable<T>(
  prop: T | undefined,
  initial: T,
  onChange?: (value: T) => void
) {
  const [inner, setInner] = React.useState(initial)
  const value = prop ?? inner

  function update(updater: Updater<T>) {
    const next = functionalUpdate(updater, value)
    setInner(next)
    onChange?.(next)
  }

  return [value, update] as const
}

function getColumnLabel<TData extends RowData>(
  column: Column<DataTableFeatures, TData>
) {
  const { meta, header } = column.columnDef
  return meta?.label ?? (typeof header === "string" ? header : "")
}

function alignClass(meta?: DataTableColumnMeta) {
  return meta?.align === "right" && "text-right tabular-nums"
}

function SortButton<TData extends RowData>({
  column,
  children,
}: {
  column: Column<DataTableFeatures, TData>
  children: React.ReactNode
}) {
  const direction = column.getIsSorted()
  const Icon =
    direction === "asc"
      ? ArrowUpIcon
      : direction === "desc"
        ? ArrowDownIcon
        : ChevronsUpDownIcon

  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className={cn(
        "relative -mx-1 inline-flex cursor-pointer items-center gap-1 rounded-sm px-1 outline-none select-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:before:absolute pointer-coarse:before:-inset-y-2 pointer-coarse:before:inset-x-0",
        direction && "font-semibold text-foreground"
      )}
    >
      {children}
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
    </button>
  )
}

const menuRowClass =
  "flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

function MenuDrawer({
  icon,
  title,
  className,
  children,
}: {
  icon: React.ReactNode
  title: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger render={<Button variant="outline" className={className} />}>
        {icon}
        {title}
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>
        <div className="min-h-0 overflow-y-auto p-2">{children}</div>
        <DrawerFooter>
          <DrawerClose render={<Button />}>完成</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

function stickyClass(index: number, selectable: boolean) {
  return (
    index === 0 && cn("sticky z-10 bg-card", selectable ? "left-9" : "left-0")
  )
}

const bodyCellClass =
  "in-data-[state=selected]:shadow-[inset_0_1px_0_var(--primary),inset_0_-1px_0_var(--primary)]"

const bodyEdgeClass =
  "in-data-[state=selected]:shadow-[inset_1px_1px_0_var(--primary),inset_0_-1px_0_var(--primary)]"

function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  label,
  className,
  toolbar,
  empty,
  loading = false,
  columnMenu = true,
  selectable = false,
  selectionActions,
  paginated = true,
  manual = false,
  rowCount,
  sorting: sortingProp,
  defaultSorting = [],
  onSortingChange,
  pagination: paginationProp,
  defaultPageSize = 20,
  onPaginationChange,
  columnVisibility: visibilityProp,
  defaultColumnVisibility = {},
  onColumnVisibilityChange,
  rowSelection: selectionProp,
  onRowSelectionChange,
}: DataTableProps<TData>) {
  const isMobile = useIsMobile()
  const [sorting, setSorting] = useControllable(
    sortingProp,
    defaultSorting,
    onSortingChange
  )
  const [pagination, setPagination] = useControllable(
    paginationProp,
    { pageIndex: 0, pageSize: defaultPageSize },
    onPaginationChange
  )
  const [columnVisibility, setColumnVisibility] = useControllable(
    visibilityProp,
    defaultColumnVisibility,
    onColumnVisibilityChange
  )
  const [rowSelection, setRowSelection] = useControllable(
    selectionProp,
    {},
    onRowSelectionChange
  )

  const totalUnknown = manual && paginated && rowCount === undefined
  const total = manual ? (rowCount ?? data.length) : data.length
  const pageSize = paginated ? pagination.pageSize : Math.max(total, 1)
  const pageCount = Math.max(Math.ceil(total / pageSize), 1)
  const pageIndex = !paginated
    ? 0
    : totalUnknown
      ? pagination.pageIndex
      : Math.min(pagination.pageIndex, pageCount - 1)
  const firstRow = pageIndex * pageSize + 1
  const lastRow = totalUnknown
    ? pageIndex * pageSize + data.length
    : Math.min((pageIndex + 1) * pageSize, total)
  const hasNextPage = totalUnknown
    ? data.length >= pageSize
    : pageIndex < pageCount - 1

  const pageOutOfRange =
    manual &&
    paginated &&
    !loading &&
    total > 0 &&
    pageIndex !== pagination.pageIndex

  React.useEffect(() => {
    if (pageOutOfRange) {
      setPagination((previous) => ({ ...previous, pageIndex }))
    }
  }, [pageOutOfRange, pageIndex])

  const selectedIds = Object.keys(rowSelection)
  const dataIds =
    selectable && !manual && !loading && data.length > 0 && selectedIds.length > 0
      ? new Set(data.map(getRowId))
      : undefined
  const selectionStale =
    dataIds !== undefined && selectedIds.some((id) => !dataIds.has(id))

  React.useEffect(() => {
    if (dataIds && selectionStale) {
      setRowSelection((previous) =>
        Object.fromEntries(
          Object.entries(previous).filter(([id]) => dataIds.has(id))
        )
      )
    }
  }, [selectionStale])

  const table = useTable({
    features,
    columns,
    data,
    getRowId,
    defaultColumn: {
      sortFn: (left, right, columnId) =>
        compareValues(left.getValue(columnId), right.getValue(columnId)),
    },
    state: {
      sorting,
      pagination: { pageIndex, pageSize },
      columnVisibility,
      rowSelection,
    },
    autoResetPageIndex: false,
    sortDescFirst: false,
    enableRowSelection: selectable,
    manualSorting: manual,
    manualPagination: manual,
    rowCount: total,
    onSortingChange: (updater) => {
      setSorting(updater)
      if (pagination.pageIndex !== 0) {
        setPagination((previous) => ({ ...previous, pageIndex: 0 }))
      }
    },
    onPaginationChange: (updater) =>
      setPagination((previous) =>
        functionalUpdate(updater, { ...previous, pageIndex })
      ),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
  })

  const rows = table.getRowModel().rows
  const visibleColumns = table.getVisibleLeafColumns()
  const hideableColumns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanHide() && getColumnLabel(column))
  const sortableColumns = visibleColumns.filter(
    (column) => column.getCanSort() && getColumnLabel(column)
  )
  const visibleHideable = hideableColumns.filter((column) =>
    column.getIsVisible()
  ).length
  const selectedCount = Object.values(rowSelection).filter(Boolean).length
  const allPageSelected = table.getIsAllPageRowsSelected()
  const showSkeleton = loading && rows.length === 0
  const showEmpty = !loading && rows.length === 0
  const footerGroups =
    rows.length > 0 && visibleColumns.some((column) => column.columnDef.footer)
      ? table.getFooterGroups()
      : []
  const columnSpan = visibleColumns.length + (selectable ? 1 : 0)
  const emptyContent = empty ?? (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>沒有資料</EmptyTitle>
      </EmptyHeader>
    </Empty>
  )

  const pageCheckbox = (
    <Checkbox
      aria-label="選取本頁全部"
      checked={allPageSelected}
      indeterminate={!allPageSelected && table.getIsSomePageRowsSelected()}
      disabled={rows.length === 0}
      onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked)}
    />
  )

  return (
    <div
      data-slot="data-table"
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
    >
      {(toolbar || columnMenu || (isMobile && sortableColumns.length > 0)) && (
        <div
          data-slot="data-table-toolbar"
          className="flex flex-wrap items-center gap-2"
        >
          {toolbar}
          {isMobile && sortableColumns.length > 0 && (
            <MenuDrawer icon={<ArrowUpDownIcon data-icon="inline-start" />} title="排序">
              {sortableColumns.map((column) => {
                const direction = column.getIsSorted()
                return (
                  <button
                    key={column.id}
                    type="button"
                    aria-pressed={Boolean(direction)}
                    onClick={() => column.toggleSorting()}
                    className={cn(
                      menuRowClass,
                      direction && "font-semibold text-primary dark:text-primary-muted-foreground"
                    )}
                  >
                    {getColumnLabel(column)}
                    {direction && (
                      <span>{direction === "asc" ? "升冪" : "降冪"}</span>
                    )}
                  </button>
                )
              })}
            </MenuDrawer>
          )}
          {isMobile && columnMenu && hideableColumns.length > 0 && (
            <MenuDrawer
              icon={<Settings2Icon data-icon="inline-start" />}
              title="欄位"
              className="ml-auto"
            >
              {hideableColumns.map((column) => (
                <label key={column.id} className={menuRowClass}>
                  {getColumnLabel(column)}
                  <Checkbox
                    checked={column.getIsVisible()}
                    disabled={column.getIsVisible() && visibleHideable === 1}
                    onCheckedChange={(checked) =>
                      column.toggleVisibility(checked)
                    }
                  />
                </label>
              ))}
            </MenuDrawer>
          )}
          {!isMobile && columnMenu && hideableColumns.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="outline" className="ml-auto" />}
              >
                <Settings2Icon data-icon="inline-start" />
                欄位
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="max-h-80 w-auto min-w-40 overflow-y-auto"
              >
                {hideableColumns.map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    closeOnClick={false}
                    checked={column.getIsVisible()}
                    disabled={column.getIsVisible() && visibleHideable === 1}
                    onCheckedChange={(checked) =>
                      column.toggleVisibility(checked)
                    }
                  >
                    {getColumnLabel(column)}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      )}

      {selectable && selectedCount > 0 && (
        <div
          data-slot="data-table-selection"
          className="flex min-h-10 flex-wrap items-center gap-2 rounded-lg bg-selection px-4 py-1 text-sm"
        >
          <span aria-live="polite" className="tabular-nums">
            已選 {selectedCount} 筆
          </span>
          {!manual && allPageSelected && selectedCount < total && (
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={() => table.toggleAllRowsSelected(true)}
            >
              選取全部 {total} 筆
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setRowSelection({})}
          >
            清除選取
          </Button>
          {selectionActions && (
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {selectionActions}
            </div>
          )}
        </div>
      )}

      {loading && (
        <span role="status" className="sr-only">
          載入中…
        </span>
      )}

      {isMobile ? (
        <div data-slot="data-table-cards" aria-busy={loading}>
          {selectable && rows.length > 0 && (
            <label className="mb-3 flex min-h-11 items-center gap-3 text-sm">
              {pageCheckbox}
              選取本頁全部
            </label>
          )}
          {showEmpty && emptyContent}
          <ul aria-label={label} className="flex flex-col gap-3">
            {showSkeleton &&
              Array.from({ length: SKELETON_ROWS }, (_, index) => (
                <li
                  key={index}
                  className="flex flex-col gap-3 rounded-lg border p-4"
                >
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4" />
                  <Skeleton className="h-4" />
                </li>
              ))}
            {rows.map((row) => {
              const [title, ...cells] = row.getVisibleCells()
              return (
                <li
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className="flex flex-col gap-3 rounded-lg border p-4 text-sm data-[state=selected]:border-primary data-[state=selected]:bg-selection"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    {selectable && (
                      <Checkbox
                        aria-label={`選取第 ${row.getDisplayIndex() + 1} 筆`}
                        checked={row.getIsSelected()}
                        onCheckedChange={(checked) =>
                          row.toggleSelected(checked)
                        }
                      />
                    )}
                    {title && (
                      <div className="min-w-0 font-semibold wrap-break-word">
                        <table.FlexRender cell={title} />
                      </div>
                    )}
                  </div>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                    {cells.map((cell) => (
                      <React.Fragment key={cell.id}>
                        <dt className="text-muted-foreground">
                          {getColumnLabel(cell.column)}
                        </dt>
                        <dd className="min-w-0 text-right wrap-break-word tabular-nums">
                          <table.FlexRender cell={cell} />
                        </dd>
                      </React.Fragment>
                    ))}
                  </dl>
                </li>
              )
            })}
          </ul>
          {footerGroups.length > 0 && (
            <dl
              data-slot="data-table-card-footer"
              className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t pt-3 text-sm font-semibold"
            >
              {footerGroups[0].headers
                .filter((header) => header.column.columnDef.footer)
                .map((header) => (
                  <React.Fragment key={header.id}>
                    <dt>{getColumnLabel(header.column)}</dt>
                    <dd className="text-right tabular-nums">
                      <table.FlexRender footer={header} />
                    </dd>
                  </React.Fragment>
                ))}
            </dl>
          )}
        </div>
      ) : (
        <div className="*:data-[slot=table-container]:scroll-fade-e">
          <Table aria-label={label} aria-busy={loading}>
            <TableHeader>
              {table.getHeaderGroups().map((group, groupIndex, groups) => (
                <TableRow key={group.id}>
                  {selectable && (
                    <TableHead scope="col" className="sticky left-0 z-10 w-9 bg-card">
                      {groupIndex === groups.length - 1 && pageCheckbox}
                    </TableHead>
                  )}
                  {group.headers.map((header, index) => {
                    const canSort =
                      header.subHeaders.length === 0 && header.column.getCanSort()
                    const direction = header.column.getIsSorted()
                    return (
                      <TableHead
                        key={header.id}
                        scope={header.colSpan > 1 ? "colgroup" : "col"}
                        colSpan={header.colSpan}
                        aria-sort={
                          direction
                            ? direction === "asc"
                              ? "ascending"
                              : "descending"
                            : undefined
                        }
                        className={cn(
                          alignClass(header.column.columnDef.meta),
                          header.colSpan === 1 && stickyClass(index, selectable)
                        )}
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <SortButton column={header.column}>
                            <table.FlexRender header={header} />
                          </SortButton>
                        ) : (
                          <table.FlexRender header={header} />
                        )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {showSkeleton &&
                Array.from({ length: SKELETON_ROWS }, (_, index) => (
                  <TableRow key={index}>
                    {Array.from({ length: columnSpan }, (_, cellIndex) => (
                      <TableCell key={cellIndex}>
                        <Skeleton className="h-4" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              {showEmpty && (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={columnSpan} className="whitespace-normal">
                    {emptyContent}
                  </TableCell>
                </TableRow>
              )}
              {rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className="bg-card dark:hover:bg-accent"
                >
                  {selectable && (
                    <TableCell
                      className={cn("sticky left-0 z-10 bg-inherit", bodyEdgeClass)}
                    >
                      <Checkbox
                        aria-label={`選取第 ${row.getDisplayIndex() + 1} 筆`}
                        checked={row.getIsSelected()}
                        onCheckedChange={(checked) => row.toggleSelected(checked)}
                      />
                    </TableCell>
                  )}
                  {row.getVisibleCells().map((cell, index) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        alignClass(cell.column.columnDef.meta),
                        stickyClass(index, selectable),
                        index === 0 && "bg-inherit",
                        index === 0 && !selectable
                          ? bodyEdgeClass
                          : bodyCellClass
                      )}
                    >
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
            {footerGroups.length > 0 && (
              <TableFooter>
                <TableRow className="hover:bg-transparent">
                  {selectable && (
                    <TableCell className="sticky left-0 z-10 bg-card" />
                  )}
                  {footerGroups[0].headers.map((header, index) => (
                    <TableCell
                      key={header.id}
                      className={cn(
                        alignClass(header.column.columnDef.meta),
                        stickyClass(index, selectable)
                      )}
                    >
                      <table.FlexRender footer={header} />
                    </TableCell>
                  ))}
                </TableRow>
              </TableFooter>
            )}
          </Table>
        </div>
      )}

      {paginated && (total > 0 || (totalUnknown && pageIndex > 0)) && (
        <Pagination aria-label={`${label}分頁`}>
          <PaginationInfo aria-live="polite">
            {total > 0 && `第 ${firstRow}–${lastRow} 筆`}
            {!totalUnknown && `，共 ${total} 筆`}
          </PaginationInfo>
          <PaginationContent>
            <PaginationItem>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="上一頁"
                disabled={loading || pageIndex === 0}
                onClick={() => table.previousPage()}
              >
                <ChevronLeftIcon />
              </Button>
            </PaginationItem>
            <PaginationItem>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="下一頁"
                disabled={loading || !hasNextPage}
                onClick={() => table.nextPage()}
              >
                <ChevronRightIcon />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}

export {
  DataTable,
  type DataTableColumn,
  type DataTableColumnMeta,
  type DataTableFeatures,
  type DataTableProps,
}
