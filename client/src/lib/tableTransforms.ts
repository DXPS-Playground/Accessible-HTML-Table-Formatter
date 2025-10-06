import { MobilePattern } from "@/components/PatternSelector";

export function extractTableHeaders(tableElement: HTMLTableElement): string[] {
  const headers: string[] = [];
  const headerCells = tableElement.querySelectorAll("thead th");
  headerCells.forEach((th) => {
    headers.push(th.textContent?.trim() || "");
  });
  return headers;
}

export function applyTransform(
  html: string,
  css: string,
  pattern: MobilePattern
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
      transformedCss = applyCSSStacked(css, tables);
      transformedHtml = addDataLabels(doc, tables);
      break;
    case "card-list":
      transformedHtml = applyCardList(doc, tables);
      transformedCss = css + getCardListStyles();
      break;
    case "details-summary":
      transformedHtml = applyDetailsSummary(doc, tables);
      transformedCss = css + getDetailsSummaryStyles();
      break;
    case "accordion-rows":
      transformedHtml = applyAccordionRows(doc, tables);
      transformedCss = css + getAccordionStyles();
      break;
    case "horizontal-scroll":
      transformedHtml = applyHorizontalScroll(doc, tables);
      transformedCss = css + getHorizontalScrollStyles();
      break;
    case "two-column-cards":
      transformedHtml = applyTwoColumnCards(doc, tables);
      transformedCss = css + getTwoColumnCardsStyles();
      break;
    case "gallery-facts":
      transformedHtml = applyGalleryFacts(doc, tables);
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

function addDataLabels(doc: Document, tables: NodeListOf<HTMLTableElement>): string {
  tables.forEach((table) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    
    rows.forEach((row) => {
      const cells = row.querySelectorAll("td");
      cells.forEach((cell, index) => {
        if (!cell.hasAttribute("data-label") && headers[index]) {
          cell.setAttribute("data-label", headers[index]);
        }
      });
    });
  });
  
  return doc.body.innerHTML;
}

function applyCSSStacked(css: string, tables: NodeListOf<HTMLTableElement>): string {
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

function applyCardList(doc: Document, tables: NodeListOf<HTMLTableElement>): string {
  tables.forEach((table) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    
    const container = doc.createElement("div");
    container.setAttribute("role", "list");
    container.className = "card-list-container";
    
    rows.forEach((row, rowIndex) => {
      const card = doc.createElement("div");
      card.setAttribute("role", "listitem");
      card.className = "card";
      card.id = `card-${rowIndex}`;
      
      const cells = row.querySelectorAll("td");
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
      container.appendChild(card);
    });
    
    table.replaceWith(container);
  });
  
  return doc.body.innerHTML;
}

function getCardListStyles(): string {
  return `
@media (max-width: 600px) {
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
  
  .card-field {
    font-size: 0.875rem;
  }
}
`;
}

function applyDetailsSummary(doc: Document, tables: NodeListOf<HTMLTableElement>): string {
  tables.forEach((table) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    
    const container = doc.createElement("div");
    container.className = "details-container";
    
    rows.forEach((row) => {
      const details = doc.createElement("details");
      details.className = "row-details";
      
      const summary = doc.createElement("summary");
      const cells = row.querySelectorAll("td");
      summary.textContent = cells[0]?.textContent || "Item";
      details.appendChild(summary);
      
      const content = doc.createElement("div");
      content.className = "details-content";
      
      cells.forEach((cell, cellIndex) => {
        if (cellIndex === 0) return;
        const field = doc.createElement("div");
        field.innerHTML = `<strong>${headers[cellIndex]}:</strong> ${cell.textContent}`;
        content.appendChild(field);
      });
      
      details.appendChild(content);
      container.appendChild(details);
    });
    
    table.replaceWith(container);
  });
  
  return doc.body.innerHTML;
}

function getDetailsSummaryStyles(): string {
  return `
@media (max-width: 600px) {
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

function applyAccordionRows(doc: Document, tables: NodeListOf<HTMLTableElement>): string {
  tables.forEach((table, tableIndex) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    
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
      button.textContent = cells[0]?.textContent || `Item ${rowIndex + 1}`;
      
      const panel = doc.createElement("div");
      panel.className = "accordion-panel";
      panel.id = `panel-${tableIndex}-${rowIndex}`;
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", `trigger-${tableIndex}-${rowIndex}`);
      panel.hidden = true;
      
      cells.forEach((cell, cellIndex) => {
        if (cellIndex === 0) return;
        const field = doc.createElement("div");
        field.innerHTML = `<strong>${headers[cellIndex]}:</strong> ${cell.textContent}`;
        panel.appendChild(field);
      });
      
      item.appendChild(button);
      item.appendChild(panel);
      container.appendChild(item);
    });
    
    table.replaceWith(container);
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
@media (max-width: 600px) {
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

function applyHorizontalScroll(doc: Document, tables: NodeListOf<HTMLTableElement>): string {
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

function applyTwoColumnCards(doc: Document, tables: NodeListOf<HTMLTableElement>): string {
  tables.forEach((table) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    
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
    
    table.replaceWith(container);
  });
  
  return doc.body.innerHTML;
}

function getTwoColumnCardsStyles(): string {
  return `
@media (max-width: 600px) {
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

function applyGalleryFacts(doc: Document, tables: NodeListOf<HTMLTableElement>): string {
  tables.forEach((table) => {
    const headers = extractTableHeaders(table);
    const rows = table.querySelectorAll("tbody tr");
    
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
    
    table.replaceWith(container);
  });
  
  return doc.body.innerHTML;
}

function getGalleryFactsStyles(): string {
  return `
@media (max-width: 600px) {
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
