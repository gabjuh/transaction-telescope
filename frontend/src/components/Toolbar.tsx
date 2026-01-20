interface ToolbarProps {
  columns: string[];
  visibleColumns: string[];
  onVisibleColumnsChange: (visibleColumns: string[]) => void;
}

const Toolbar = ({
  columns,
  visibleColumns,
  onVisibleColumnsChange,
}: ToolbarProps) => {
  const handleColumnToggle = (column: string) => {
    const newVisibleColumns = visibleColumns.includes(column)
      ? visibleColumns.filter((c) => c !== column)
      : [...visibleColumns, column];
    onVisibleColumnsChange(newVisibleColumns);
  };

  return (
    <div className="column-visibility">
      <span>Show Columns:</span>
      <div className="checkboxes">
        {columns.map((col) => (
          <label key={col}>
            <input
              type="checkbox"
              checked={visibleColumns.includes(col)}
              onChange={() => handleColumnToggle(col)}
            />
            <span>{col}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default Toolbar;
