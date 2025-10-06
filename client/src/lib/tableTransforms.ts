import { MobilePattern } from "@/components/PatternSelector";

export interface FieldMapping {
  header: string[];
  primary: string[];
  secondary: string[];
  footer: string[];
}

export function extractTableHeaders(tableElement: HTMLTableElement): string[] {
  const headers: string[] = [];
  
  // Try to find headers in thead
  const headerCells = tableElement.querySelectorAll("thead th");
  if (headerCells.length > 0) {
    headerCells.forEach((th) => {
      headers.push(th.textContent?.trim() || "");
    });
  } else {
    // If no thead, try first row
    const firstRow = tableElement.querySelector("tr");
    if (firstRow) {
      const cells = firstRow.querySelectorAll("th, td");
      cells.forEach((cell) => {
        headers.push(cell.textContent?.trim() || "");
      });
    }
  }
  
  // Check if there's a caption and add it as a virtual field (at the end, not beginning)
  const caption = tableElement.querySelector("caption");
  if (caption && caption.textContent?.trim()) {
    headers.push("Caption");
  }
  
  return headers;
}

export function applyTransform(
  html: string,
  css: string,
  pattern: MobilePattern,
  customMapping?: FieldMapping
): { html: string; css: string; tableCount: number } {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const tables = doc.querySelectorAll("table");
  
  if (tables.length === 0) {
    return { html, css, tableCount: 0 };
  }

  let transformedCss = css;
  let transformedHtml = html;

  switch (pattern) {
    case "css-stacked":
      transformedCss = applyCSSStacked(css, tables, customMapping);
      transformedHtml = addDataLabels(doc, tables, customMapping);
      break;
    case "card-list":
      transformedHtml = applyCardList(doc, tables, customMapping);
      transformedCss = css + getCardListStyles();
      break;
    case "details-summary":
      transformedHtml = applyDetailsSummary(doc, tables, customMapping);
      transformedCss = css + getDetailsSummaryStyles();
      break;
    case "accordion-rows":
      transformedHtml = applyAccordionRows(doc, tables, customMapping);
      transformedCss = css + getAccordionStyles();
      break;
    case "horizontal-scroll":
      transformedHtml = applyHorizontalScroll(doc, tables, customMapping);
      transformedCss = css + getHorizontalScrollStyles();
      break;
    case "two-column-cards":
      transformedHtml = applyTwoColumnCards(doc, tables, customMapping);
      transformedCss = css + getTwoColumnCardsStyles();
      break;
    case "gallery-facts":
      transformedHtml = applyGalleryFacts(doc, tables, customMapping);
      transformedCss = css + getGalleryFactsStyles();
      break;
    default:
      return { html, css, tableCount: tables.length };
  }

  return {
    html: transformedHtml,
    css: transformedCss,
    tableCount: tables.length,
  };
}

function addDataLabels(doc: Document, tables: NodeListOf<HTMLTableElement>, customMapping?: FieldMapping): string {
  tables.forEach((table) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    const caption = table.querySelector("caption");
    const captionText = caption?.textContent?.trim() || "";
    
    rows.forEach((row) => {
      const cells = row.querySelectorAll("td");
      
      // If custom mapping is provided, filter cells based on mapping
      if (customMapping && (customMapping.header.length > 0 || customMapping.primary.length > 0 || customMapping.secondary.length > 0 || customMapping.footer.length > 0)) {
        // Get all fields in order from custom mapping (exclude "Caption" since it's not a column)
        const allMappedFields = [
          ...customMapping.header,
          ...customMapping.primary,
          ...customMapping.secondary,
          ...customMapping.footer
        ].filter(field => field !== "Caption");
        
        // Hide cells not in the mapping
        cells.forEach((cell, index) => {
          const headerName = headers[index];
          if (!allMappedFields.includes(headerName)) {
            cell.style.display = "none";
          } else if (!cell.hasAttribute("data-label") && headerName) {
            cell.setAttribute("data-label", headerName);
          }
        });
      } else {
        // Default behavior: add data-label to all cells
        cells.forEach((cell, index) => {
          if (!cell.hasAttribute("data-label") && headers[index]) {
            cell.setAttribute("data-label", headers[index]);
          }
        });
      }
    });
  });
  
  return doc.body.innerHTML;
}

