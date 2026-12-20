// Shared formatting and export helpers used across the dashboard.

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

/** 123456.5 -> "₹1,23,456.50" (Indian digit grouping). */
export const formatINR = (value) => inr.format(Number(value || 0));

/** Quote a CSV cell when it contains a comma, quote or newline. */
const csvCell = (value) => {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/**
 * Download rows as a CSV file in the browser.
 * columns: [{ key: "description", label: "Description" }, ...]
 */
export const downloadCsv = (filename, rows, columns) => {
  const header = columns.map((c) => csvCell(c.label)).join(",");
  const lines = rows.map((row) => columns.map((c) => csvCell(row[c.key])).join(","));
  // BOM so Excel opens the ₹ sign and other UTF-8 text correctly
  const blob = new Blob(["\uFEFF" + [header, ...lines].join("\n")], {
    type: "text/csv;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
