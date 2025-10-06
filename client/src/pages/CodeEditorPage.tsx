import { useState, useEffect } from "react";
import { ChevronUp, ChevronDown, Check, Wand2, ScanEye, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import CodeEditor from "@/components/CodeEditor";
import PreviewFrame from "@/components/PreviewFrame";
import AccessibilityHint, { AccessibilityIssue } from "@/components/AccessibilityHint";

const INITIAL_HTML = `<table>
  <caption>Found Pets Intake List</caption>
  <thead>
    <tr>
      <th scope="col">Animal ID</th>
      <th scope="col">Breed</th>
      <th scope="col">Gender</th>
      <th scope="col">Admission Date</th>
      <th scope="col">Location Found</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>A123456</td>
      <td>Chow Chow</td>
      <td>Female</td>
      <td><time datetime="2016-06-16">06/16/2016</time></td>
      <td>123 Main Street, Austin TX 78701</td>
    </tr>
    <tr>
      <td>A789012</td>
      <td>Labrador Retriever</td>
      <td>Male</td>
      <td><time datetime="2016-06-18">06/18/2016</time></td>
      <td>456 Oak Avenue, Austin TX 78702</td>
    </tr>
    <tr>
      <td>A345678</td>
      <td>Domestic Shorthair</td>
      <td>Female</td>
      <td><time datetime="2016-06-20">06/20/2016</time></td>
      <td>789 Elm Street, Austin TX 78703</td>
    </tr>
  </tbody>
</table>`;

const INITIAL_CSS = `table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 1rem;
}

caption {
  font-weight: bold;
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
  text-align: left;
}

th {
  background: #f3f4f6;
  padding: 0.75rem;
  text-align: left;
  font-weight: 600;
  border: 1px solid #d1d5db;
}

td {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
}

tr:nth-child(even) {
  background: #f9fafb;
}`;

const INITIAL_JS = `// JavaScript for interactive features
console.log('Preview loaded');`;

export default function CodeEditorPage() {
  // Load from localStorage immediately on initialization
  const [htmlCode, setHtmlCode] = useState(() => 
    localStorage.getItem("playground-html") || INITIAL_HTML
  );
  const [cssCode, setCssCode] = useState(() => 
    localStorage.getItem("playground-css") || INITIAL_CSS
  );
  const [jsCode, setJsCode] = useState(() => 
    localStorage.getItem("playground-js") || INITIAL_JS
  );
  
  const [previewHtml, setPreviewHtml] = useState(() => 
    localStorage.getItem("playground-html") || INITIAL_HTML
  );
  const [previewCss, setPreviewCss] = useState(() => 
    localStorage.getItem("playground-css") || INITIAL_CSS
  );
  const [previewJs, setPreviewJs] = useState(() => 
    localStorage.getItem("playground-js") || INITIAL_JS
  );
  
  const [hints, setHints] = useState<AccessibilityIssue[]>([]);
  const [fixedHints, setFixedHints] = useState<AccessibilityIssue[]>([]);
  const [isEditorsCollapsed, setIsEditorsCollapsed] = useState(false);
  const [showHtmlEditor, setShowHtmlEditor] = useState(true);
  const [showCssEditor, setShowCssEditor] = useState(false);
  const [showJsEditor, setShowJsEditor] = useState(false);
  const [isHintsExpanded, setIsHintsExpanded] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  // Check accessibility on initial load
  useEffect(() => {
    checkAccessibility(htmlCode);
  }, []);

  // Save to localStorage when code changes
  useEffect(() => {
    localStorage.setItem("playground-html", htmlCode);
    checkAccessibility(htmlCode);
  }, [htmlCode]);

  useEffect(() => {
    localStorage.setItem("playground-css", cssCode);
  }, [cssCode]);

  useEffect(() => {
    localStorage.setItem("playground-js", jsCode);
  }, [jsCode]);

  const checkAccessibility = (html: string) => {
    const newHints: AccessibilityIssue[] = [];
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    
    const tables = doc.querySelectorAll("table");
    tables.forEach((table, index) => {
      if (!table.querySelector("caption")) {
        const firstRow = table.querySelector("tr");
        const tableSnippet = firstRow ? firstRow.outerHTML.split('\n')[0].substring(0, 50) + '...' : '<table>';
        newHints.push({
          id: `table-${index}-caption`,
          message: `Table ${index + 1}: Missing <caption> element`,
          fix: "Add a <caption> element immediately after the opening <table> tag to describe the table's purpose for screen reader users.",
          codeExample: `<table>\n  <caption>Your table description here</caption>\n  <thead>\n    <tr>\n      ...\n    </tr>\n  </thead>\n</table>`
        });
      }
      
      const ths = table.querySelectorAll("th");
      ths.forEach((th, thIndex) => {
        if (!th.hasAttribute("scope")) {
          const thText = th.textContent?.trim() || '';
          newHints.push({
            id: `table-${index}-th-${thIndex}-scope`,
            message: `Table ${index + 1}, Header ${thIndex + 1}: Missing scope attribute on <th>`,
            fix: 'Add scope="col" for column headers or scope="row" for row headers to help screen readers understand table structure.',
            codeExample: `<th scope="col">${thText}</th>\n<!-- or -->\n<th scope="row">${thText}</th>`
          });
        }
      });
      
      const imgs = table.querySelectorAll("img");
      imgs.forEach((img, imgIndex) => {
        if (!img.hasAttribute("alt")) {
          const imgSrc = img.getAttribute("src") || '';
          newHints.push({
            id: `table-${index}-img-${imgIndex}-alt`,
            message: `Table ${index + 1}, Image ${imgIndex + 1}: Missing alt attribute`,
            fix: "Add an alt attribute to describe the image content for screen reader users. Use alt=\"\" for decorative images.",
            codeExample: `<img src="${imgSrc}" alt="Description of the image">`
          });
        }
      });
    });
    
    // Detect fixed issues
    const newHintIds = new Set(newHints.map(h => h.id));
    const previousHintIds = new Set(hints.map(h => h.id));
    
    // Find issues that were present but are now fixed
    const newlyFixedIssues = hints.filter(h => !newHintIds.has(h.id));
    
    if (newlyFixedIssues.length > 0) {
      // Mark as fixed
      const markedFixed = newlyFixedIssues.map(issue => ({
        ...issue,
        isFixed: true
      }));
      
      setFixedHints(prev => [...markedFixed, ...prev]);
      
      // Remove from fixed list after 3 seconds
      setTimeout(() => {
        setFixedHints(prev => prev.filter(fh => !markedFixed.some(mf => mf.id === fh.id)));
      }, 3000);
    }
    
    setHints(newHints);
  };

  const getIssueSummary = () => {
    const issueTypes = new Set<string>();
    const allIssues = [...hints, ...fixedHints];
    allIssues.forEach(hint => {
      if (hint.message.includes("caption")) issueTypes.add("caption");
      if (hint.message.includes("scope")) issueTypes.add("scope attributes");
      if (hint.message.includes("alt")) issueTypes.add("alt text");
    });
    
    if (issueTypes.size === 0) return "";
    
    const types = Array.from(issueTypes);
    if (types.length === 1) return types[0];
    if (types.length === 2) return `${types[0]}, ${types[1]}`;
    return types.join(", ");
  };

  const removeHint = (index: number) => {
    setHints((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRun = () => {
    setPreviewHtml(htmlCode);
    setPreviewCss(cssCode);
    setPreviewJs(jsCode);
    
    // Save to localStorage immediately before notifying other pages
    localStorage.setItem("playground-html", htmlCode);
    localStorage.setItem("playground-css", cssCode);
    localStorage.setItem("playground-js", jsCode);
    
    // Dispatch event to notify TransformPage of the update
    window.dispatchEvent(new Event("playground-update"));
  };

  const formatHTML = () => {
    try {
      const lines: string[] = [];
      let indentLevel = 0;
      const indentSize = 2;
      
      // Parse HTML and process each tag/text node
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlCode, 'text/html');
      
      const formatNode = (node: Node, level: number) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as Element;
          const tagName = element.tagName.toLowerCase();
          const attributes = Array.from(element.attributes)
            .map(attr => `${attr.name}="${attr.value}"`)
            .join(' ');
          
          const openTag = attributes 
            ? `<${tagName} ${attributes}>`
            : `<${tagName}>`;
          
          const closeTag = `</${tagName}>`;
          
          // Check if it's a self-contained single-line element
          const hasOnlyText = element.childNodes.length === 1 && 
                             element.childNodes[0].nodeType === Node.TEXT_NODE;
          const textContent = hasOnlyText ? element.childNodes[0].textContent?.trim() : '';
          const isShort = hasOnlyText && textContent && textContent.length < 50;
          
          if (isShort) {
            // Single line for short text content
            lines.push(' '.repeat(level * indentSize) + openTag + textContent + closeTag);
          } else {
            // Multi-line format
            lines.push(' '.repeat(level * indentSize) + openTag);
            
            // Process children
            element.childNodes.forEach(child => {
              if (child.nodeType === Node.TEXT_NODE) {
                const text = child.textContent?.trim();
                if (text) {
                  lines.push(' '.repeat((level + 1) * indentSize) + text);
                }
              } else if (child.nodeType === Node.ELEMENT_NODE) {
                formatNode(child, level + 1);
              }
            });
            
            lines.push(' '.repeat(level * indentSize) + closeTag);
          }
        } else if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent?.trim();
          if (text) {
            lines.push(' '.repeat(level * indentSize) + text);
          }
        }
      };
      
      // Format body children (skip html/body wrapper)
      if (doc.body && doc.body.childNodes.length > 0) {
        doc.body.childNodes.forEach(child => formatNode(child, 0));
      }
      
      const formatted = lines.join('\n');
      setHtmlCode(formatted);
    } catch (error) {
      console.error('Error formatting HTML:', error);
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Editors Section */}
      <div className={`border-b border-border ${isEditorsCollapsed ? '' : 'flex-1'}`}>
        <div className="h-10 px-4 flex items-center justify-between bg-muted/20 border-b border-border">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-foreground">Code Editors</span>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Checkbox
                  id="show-html"
                  checked={showHtmlEditor}
                  onCheckedChange={(checked) => setShowHtmlEditor(checked as boolean)}
                  data-testid="checkbox-html-editor"
                />
                <Label htmlFor="show-html" className="text-xs font-normal cursor-pointer">
                  HTML
                </Label>
              </div>
              <div className="flex items-center gap-1.5">
                <Checkbox
                  id="show-css"
                  checked={showCssEditor}
                  onCheckedChange={(checked) => setShowCssEditor(checked as boolean)}
                  data-testid="checkbox-css-editor"
                />
                <Label htmlFor="show-css" className="text-xs font-normal cursor-pointer">
                  CSS
                </Label>
              </div>
              <div className="flex items-center gap-1.5">
                <Checkbox
                  id="show-js"
                  checked={showJsEditor}
                  onCheckedChange={(checked) => setShowJsEditor(checked as boolean)}
                  data-testid="checkbox-js-editor"
                />
                <Label htmlFor="show-js" className="text-xs font-normal cursor-pointer">
                  JavaScript
                </Label>
              </div>
              <div className="flex items-center gap-1.5 ml-2 pl-2 border-l border-border">
                <Checkbox
                  id="show-preview"
                  checked={showPreview}
                  onCheckedChange={(checked) => setShowPreview(checked as boolean)}
                  data-testid="checkbox-preview"
                />
                <Label htmlFor="show-preview" className="text-xs font-normal cursor-pointer">
                  Preview
                </Label>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={handleRun}
              data-testid="button-run-code"
              className="h-8 gap-1.5 bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700 border-green-700 dark:border-green-700"
            >
              <Play className="w-3.5 h-3.5" />
              <span className="text-xs">Run Code</span>
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setIsEditorsCollapsed(!isEditorsCollapsed)}
              data-testid="button-toggle-editors"
              aria-label={isEditorsCollapsed ? "Expand editors" : "Collapse editors"}
              aria-expanded={!isEditorsCollapsed}
            >
              {isEditorsCollapsed ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
        {!isEditorsCollapsed && (
          <div className="h-[calc(100%-2.5rem)] p-4">
            <PanelGroup direction="horizontal" className="h-full gap-4">
              {/* HTML Editor */}
              {showHtmlEditor && (
                <>
                  <Panel defaultSize={25} minSize={15}>
                    <CodeEditor
                      title="HTML"
                      language="html"
                      value={htmlCode}
                      onChange={setHtmlCode}
                      data-testid="input-html"
                      headerActions={
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={formatHTML}
                          data-testid="button-format-html"
                          className="h-8 gap-1.5 hover:bg-green-600 hover:text-white dark:hover:bg-green-600"
                        >
                          <Wand2 className="w-3.5 h-3.5" />
                          <span className="text-xs">Format Code</span>
                        </Button>
                      }
                    />
                  </Panel>
                  {(showCssEditor || showJsEditor || showPreview) && (
                    <PanelResizeHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />
                  )}
                </>
              )}
              
              {/* CSS Editor */}
              {showCssEditor && (
                <>
                  <Panel defaultSize={25} minSize={15}>
                    <CodeEditor
                      title="CSS"
                      language="css"
                      value={cssCode}
                      onChange={setCssCode}
                      data-testid="input-css"
                    />
                  </Panel>
                  {(showJsEditor || showPreview) && (
                    <PanelResizeHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />
                  )}
                </>
              )}
              
              {/* JavaScript Editor */}
              {showJsEditor && (
                <>
                  <Panel defaultSize={25} minSize={15}>
                    <CodeEditor
                      title="JavaScript"
                      language="javascript"
                      value={jsCode}
                      onChange={setJsCode}
                      data-testid="input-javascript"
                    />
                  </Panel>
                  {showPreview && (
                    <PanelResizeHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />
                  )}
                </>
              )}
              
              {/* Preview */}
              {showPreview && (
                <Panel defaultSize={25} minSize={15}>
                  <PreviewFrame
                    title="Preview"
                    html={previewHtml}
                    css={previewCss}
                    js={previewJs}
                    data-testid="preview-frame"
                  />
                </Panel>
              )}
            </PanelGroup>
          </div>
        )}
      </div>

      {/* Accessibility Issues */}
      <div className="border-t border-border bg-muted/10">
        <div className="h-10 px-4 flex items-center justify-between bg-muted/20 border-b border-border">
          <span className="text-sm font-medium text-foreground">
            Accessibility Issues ({hints.length}): {hints.length > 0 ? `Missing ${getIssueSummary()}` : 'All fixed!'}
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => checkAccessibility(htmlCode)}
              data-testid="button-check-accessibility"
              className="h-8 gap-1.5 hover:bg-green-600 hover:text-white dark:hover:bg-green-600"
              aria-label="Check accessibility"
            >
              <ScanEye className="w-3.5 h-3.5" />
              <span className="text-xs">Check Accessibility</span>
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setIsHintsExpanded(!isHintsExpanded)}
              data-testid="button-toggle-hints"
              aria-label={isHintsExpanded ? "Collapse issues" : "Expand issues"}
              aria-expanded={isHintsExpanded}
            >
              {isHintsExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
        {isHintsExpanded && (
          <div className="max-h-96 overflow-y-auto px-4 py-2 space-y-2">
            {hints.map((hint, index) => (
              <AccessibilityHint
                key={hint.id}
                issue={hint}
                onClose={() => removeHint(index)}
                data-testid={`hint-${index}`}
              />
            ))}
            {fixedHints.map((hint, index) => (
              <AccessibilityHint
                key={hint.id}
                issue={hint}
                data-testid={`hint-fixed-${index}`}
              />
            ))}
            {hints.length === 0 && fixedHints.length === 0 && (
              <div className="py-4 text-center" data-testid="text-no-issues">
                <div className="inline-flex items-center gap-2 text-green-500">
                  <Check className="w-5 h-5" />
                  <span className="text-sm font-medium">No accessibility issues found</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Your table markup follows accessibility best practices</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