function applyCSSStacked(css: string, tables: NodeListOf<HTMLTableElement>, customMapping?: FieldMapping): string {
  // Check if Caption is included in custom mapping
  const showCaption = customMapping && (
    customMapping.header.includes("Caption") ||
    customMapping.primary.includes("Caption") ||
    customMapping.secondary.includes("Caption") ||
    customMapping.footer.includes("Caption")
  );
  
  return css + `
@media (max-width: 600px) {
  table, thead, tbody, th, td, tr {
    display: block;
  }
  
  thead tr {
    position: absolute;
    top: -9999px;
    left: -9999px;
  }
  
  ${!showCaption ? `caption { display: none; }` : ''}
  
  tr {
    margin-bottom: 1rem;
    border: 1px solid #ddd;
    border-radius: 4px;
    padding: 0.5rem;
  }
  
  td {
    border: none;
    position: relative;
    padding-left: 50%;
    padding-top: 0.5rem;
    padding-bottom: 0.5rem;
  }
  
  td::before {
    content: attr(data-label);
    position: absolute;
    left: 0.5rem;
    width: 45%;
    font-weight: bold;
    white-space: nowrap;
  }
}
`;
}

function applyCardList(doc: Document, tables: NodeListOf<HTMLTableElement>, customMapping?: FieldMapping): string {
  tables.forEach((table, tableIndex) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    const caption = table.querySelector("caption");
    const captionText = caption?.textContent?.trim() || "";
    
    // Add a class to the table for desktop display
    table.classList.add("responsive-table");
    table.setAttribute("data-mobile-pattern", "card-list");
    
    const container = doc.createElement("div");
    container.setAttribute("role", "list");
    container.className = "card-list-container";
    
    rows.forEach((row, rowIndex) => {
      const card = doc.createElement("div");
      card.setAttribute("role", "listitem");
      card.className = "card";
      card.id = `card-${rowIndex}`;
      
      const cells = row.querySelectorAll("td");
      
      // Helper to get cell content by header name
      const getCellByHeader = (headerName: string) => {
        if (headerName === "Caption") {
          return captionText;
        }
        const headerIndex = headers.indexOf(headerName);
        return headerIndex >= 0 ? cells[headerIndex]?.textContent || "" : "";
      };
      
      // Use custom mapping if provided and any zone has fields
      const hasCustomMapping = customMapping && (
        customMapping.header.length > 0 || 
        customMapping.primary.length > 0 || 
        customMapping.secondary.length > 0 || 
        customMapping.footer.length > 0
      );
      
      if (hasCustomMapping) {
        // Header section
        if (customMapping.header.length > 0) {
          const headerSection = doc.createElement("div");
          headerSection.className = "card-header";
          customMapping.header.forEach((headerName) => {
            const value = getCellByHeader(headerName);
            if (value) {
              const headerItem = doc.createElement("span");
              headerItem.className = "card-header-item";
              headerItem.textContent = value;
              headerSection.appendChild(headerItem);
            }
          });
          if (headerSection.children.length > 0) {
            card.appendChild(headerSection);
          }
        }
        
        // Primary content section
        if (customMapping.primary.length > 0) {
          const primarySection = doc.createElement("div");
          primarySection.className = "card-primary";
          customMapping.primary.forEach((headerName) => {
            const value = getCellByHeader(headerName);
            if (value) {
              const field = doc.createElement("div");
              field.className = "card-field";
              field.innerHTML = `<strong>${headerName}:</strong> ${value}`;
              primarySection.appendChild(field);
            }
          });
          if (primarySection.children.length > 0) {
            card.appendChild(primarySection);
          }
        }
        
        // Secondary content section
        if (customMapping.secondary.length > 0) {
          const secondarySection = doc.createElement("div");
          secondarySection.className = "card-secondary";
          customMapping.secondary.forEach((headerName) => {
            const value = getCellByHeader(headerName);
            if (value) {
              const field = doc.createElement("div");
              field.className = "card-field";
              field.innerHTML = `<strong>${headerName}:</strong> ${value}`;
              secondarySection.appendChild(field);
            }
          });
          if (secondarySection.children.length > 0) {
            card.appendChild(secondarySection);
          }
        }
        
        // Footer section
        if (customMapping.footer.length > 0) {
          const footerSection = doc.createElement("div");
          footerSection.className = "card-footer";
          customMapping.footer.forEach((headerName) => {
            const value = getCellByHeader(headerName);
            if (value) {
              const footerItem = doc.createElement("span");
              footerItem.className = "card-footer-item";
              footerItem.textContent = `${headerName}: ${value}`;
              footerSection.appendChild(footerItem);
            }
          });
          if (footerSection.children.length > 0) {
            card.appendChild(footerSection);
          }
        }
      } else {
        // Default behavior: first cell as title, rest as fields
        const cardTitle = doc.createElement("h3");
        cardTitle.className = "card-title";
        cardTitle.id = `card-title-${rowIndex}`;
        cardTitle.textContent = cells[0]?.textContent || `Item ${rowIndex + 1}`;
        card.appendChild(cardTitle);
        
        const content = doc.createElement("div");
        content.className = "card-content";
        content.setAttribute("aria-describedby", `card-title-${rowIndex}`);
        
        cells.forEach((cell, cellIndex) => {
          if (cellIndex === 0) return;
          const field = doc.createElement("div");
          field.className = "card-field";
          field.innerHTML = `<strong>${headers[cellIndex]}:</strong> ${cell.textContent}`;
          content.appendChild(field);
        });
        
        card.appendChild(content);
      }
      
      container.appendChild(card);
    });
    
    // Insert the card container after the table instead of replacing it
    table.parentNode?.insertBefore(container, table.nextSibling);
  });
  
  return doc.body.innerHTML;
}

