import { useEffect, useRef, useState } from 'react';

import useLocalStorage from '../hooks/useLocalStorage';
import { formatDateToDDMMYYYY } from '../utils/dateUtils';

interface DataTableProps {
  data: Record<string, any>[];
  columns: string[];
  visibleColumns: string[];
  currentSortColumn: string | null;
  currentSortDirection: "asc" | "desc" | null;
  onSortChange: (column: string) => void;
  printTitle: string;
  printNotes: string;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const DataTable = ({
  data,
  columns,
  visibleColumns,
  currentSortColumn,
  currentSortDirection,
  onSortChange,
  printTitle,
  printNotes,
  pageSize,
  currentPage,
  onPageChange,
  onPageSizeChange,
}: DataTableProps) => {
  const [columnWidths, setColumnWidths] = useLocalStorage<
    Record<string, number>
  >("columnWidths", {});
  const [isResizing, setIsResizing] = useState(false);
  const [resizingColumn, setResizingColumn] = useState<string | null>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const startXRef = useRef<number>(0);
  const startWidthRef = useRef<number>(0);

  const DEFAULT_WIDTH = 150;
  const MIN_WIDTH = 80;
  const MAX_WIDTH = 250;

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing || !resizingColumn) return;

      const diff = e.clientX - startXRef.current;
      const newWidth = Math.max(
        MIN_WIDTH,
        Math.min(MAX_WIDTH, startXRef.current + diff),
      );

      setColumnWidths((prev) => ({
        ...prev,
        [resizingColumn]: newWidth,
      }));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setResizingColumn(null);
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, resizingColumn, setColumnWidths]);

  if (data.length === 0) {
    return <p>No data to display.</p>;
  }

  const effectiveColumns = columns.filter((col) =>
    visibleColumns.includes(col),
  );
  const colSpan = effectiveColumns.length > 0 ? effectiveColumns.length : 1;

  // Pagination
  const totalItems = data.length;
  const totalPages = pageSize === 0 ? 1 : Math.ceil(totalItems / pageSize);
  const startIndex = pageSize === 0 ? 0 : (currentPage - 1) * pageSize;
  const endIndex = pageSize === 0 ? totalItems : startIndex + pageSize;
  const paginatedData =
    pageSize === 0 ? data : data.slice(startIndex, endIndex);

  const handleHeaderClick = (column: string, e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".resize-handle")) return;
    onSortChange(column);
  };

  const getSortIcon = (column: string) => {
    if (currentSortColumn !== column) return "⇅";
    return currentSortDirection === "asc" ? "▲" : "▼";
  };

  const getColumnWidth = (column: string) => {
    return columnWidths[column] || DEFAULT_WIDTH;
  };

  const handleResizeStart = (column: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    setResizingColumn(column);
    startXRef.current = e.clientX;
    startWidthRef.current = getColumnWidth(column);
  };

  const formatValue = (value: any) => {
    if (value instanceof Date) {
      return formatDateToDDMMYYYY(value);
    }
    return String(value);
  };

  const renderPagination = () => (
    <div className="pagination">
      <div className="pagination-info">
        Showing {startIndex + 1} to {Math.min(endIndex, totalItems)} of{" "}
        {totalItems} entries
      </div>
      <div className="pagination-controls">
        <select
          value={pageSize}
          onChange={(e) => onPageSizeChange(parseInt(e.target.value) || 0)}
        >
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={0}>All</option>
        </select>
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );

  return (
    <div className="data-table-container">
      {renderPagination()}
      <table ref={tableRef} className="data-table resizable-table">
        <thead>
          <tr>
            {effectiveColumns.map((col) => (
              <th
                key={col}
                onClick={(e) => handleHeaderClick(col, e)}
                className={`sortable-header ${currentSortColumn === col ? "active-sort" : ""}`}
                style={{
                  width: `${getColumnWidth(col)}px`,
                  maxWidth: `${MAX_WIDTH}px`,
                }}
              >
                <span className="header-content">
                  <span className="header-text">{col}</span>
                  <span className="sort-icon">{getSortIcon(col)}</span>
                </span>
                <div
                  className="resize-handle"
                  onMouseDown={(e) => handleResizeStart(col, e)}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {paginatedData.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {effectiveColumns.map((col) => (
                <td
                  key={col}
                  style={{
                    width: `${getColumnWidth(col)}px`,
                    maxWidth: `${MAX_WIDTH}px`,
                  }}
                  className="resizable-cell"
                >
                  <div className="cell-content">{formatValue(row[col])}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot className="print-footer-tfoot">
          <tr>
            <td colSpan={colSpan}>
              <div className="print-footer-content">
                <div className="footer-left">Transaction Telescope</div>
                <div className="footer-right">
                  Page <span className="page-number"></span> of{" "}
                  <span className="total-pages"></span>
                </div>
              </div>
            </td>
          </tr>
        </tfoot>
      </table>
      {renderPagination()}
    </div>
  );
};

export default DataTable;
