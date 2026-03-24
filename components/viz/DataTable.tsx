'use client';

import { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { TableData, TableColumn } from '@/lib/types';

interface Props {
  data: TableData;
}

/* ── Cell formatters ────────────────────────────────────────────── */

function formatCell(value: unknown, column: TableColumn): React.ReactNode {
  if (value == null || value === '') return <span className="text-[var(--text-muted)]">—</span>;

  switch (column.format) {
    case 'number':
      return typeof value === 'number' ? value.toLocaleString() : String(value);

    case 'percent':
      return `${value}%`;

    case 'currency':
      return typeof value === 'number'
        ? `$${value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
        : `$${value}`;

    case 'badge': {
      const text = String(value);
      const colorMap = column.badgeColorMap ?? {};
      const bg = colorMap[text] ?? 'rgba(0,212,255,0.12)';
      const isHex = bg.startsWith('#');
      return (
        <span
          className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap"
          style={{
            background: isHex ? `${bg}22` : bg,
            color: isHex ? bg : 'var(--text-accent)',
            border: `1px solid ${isHex ? `${bg}44` : 'rgba(0,212,255,0.15)'}`,
          }}
        >
          {text}
        </span>
      );
    }

    default:
      return String(value);
  }
}

/* ── Component ──────────────────────────────────────────────────── */

export default function DataTable({ data }: Props) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const pageSize = data.config?.pageSize ?? 10;

  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () =>
      data.columns.map((col) => ({
        accessorKey: col.key,
        header: col.header,
        enableSorting: col.sortable !== false,
        cell: ({ getValue }) => formatCell(getValue(), col),
        meta: { align: col.align ?? 'left' },
      })),
    [data.columns],
  );

  const tableData = useMemo(
    () => (data.rows ?? []) as Record<string, unknown>[],
    [data.rows],
  );

  const table = useReactTable({
    data: tableData,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  if (!data.columns?.length) {
    return (
      <div className="flex items-center justify-center h-32 text-[var(--text-muted)] text-xs" style={{ fontFamily: 'var(--font-jetbrains)' }}>
        No table columns defined
      </div>
    );
  }

  const totalPages = table.getPageCount();
  const currentPage = table.getState().pagination.pageIndex + 1;
  const showPagination = tableData.length > pageSize;

  return (
    <div className="space-y-3">
      {/* Global filter */}
      {data.config?.filterable && (
        <div className="px-1">
          <input
            type="text"
            placeholder="Search..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="w-full max-w-xs bg-[var(--bg-overlay)] border border-[var(--border-subtle)] rounded-lg
                       px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]
                       outline-none focus:border-[var(--text-accent)] transition-colors"
            style={{ fontFamily: 'var(--font-inter)' }}
          />
        </div>
      )}

      {/* Table wrapper */}
      <div className="glass rounded-xl overflow-hidden border border-[var(--border-subtle)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="bg-[var(--bg-overlay)]">
                  {hg.headers.map((header) => {
                    const align = (header.column.columnDef.meta as any)?.align ?? 'left';
                    return (
                      <th
                        key={header.id}
                        className={`px-4 py-2.5 text-[var(--text-accent)] text-[10px] uppercase tracking-wider
                                    font-semibold whitespace-nowrap select-none
                                    ${header.column.getCanSort() ? 'cursor-pointer hover:text-white' : ''}
                                    text-${align}`}
                        style={{ fontFamily: 'var(--font-syne)' }}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getIsSorted() === 'asc' && <span className="opacity-80">&#9650;</span>}
                          {header.column.getIsSorted() === 'desc' && <span className="opacity-80">&#9660;</span>}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-8 text-center text-[var(--text-muted)] text-xs"
                    style={{ fontFamily: 'var(--font-jetbrains)' }}
                  >
                    No data
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-[var(--border-subtle)] hover:bg-[rgba(0,212,255,0.03)] transition-colors"
                  >
                    {row.getVisibleCells().map((cell) => {
                      const align = (cell.column.columnDef.meta as any)?.align ?? 'left';
                      return (
                        <td
                          key={cell.id}
                          className={`px-4 py-2.5 text-[var(--text-secondary)] text-xs whitespace-nowrap text-${align}`}
                          style={{ fontFamily: 'var(--font-jetbrains)' }}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {showPagination && (
        <div className="flex items-center justify-between px-1">
          <span
            className="text-[var(--text-muted)] text-[10px]"
            style={{ fontFamily: 'var(--font-jetbrains)' }}
          >
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-1.5">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="glass px-3 py-1 rounded-lg text-[10px] text-[var(--text-secondary)]
                         border border-[var(--border-subtle)]
                         enabled:hover:border-[var(--text-accent)] enabled:hover:text-[var(--text-accent)]
                         disabled:opacity-30 transition-colors"
              style={{ fontFamily: 'var(--font-jetbrains)' }}
            >
              Prev
            </button>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="glass px-3 py-1 rounded-lg text-[10px] text-[var(--text-secondary)]
                         border border-[var(--border-subtle)]
                         enabled:hover:border-[var(--text-accent)] enabled:hover:text-[var(--text-accent)]
                         disabled:opacity-30 transition-colors"
              style={{ fontFamily: 'var(--font-jetbrains)' }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