function getCardListStyles(): string {
  return `
/* Hide card list on desktop, show table */
.card-list-container {
  display: none;
}

.responsive-table[data-mobile-pattern="card-list"] {
  display: table;
}

/* Hide table on mobile, show card list */
@media (max-width: 600px) {
  .responsive-table[data-mobile-pattern="card-list"] {
    display: none;
  }
  
  .card-list-container {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  
  .card {
    border: 1px solid #ddd;
    border-radius: 8px;
    padding: 1rem;
    background: white;
  }
  
  .card-title {
    margin: 0 0 0.75rem 0;
    font-size: 1.125rem;
    font-weight: 600;
  }
  
  .card-content {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .card-header {
    margin-bottom: 0.75rem;
    padding-bottom: 0.75rem;
    border-bottom: 2px solid #e5e7eb;
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    align-items: center;
  }
  
  .card-header-item {
    font-size: 1.125rem;
    font-weight: 600;
  }
  
  .card-primary {
    margin-bottom: 0.75rem;
  }
  
  .card-secondary {
    margin-bottom: 0.5rem;
    padding-top: 0.5rem;
    border-top: 1px solid #f3f4f6;
  }
  
  .card-footer {
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px solid #e5e7eb;
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
    font-size: 0.75rem;
    color: #6b7280;
  }
  
  .card-footer-item {
    display: inline-block;
  }
  
  .card-field {
    font-size: 0.875rem;
    margin-bottom: 0.25rem;
  }
}
`;
}

