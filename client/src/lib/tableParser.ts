export function parseTableHeaders(html: string): string[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const table = doc.querySelector("table");
  
  if (!table) {
    return [];
  }
  
  const headers: string[] = [];
  
  // Check if there's a caption
  const caption = table.querySelector("caption");
  if (caption && caption.textContent?.trim()) {
    headers.push("Caption");
  }
  
  // Try to find headers in thead
  const theadHeaders = table.querySelectorAll("thead th");
  if (theadHeaders.length > 0) {
    theadHeaders.forEach((th) => {
      const text = th.textContent?.trim() || "";
      if (text) {
        headers.push(text);
      }
    });
    return headers;
  }
  
  // If no thead, try first row
  const firstRow = table.querySelector("tr");
  if (firstRow) {
    const cells = firstRow.querySelectorAll("th, td");
    cells.forEach((cell) => {
      const text = cell.textContent?.trim() || "";
      if (text) {
        headers.push(text);
      }
    });
  }
  
  return headers;
}
