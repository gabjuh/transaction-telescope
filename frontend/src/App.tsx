import './App.css';

import * as Papa from 'papaparse';
import { useCallback, useEffect, useMemo, useState } from 'react';

import DataTable from './components/DataTable';
import FileSelector from './components/FileSelector';
import Toolbar from './components/Toolbar';
import useLocalStorage from './hooks/useLocalStorage';
import { formatDateToYYYYMMDD, parseGermanDate } from './utils/dateUtils';

interface CsvRow {
  [key: string]: any; // Change to any to allow Date objects
}

function App() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [csvData, setCsvData] = useState<CsvRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useLocalStorage<string>("searchTerm", "");
  const [sortColumn, setSortColumn] = useLocalStorage<string | null>(
    "sortColumn",
    null,
  );
  const [sortDirection, setSortDirection] = useLocalStorage<
    "asc" | "desc" | null
  >("sortDirection", null);
  const [visibleColumns, setVisibleColumns] = useLocalStorage<string[]>(
    "visibleColumns",
    [],
  );
  const [printTitle, setPrintTitle] = useLocalStorage<string>("printTitle", "");
  const [printNotes, setPrintNotes] = useLocalStorage<string>("printNotes", "");

  const [startDate, setStartDate] = useLocalStorage<string>("startDate", "");
  const [endDate, setEndDate] = useLocalStorage<string>("endDate", "");
  const [selectedYear, setSelectedYear] = useLocalStorage<string>(
    "selectedYear",
    "All",
  );

  const [pageSize, setPageSize] = useLocalStorage<number>("pageSize", 25);
  const [currentPage, setCurrentPage] = useLocalStorage<number>(
    "currentPage",
    1,
  );

  const handlePageChange = useCallback(
    (page: number) => {
      setCurrentPage(page);
    },
    [setCurrentPage],
  );

  const handlePageSizeChange = useCallback(
    (size: number) => {
      setPageSize(size);
      setCurrentPage(1); // Reset to first page when changing page size
    },
    [setPageSize, setCurrentPage],
  );

  const fetchCsvData = useCallback(
    async (filename: string) => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/file/${filename}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const text = await response.text();
        Papa.parse<CsvRow>(text, {
          header: true,
          skipEmptyLines: true,
          delimiter: ";",
          complete: (results: Papa.ParseResult<CsvRow>) => {
            const processedData = results.data.map((row) => {
              const newRow: CsvRow = { ...row };
              if (newRow.Buchungstag) {
                newRow.Buchungstag = parseGermanDate(newRow.Buchungstag);
              }
              if (newRow.Valutadatum) {
                newRow.Valutadatum = parseGermanDate(newRow.Valutadatum);
              }
              // Add other date columns if necessary
              return newRow;
            });
            setHeaders(results.meta.fields || []);
            setCsvData(processedData);
            // Initialize visible columns if not set
            if (visibleColumns.length === 0 && results.meta.fields) {
              setVisibleColumns(results.meta.fields);
            }
          },
          error: (err: Error) => {
            console.error("Error parsing CSV:", err);
            setError("Error parsing CSV data.");
          },
        });
      } catch (err) {
        console.error("Failed to fetch CSV data:", err);
        setError("Failed to fetch CSV data.");
      } finally {
        setLoading(false);
      }
    },
    [visibleColumns],
  );

  useEffect(() => {
    if (selectedFile) {
      fetchCsvData(selectedFile);
    }
  }, [selectedFile, fetchCsvData]);

  useEffect(() => {
    if (selectedYear === "All") {
      setStartDate("");
      setEndDate("");
    } else if (selectedYear && selectedYear !== "Custom") {
      const year = parseInt(selectedYear);
      if (!isNaN(year)) {
        setStartDate(`${year}-01-01`);
        setEndDate(`${year}-12-31`);
      }
    }
  }, [selectedYear, setStartDate, setEndDate]);

  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const startYear = start.getFullYear();
      const endYear = end.getFullYear();
      if (
        startYear === endYear &&
        start.getMonth() === 0 &&
        start.getDate() === 1 &&
        end.getMonth() === 11 &&
        end.getDate() === 31
      ) {
        setSelectedYear(startYear.toString());
      } else {
        setSelectedYear("Custom");
      }
    } else if (selectedYear !== "All") {
      setSelectedYear("All");
    }
  }, [startDate, endDate, setSelectedYear]);

  const handleFileSelect = useCallback((filename: string) => {
    setSelectedFile(filename);
  }, []);

  const handleSearchChange = useCallback(
    (term: string) => {
      setSearchTerm(term);
    },
    [setSearchTerm],
  );

  const handleSortChange = useCallback(
    (column: string) => {
      if (sortColumn === column) {
        if (sortDirection === "asc") {
          setSortDirection("desc");
        }
      } else {
        setSortColumn(column);
        setSortDirection("asc");
      }
    },
    [sortColumn, sortDirection, setSortColumn, setSortDirection],
  );

  const handleVisibleColumnsChange = useCallback(
    (cols: string[]) => {
      setVisibleColumns(cols);
    },
    [setVisibleColumns],
  );

  const uniqueYears = useMemo(() => {
    const years = new Set<string>();
    csvData.forEach((row) => {
      // Assuming there's a 'Buchungstag' column in the CSV
      if (row.Buchungstag instanceof Date) {
        const fullYear = row.Buchungstag.getFullYear().toString();
        if (!isNaN(parseInt(fullYear))) {
          years.add(fullYear);
        }
      }
    });
    const sortedYears = Array.from(years).sort(
      (a, b) => parseInt(b) - parseInt(a),
    );
    return ["All", ...sortedYears, "Custom"];
  }, [csvData]);

  const { minDate, maxDate } = useMemo(() => {
    let min: Date | null = null;
    let max: Date | null = null;
    csvData.forEach((row) => {
      if (row.Buchungstag instanceof Date) {
        if (!min || row.Buchungstag < min) min = row.Buchungstag;
        if (!max || row.Buchungstag > max) max = row.Buchungstag;
      }
    });
    return {
      minDate: min ? formatDateToYYYYMMDD(min) : "",
      maxDate: max ? formatDateToYYYYMMDD(max) : "",
    };
  }, [csvData]);

  const filteredData = useMemo(() => {
    let filtered = csvData;

    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      filtered = filtered.filter((row) =>
        Object.values(row).some((value) =>
          String(value).toLowerCase().includes(lowerCaseSearchTerm),
        ),
      );
    }

    const startFilterDate = startDate ? new Date(startDate) : null;
    const endFilterDate = endDate ? new Date(endDate) : null;

    filtered = filtered.filter((row) => {
      let matchesDate = true;
      let matchesYear = true;

      // Filter by start and end date
      if (row.Buchungstag instanceof Date) {
        if (startFilterDate && row.Buchungstag < startFilterDate) {
          matchesDate = false;
        }
        if (endFilterDate && row.Buchungstag > endFilterDate) {
          matchesDate = false;
        }
      } else if (startFilterDate || endFilterDate) {
        matchesDate = false; // If there's a date filter but no valid date in row
      }

      // Filter by selected year (only if not Custom)
      if (selectedYear && selectedYear !== "All" && selectedYear !== "Custom") {
        if (row.Buchungstag instanceof Date) {
          matchesYear =
            row.Buchungstag.getFullYear().toString() === selectedYear;
        } else {
          matchesYear = false; // If there's a year filter but no valid date in row
        }
      }

      return matchesDate && matchesYear;
    });

    return filtered;
  }, [csvData, searchTerm, startDate, endDate, selectedYear]);

  const sortedData = useMemo(() => {
    if (!sortColumn || !sortDirection) return filteredData;
    return [...filteredData].sort((a, b) => {
      const aValue = a[sortColumn];
      const bValue = b[sortColumn];

      if (aValue === undefined || bValue === undefined) return 0;

      // Special handling for Date objects
      if (aValue instanceof Date && bValue instanceof Date) {
        if (sortDirection === "asc") {
          return aValue.getTime() - bValue.getTime();
        } else {
          return bValue.getTime() - aValue.getTime();
        }
      }

      // Fallback for string comparison
      if (sortDirection === "asc") {
        return String(aValue).localeCompare(String(bValue));
      } else {
        return String(bValue).localeCompare(String(aValue));
      }
    });
  }, [filteredData, sortColumn, sortDirection]);

  // Reset to first page when data changes (filtering, sorting, etc.)
  useEffect(() => {
    setCurrentPage(1);
  }, [sortedData, setCurrentPage]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="App">
      <header className="app-header">
        <svg
          className="app-logo"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <h1>Transaction Telescope</h1>
      </header>

      <div
        className="print-only-section"
        data-print-title={printTitle}
        data-print-notes={printNotes}
      >
        <input
          type="text"
          placeholder="Title for Print"
          value={printTitle}
          onChange={(e) => setPrintTitle(e.target.value)}
        />
        <textarea
          placeholder="Notes for Print"
          value={printNotes}
          onChange={(e) => setPrintNotes(e.target.value)}
        ></textarea>
      </div>

      <div className="controls-section">
        <div className="controls-row1">
          <FileSelector onFileSelect={handleFileSelect} />
          <div className="search-and-print">
            <div className="search-filter">
              <label htmlFor="search-input">Search:</label>
              <input
                id="search-input"
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Filter by keyword"
              />
            </div>
            <button className="print-button" onClick={handlePrint}>
              Print Results
            </button>
          </div>
        </div>
        <div className="controls-row2">
          <div className="date-filters">
            <div className="date-filter">
              <label htmlFor="start-date">Start Date:</label>
              <input
                id="start-date"
                type="date"
                value={startDate}
                min={minDate}
                max={endDate || maxDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="date-filter">
              <label htmlFor="end-date">End Date:</label>
              <input
                id="end-date"
                type="date"
                value={endDate}
                min={startDate || minDate}
                max={maxDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="year-filter">
              <label htmlFor="year-select">Year:</label>
              <select
                id="year-select"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                {uniqueYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <Toolbar
          columns={headers}
          visibleColumns={visibleColumns}
          onVisibleColumnsChange={handleVisibleColumnsChange}
        />
      </div>

      {loading && <p>Loading CSV data...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && csvData.length > 0 && (
        <main className="data-section">
          <DataTable
            data={sortedData}
            columns={headers}
            visibleColumns={visibleColumns}
            currentSortColumn={sortColumn}
            currentSortDirection={sortDirection}
            onSortChange={handleSortChange}
            printTitle={printTitle}
            printNotes={printNotes}
            pageSize={pageSize}
            currentPage={currentPage}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </main>
      )}
      {!loading && !error && csvData.length === 0 && selectedFile && (
        <p>No data found in {selectedFile}.</p>
      )}
    </div>
  );
}

export default App;