function applyDetailsSummary(doc: Document, tables: NodeListOf<HTMLTableElement>, customMapping?: FieldMapping): string {
  tables.forEach((table) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    const caption = table.querySelector("caption");
    const captionText = caption?.textContent?.trim() || "";
    
    // Add a class to the table for desktop display
    table.classList.add("responsive-table");
    table.setAttribute("data-mobile-pattern", "details-summary");
    
    const container = doc.createElement("div");
    container.className = "details-container";
    
    rows.forEach((row) => {
      const details = doc.createElement("details");
      details.className = "row-details";
      
      const summary = doc.createElement("summary");
      const cells = row.querySelectorAll("td");
      
      // Helper to get cell content by header name
      const getCellByHeader = (headerName: string) => {
        if (headerName === "Caption") {
          return captionText;
        }
        const headerIndex = headers.indexOf(headerName);
        return headerIndex >= 0 ? cells[headerIndex]?.textContent || "" : "";
      };
      
      // Use custom mapping if provided
      const hasCustomMapping = customMapping && (
        customMapping.header.length > 0 || 
        customMapping.primary.length > 0 || 
        customMapping.secondary.length > 0 || 
        customMapping.footer.length > 0
      );
      
      if (hasCustomMapping) {
        // Use first field from header or primary as summary
        const summaryField = customMapping.header[0] || customMapping.primary[0];
        summary.textContent = summaryField ? getCellByHeader(summaryField) : "Item";
      } else {
        summary.textContent = cells[0]?.textContent || "Item";
      }
      
      details.appendChild(summary);
      
      const content = doc.createElement("div");
      content.className = "details-content";
      
      if (hasCustomMapping) {
        // Get all fields in order from custom mapping (skip the first summary field)
        const allMappedFields = [
          ...customMapping.header,
          ...customMapping.primary,
          ...customMapping.secondary,
          ...customMapping.footer
        ];
        
        // Skip the first field (used in summary)
        allMappedFields.slice(1).forEach((headerName) => {
          const value = getCellByHeader(headerName);
          if (value) {
            const field = doc.createElement("div");
            field.innerHTML = `<strong>${headerName}:</strong> ${value}`;
            content.appendChild(field);
          }
        });
      } else {
        // Default behavior
        cells.forEach((cell, cellIndex) => {
          if (cellIndex === 0) return;
          const field = doc.createElement("div");
          field.innerHTML = `<strong>${headers[cellIndex]}:</strong> ${cell.textContent}`;
          content.appendChild(field);
        });
      }
      
      details.appendChild(content);
      container.appendChild(details);
    });
    
    // Insert the details container after the table instead of replacing it
    table.parentNode?.insertBefore(container, table.nextSibling);
  });
  
  return doc.body.innerHTML;
}

function getDetailsSummaryStyles(): string {
  return `
/* Hide details on desktop, show table */
.details-container {
  display: none;
}

.responsive-table[data-mobile-pattern="details-summary"] {
  display: table;
}

/* Hide table on mobile, show details */
@media (max-width: 600px) {
  .responsive-table[data-mobile-pattern="details-summary"] {
    display: none;
  }
  
  .details-container {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .row-details {
    border: 1px solid #ddd;
    border-radius: 4px;
    padding: 0.75rem;
    background: white;
  }
  
  .row-details summary {
    font-weight: 600;
    cursor: pointer;
    user-select: none;
  }
  
  .row-details summary:focus {
    outline: 2px solid #2563eb;
    outline-offset: 2px;
  }
  
  .details-content {
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px solid #e5e7eb;
  }
  
  .details-content div {
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
  }
}
`;
}

