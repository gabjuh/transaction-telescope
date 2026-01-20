export const parseGermanDate = (dateString: string): Date | null => {
  if (!dateString) return null;
  // Expected format: DD.MM.YY or DD.MM.YYYY
  const parts = dateString.match(/(\d{2})\.(\d{2})\.(\d{2,4})/);

  if (parts) {
    const day = parseInt(parts[1], 10);
    const month = parseInt(parts[2], 10) - 1; // Month is 0-indexed in JavaScript Date
    let year = parseInt(parts[3], 10);

    // Handle 2-digit years (assume 2000-2099)
    if (year < 100) {
      year += 2000;
    }

    const date = new Date(year, month, day);

    // Check if the parsed date is valid and matches the input (e.g., prevents 31.02.2023)
    if (
      date.getFullYear() === year &&
      date.getMonth() === month &&
      date.getDate() === day
    ) {
      return date;
    }
  }
  return null;
};

export const formatDateToYYYYMMDD = (date: Date | null): string => {
  if (!date) return "";
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const formatDateToDDMMYYYY = (date: Date | null): string => {
  if (!date) return "";
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${day}.${month}.${year}`;
};