function applyAccordionRows(doc: Document, tables: NodeListOf<HTMLTableElement>, customMapping?: FieldMapping): string {
  tables.forEach((table, tableIndex) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    const caption = table.querySelector("caption");
    const captionText = caption?.textContent?.trim() || "";
    
    // Add a class to the table for desktop display
    table.classList.add("responsive-table");
    table.setAttribute("data-mobile-pattern", "accordion-rows");
    
    const container = doc.createElement("div");
    container.className = "accordion-container";
    container.setAttribute("role", "region");
    
    rows.forEach((row, rowIndex) => {
      const item = doc.createElement("div");
      item.className = "accordion-item";
      
      const button = doc.createElement("button");
      button.className = "accordion-trigger";
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", `panel-${tableIndex}-${rowIndex}`);
      button.id = `trigger-${tableIndex}-${rowIndex}`;
      
      const cells = row.querySelectorAll("td");
      
      // Helper to get cell content by header name
      const getCellByHeader = (headerName: string) => {
        if (headerName === "Caption") {
          return captionText;
        }
        const headerIndex = headers.indexOf(headerName);
        return headerIndex >= 0 ? cells[headerIndex]?.textContent || "" : "";
      };
      
      // Use custom mapping if provided
      const hasCustomMapping = customMapping && (
        customMapping.header.length > 0 || 
        customMapping.primary.length > 0 || 
        customMapping.secondary.length > 0 || 
        customMapping.footer.length > 0
      );
      
      if (hasCustomMapping) {
        // Use first field from header or primary as button text
        const buttonField = customMapping.header[0] || customMapping.primary[0];
        button.textContent = buttonField ? getCellByHeader(buttonField) : `Item ${rowIndex + 1}`;
      } else {
        button.textContent = cells[0]?.textContent || `Item ${rowIndex + 1}`;
      }
      
      const panel = doc.createElement("div");
      panel.className = "accordion-panel";
      panel.id = `panel-${tableIndex}-${rowIndex}`;
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", `trigger-${tableIndex}-${rowIndex}`);
      panel.hidden = true;
      
      if (hasCustomMapping) {
        // Get all fields in order from custom mapping (skip the first button field)
        const allMappedFields = [
          ...customMapping.header,
          ...customMapping.primary,
          ...customMapping.secondary,
          ...customMapping.footer
        ];
        
        // Skip the first field (used in button)
        allMappedFields.slice(1).forEach((headerName) => {
          const value = getCellByHeader(headerName);
          if (value) {
            const field = doc.createElement("div");
            field.innerHTML = `<strong>${headerName}:</strong> ${value}`;
            panel.appendChild(field);
          }
        });
      } else {
        // Default behavior
        cells.forEach((cell, cellIndex) => {
          if (cellIndex === 0) return;
          const field = doc.createElement("div");
          field.innerHTML = `<strong>${headers[cellIndex]}:</strong> ${cell.textContent}`;
          panel.appendChild(field);
        });
      }
      
      item.appendChild(button);
      item.appendChild(panel);
      container.appendChild(item);
    });
    
    // Insert the accordion container after the table instead of replacing it
    table.parentNode?.insertBefore(container, table.nextSibling);
  });
  
  const script = doc.createElement("script");
  script.textContent = `
    document.querySelectorAll('.accordion-trigger').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const panel = document.getElementById(trigger.getAttribute('aria-controls'));
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        trigger.setAttribute('aria-expanded', !isExpanded);
        panel.hidden = isExpanded;
      });
    });
  `;
  doc.body.appendChild(script);
  
  return doc.body.innerHTML;
}

function getAccordionStyles(): string {
  return `
/* Hide accordion on desktop, show table */
.accordion-container {
  display: none;
}

.responsive-table[data-mobile-pattern="accordion-rows"] {
  display: table;
}

/* Hide table on mobile, show accordion */
@media (max-width: 600px) {
  .responsive-table[data-mobile-pattern="accordion-rows"] {
    display: none;
  }
  
  .accordion-container {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .accordion-item {
    border: 1px solid #ddd;
    border-radius: 4px;
    overflow: hidden;
    background: white;
  }
  
  .accordion-trigger {
    width: 100%;
    padding: 0.75rem 1rem;
    text-align: left;
    background: white;
    border: none;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .accordion-trigger:hover {
    background: #f3f4f6;
  }
  
  .accordion-trigger:focus {
    outline: 2px solid #2563eb;
    outline-offset: -2px;
  }
  
  .accordion-trigger::after {
    content: '▼';
    font-size: 0.75rem;
  }
  
  .accordion-trigger[aria-expanded="false"]::after {
    content: '▶';
  }
  
  .accordion-panel {
    padding: 1rem;
    border-top: 1px solid #e5e7eb;
  }
  
  .accordion-panel div {
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
  }
}
`;
}

function applyHorizontalScroll(doc: Document, tables: NodeListOf<HTMLTableElement>, customMapping?: FieldMapping): string {
  tables.forEach((table) => {
    const wrapper = doc.createElement("div");
    wrapper.className = "scroll-wrapper";
    
    const instruction = doc.createElement("p");
    instruction.className = "scroll-instruction";
    instruction.textContent = "Scroll horizontally to see all columns →";
    instruction.setAttribute("aria-live", "polite");
    
    const scrollContainer = doc.createElement("div");
    scrollContainer.className = "scroll-container";
    
    table.className = (table.className || "") + " sticky-table";
    
    // Check if Caption should be shown based on custom mapping
    const showCaption = customMapping && (
      customMapping.header.includes("Caption") ||
      customMapping.primary.includes("Caption") ||
      customMapping.secondary.includes("Caption") ||
      customMapping.footer.includes("Caption")
    );
    
    if (!showCaption) {
      table.classList.add("hide-caption");
    }
    
    wrapper.appendChild(instruction);
    scrollContainer.appendChild(table.cloneNode(true));
    wrapper.appendChild(scrollContainer);
    
    table.replaceWith(wrapper);
  });
  
  return doc.body.innerHTML;
}

function getHorizontalScrollStyles(): string {
  return `
@media (max-width: 600px) {
  .sticky-table.hide-caption caption {
    display: none;
  }
  .scroll-wrapper {
    margin-bottom: 1rem;
  }
  
  .scroll-instruction {
    background: #eff6ff;
    color: #1e40af;
    padding: 0.5rem;
    margin-bottom: 0.5rem;
    border-radius: 4px;
    font-size: 0.875rem;
    text-align: center;
  }
  
  .scroll-container {
    overflow-x: auto;
    overflow-y: visible;
    border: 1px solid #ddd;
    border-radius: 4px;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-x;
  }
  
  .sticky-table {
    width: max-content;
    min-width: 100%;
    border-collapse: collapse;
  }
  
  .sticky-table th:first-child,
  .sticky-table td:first-child {
    position: sticky;
    left: 0;
    background: white;
    z-index: 1;
    border-right: 2px solid #ddd;
  }
  
  .sticky-table th {
    background: #f3f4f6;
    font-weight: 600;
    padding: 0.75rem;
    border: 1px solid #ddd;
    white-space: nowrap;
  }
  
  .sticky-table td {
    padding: 0.75rem;
    border: 1px solid #ddd;
    white-space: nowrap;
  }
}
`;
}

function applyTwoColumnCards(doc: Document, tables: NodeListOf<HTMLTableElement>, customMapping?: FieldMapping): string {
  tables.forEach((table) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    
    // Add a class to the table for desktop display
    table.classList.add("responsive-table");
    table.setAttribute("data-mobile-pattern", "two-column-cards");
    
    const container = doc.createElement("div");
    container.className = "two-col-container";
    
    rows.forEach((row) => {
      const card = doc.createElement("div");
      card.className = "two-col-card";
      card.setAttribute("role", "group");
      
      const dl = doc.createElement("dl");
      const cells = row.querySelectorAll("td");
      
      cells.forEach((cell, cellIndex) => {
        const dt = doc.createElement("dt");
        dt.textContent = headers[cellIndex];
        
        const dd = doc.createElement("dd");
        dd.textContent = cell.textContent || "";
        
        dl.appendChild(dt);
        dl.appendChild(dd);
      });
      
      card.appendChild(dl);
      container.appendChild(card);
    });
    
    // Insert the two-column cards container after the table instead of replacing it
    table.parentNode?.insertBefore(container, table.nextSibling);
  });
  
  return doc.body.innerHTML;
}

function getTwoColumnCardsStyles(): string {
  return `
/* Hide two-column cards on desktop, show table */
.two-col-container {
  display: none;
}

.responsive-table[data-mobile-pattern="two-column-cards"] {
  display: table;
}

/* Hide table on mobile, show two-column cards */
@media (max-width: 600px) {
  .responsive-table[data-mobile-pattern="two-column-cards"] {
    display: none;
  }
  
  .two-col-container {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  
  .two-col-card {
    border: 1px solid #ddd;
    border-radius: 8px;
    padding: 1rem;
    background: white;
  }
  
  .two-col-card dl {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
    margin: 0;
  }
  
  .two-col-card dt {
    font-weight: 600;
    font-size: 0.875rem;
    color: #6b7280;
  }
  
  .two-col-card dd {
    margin: 0;
    font-size: 0.875rem;
  }
}
`;
}

function applyGalleryFacts(doc: Document, tables: NodeListOf<HTMLTableElement>, customMapping?: FieldMapping): string {
  tables.forEach((table) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    
    // Add a class to the table for desktop display
    table.classList.add("responsive-table");
    table.setAttribute("data-mobile-pattern", "gallery-facts");
    
    const container = doc.createElement("div");
    container.className = "gallery-container";
    
    rows.forEach((row, rowIndex) => {
      const cells = row.querySelectorAll("td");
      const card = doc.createElement("div");
      card.className = "gallery-card";
      
      const img = cells[0]?.querySelector("img");
      if (img) {
        const photo = doc.createElement("div");
        photo.className = "gallery-photo";
        photo.appendChild(img.cloneNode(true));
        card.appendChild(photo);
      }
      
      const facts = doc.createElement("div");
      facts.className = "gallery-facts";
      
      for (let i = 1; i < Math.min(4, cells.length); i++) {
        const fact = doc.createElement("div");
        fact.innerHTML = `<strong>${headers[i]}:</strong> ${cells[i]?.textContent}`;
        facts.appendChild(fact);
      }
      
      card.appendChild(facts);
      
      if (cells.length > 4) {
        const details = doc.createElement("details");
        details.className = "gallery-more";
        
        const summary = doc.createElement("summary");
        summary.textContent = "More details";
        details.appendChild(summary);
        
        const moreContent = doc.createElement("div");
        for (let i = 4; i < cells.length; i++) {
          const field = doc.createElement("div");
          field.innerHTML = `<strong>${headers[i]}:</strong> ${cells[i]?.textContent}`;
          moreContent.appendChild(field);
        }
        details.appendChild(moreContent);
        card.appendChild(details);
      }
      
      container.appendChild(card);
    });
    
    // Insert the gallery container after the table instead of replacing it
    table.parentNode?.insertBefore(container, table.nextSibling);
  });
  
  return doc.body.innerHTML;
}

function getGalleryFactsStyles(): string {
  return `
/* Hide gallery on desktop, show table */
.gallery-container {
  display: none;
}

.responsive-table[data-mobile-pattern="gallery-facts"] {
  display: table;
}

/* Hide table on mobile, show gallery */
@media (max-width: 600px) {
  .responsive-table[data-mobile-pattern="gallery-facts"] {
    display: none;
  }
  
  .gallery-container {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  
  .gallery-card {
    border: 1px solid #ddd;
    border-radius: 8px;
    overflow: hidden;
    background: white;
  }
  
  .gallery-photo {
    width: 100%;
    aspect-ratio: 16/9;
    overflow: hidden;
    background: #f3f4f6;
  }
  
  .gallery-photo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .gallery-facts {
    padding: 1rem;
  }
  
  .gallery-facts div {
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
  }
  
  .gallery-more {
    border-top: 1px solid #e5e7eb;
    padding: 1rem;
  }
  
  .gallery-more summary {
    font-weight: 600;
    cursor: pointer;
    color: #2563eb;
  }
  
  .gallery-more div {
    margin-top: 0.5rem;
    font-size: 0.875rem;
  }
}
`;
}
