import { useState, useEffect, useRef } from "react";
import { Download, Copy, Check, Settings, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import PreviewFrame from "@/components/PreviewFrame";
import PatternSelector, { MobilePattern } from "@/components/PatternSelector";
import DeviceControls, { devicePresets } from "@/components/DeviceControls";
import LiveRegion from "@/components/LiveRegion";
import ConfigurationPanel from "@/components/ConfigurationPanel";
import { applyTransform, type FieldMapping } from "@/lib/tableTransforms";
import { parseTableHeaders } from "@/lib/tableParser";
import { useToast } from "@/hooks/use-toast";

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

export default function TransformPage() {
  const { toast } = useToast();
  const [htmlCode, setHtmlCode] = useState(INITIAL_HTML);
  const [cssCode, setCssCode] = useState(INITIAL_CSS);
  const [jsCode, setJsCode] = useState(INITIAL_JS);
  
  const [preview, setPreview] = useState({ html: INITIAL_HTML, css: INITIAL_CSS, js: INITIAL_JS });
  
  const [selectedPattern, setSelectedPattern] = useState<MobilePattern>("none");
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isConfigExpanded, setIsConfigExpanded] = useState(false);
  const [liveMessage, setLiveMessage] = useState("");
  const [liveMessageType, setLiveMessageType] = useState<"success" | "warning" | "error" | "info">("info");
  
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [fieldMapping, setFieldMapping] = useState<FieldMapping>({
    header: [],
    primary: [],
    secondary: [],
    footer: [],
  });
  
  const [selectedDevice, setSelectedDevice] = useState("600px");
  const [zoom, setZoom] = useState(100);
  
  const [viewMode, setViewMode] = useState<"preview" | "source">("preview");
  const [isDesktopView, setIsDesktopView] = useState(false);
  
  const [formattedExportHtml, setFormattedExportHtml] = useState<string>("");
  const [formattedExportCss, setFormattedExportCss] = useState<string>("");
  const [formattedExportJs, setFormattedExportJs] = useState<string>("");

  // Reset formatted state when export dialog opens
  useEffect(() => {
    if (isExportOpen) {
      setFormattedExportHtml("");
      setFormattedExportCss("");
      setFormattedExportJs("");
    }
  }, [isExportOpen]);

  // Keep track of the current pattern and mapping with refs so event handlers always have the latest value
  const selectedPatternRef = useRef(selectedPattern);
  const fieldMappingRef = useRef(fieldMapping);
  
  useEffect(() => {
    selectedPatternRef.current = selectedPattern;
  }, [selectedPattern]);
  
  useEffect(() => {
    fieldMappingRef.current = fieldMapping;
  }, [fieldMapping]);

  // Load from localStorage
  useEffect(() => {
    const loadFromStorage = () => {
      const savedHtml = localStorage.getItem("playground-html") || INITIAL_HTML;
      const savedCss = localStorage.getItem("playground-css") || INITIAL_CSS;
      const savedJs = localStorage.getItem("playground-js") || INITIAL_JS;
      
      setHtmlCode(savedHtml);
      setCssCode(savedCss);
      setJsCode(savedJs);
      
      // Get current pattern and mapping from refs to avoid stale closure
      const currentPattern = selectedPatternRef.current;
      const currentMapping = fieldMappingRef.current;
      
      // Immediately update preview with loaded code
      if (!currentPattern || currentPattern === "none") {
        setPreview({ html: savedHtml, css: savedCss, js: savedJs });
      } else {
        const result = applyTransform(savedHtml, savedCss, currentPattern, currentMapping);
        if (result.tableCount > 0) {
          setPreview({
            html: result.html,
            css: result.css,
            js: savedJs,
          });
        } else {
          setPreview({ html: savedHtml, css: savedCss, js: savedJs });
        }
      }
    };

    // Load initially
    loadFromStorage();

    // Listen for storage changes (when Run Code is clicked on CodeEditorPage)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "playground-html" || e.key === "playground-css" || e.key === "playground-js") {
        loadFromStorage();
      }
    };

    // Listen for custom event (for same-window updates)
    const handlePlaygroundUpdate = () => {
      loadFromStorage();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("playground-update", handlePlaygroundUpdate);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("playground-update", handlePlaygroundUpdate);
    };
  }, []);

  // Update preview when code, mapping, or view mode changes
  useEffect(() => {
    // If desktop view is enabled, always show original code
    if (isDesktopView) {
      setPreview({ html: htmlCode, css: cssCode, js: jsCode });
      return;
    }
    
    // If no pattern is selected or it's "none", show original code
    if (!selectedPattern || selectedPattern === "none") {
      setPreview({ html: htmlCode, css: cssCode, js: jsCode });
    } else {
      // Re-apply the current transformation to the new code
      const result = applyTransform(htmlCode, cssCode, selectedPattern, fieldMapping);
      if (result.tableCount > 0) {
        setPreview({
          html: result.html,
          css: result.css,
          js: jsCode,
        });
      } else {
        // If no tables found, show original code
        setPreview({ html: htmlCode, css: cssCode, js: jsCode });
      }
    }
  }, [htmlCode, cssCode, jsCode, selectedPattern, fieldMapping, isDesktopView]);

  const handleTransform = () => {
    // Load the latest code from localStorage before transforming
    const latestHtml = localStorage.getItem("playground-html") || htmlCode;
    const latestCss = localStorage.getItem("playground-css") || cssCode;
    const latestJs = localStorage.getItem("playground-js") || jsCode;
    
    // Update state if localStorage has newer values
    if (latestHtml !== htmlCode) setHtmlCode(latestHtml);
    if (latestCss !== cssCode) setCssCode(latestCss);
    if (latestJs !== jsCode) setJsCode(latestJs);
    
    if (selectedPattern === "none") {
      setPreview({ html: latestHtml, css: latestCss, js: latestJs });
      setLiveMessage("Reset to original table view.");
      setLiveMessageType("info");
      return;
    }

    const result = applyTransform(latestHtml, latestCss, selectedPattern, fieldMapping);
    
    if (result.tableCount === 0) {
      setLiveMessage("No tables found in HTML. Add a <table> element to use transforms.");
      setLiveMessageType("error");
      return;
    }

    setPreview({
      html: result.html,
      css: result.css,
      js: latestJs,
    });

    const patternNames: Record<MobilePattern, string> = {
      "none": "No Transform",
      "css-stacked": "CSS Stacked",
      "card-list": "Card List",
      "details-summary": "Details/Summary",
      "accordion-rows": "Accordion Rows",
      "horizontal-scroll": "Horizontal Scroll + Sticky",
      "two-column-cards": "Two-Column Cards",
      "gallery-facts": "Gallery + Facts",
    };

    setLiveMessage(
      `Applied '${patternNames[selectedPattern]}' to ${result.tableCount} table${
        result.tableCount > 1 ? "s" : ""
      }. ${selectedPattern === "accordion-rows" ? "Use arrow keys to navigate accordion items." : "Press Tab to navigate the transformed content."}`
    );
    setLiveMessageType("success");
  };

  // Extract JavaScript from HTML script tags and separate it
  const getExportCode = () => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(preview.html, "text/html");
    const scriptTags = doc.querySelectorAll("script");
    
    let extractedJs = "";
    const scriptsToRemove: Element[] = [];
    
    scriptTags.forEach((script) => {
      if (script.textContent) {
        extractedJs += script.textContent.trim() + "\n\n";
        scriptsToRemove.push(script);
      }
    });
    
    // Remove script tags from HTML for cleaner export
    scriptsToRemove.forEach(script => script.remove());
    
    const cleanHtml = doc.body.innerHTML;
    const combinedJs = extractedJs ? extractedJs + preview.js : preview.js;
    
    return {
      html: cleanHtml,
      css: preview.css,
      js: combinedJs
    };
  };

  const handleCopy = async (content: string, section: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 2000);
      toast({
        title: "Copied!",
        description: `${section} code copied to clipboard.`,
      });
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  const formatExportHtml = () => {
    try {
      const exportCode = getExportCode();
      const parser = new DOMParser();
      const doc = parser.parseFromString(exportCode.html, 'text/html');
      
      const lines: string[] = [];
      const formatNode = (node: Node, level: number): void => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as Element;
          const tagName = element.tagName.toLowerCase();
          const attributes = Array.from(element.attributes)
            .map(attr => `${attr.name}="${attr.value}"`)
            .join(' ');
          
          const openTag = attributes ? `<${tagName} ${attributes}>` : `<${tagName}>`;
          const closeTag = `</${tagName}>`;
          
          const hasOnlyText = element.childNodes.length === 1 && 
                             element.childNodes[0].nodeType === Node.TEXT_NODE;
          const textContent = hasOnlyText ? element.childNodes[0].textContent?.trim() : '';
          const isShort = hasOnlyText && textContent && textContent.length < 50;
          
          if (isShort) {
            lines.push(' '.repeat(level * 2) + openTag + textContent + closeTag);
          } else {
            lines.push(' '.repeat(level * 2) + openTag);
            element.childNodes.forEach(child => formatNode(child, level + 1));
            lines.push(' '.repeat(level * 2) + closeTag);
          }
        } else if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent?.trim();
          if (text) {
            lines.push(' '.repeat(level * 2) + text);
          }
        }
      };
      
      if (doc.body && doc.body.childNodes.length > 0) {
        doc.body.childNodes.forEach(child => formatNode(child, 0));
      }
      
      setFormattedExportHtml(lines.join('\n'));
      toast({
        title: "Formatted!",
        description: "HTML code has been formatted.",
      });
    } catch (error) {
      toast({
        title: "Format failed",
        description: "Unable to format HTML.",
        variant: "destructive",
      });
    }
  };

  const formatExportCss = () => {
    try {
      const exportCode = getExportCode();
      // Basic CSS formatting: add line breaks and indentation
      const formatted = exportCode.css
        .replace(/\{/g, ' {\n  ')
        .replace(/;/g, ';\n  ')
        .replace(/\}/g, '\n}\n')
        .replace(/  \n\}/g, '\n}')
        .trim();
      
      setFormattedExportCss(formatted);
      toast({
        title: "Formatted!",
        description: "CSS code has been formatted.",
      });
    } catch (error) {
      toast({
        title: "Format failed",
        description: "Unable to format CSS.",
        variant: "destructive",
      });
    }
  };

  const formatExportJs = () => {
    try {
      const exportCode = getExportCode();
      // Basic JS formatting: add line breaks
      const formatted = exportCode.js
        .replace(/;(?!\n)/g, ';\n')
        .replace(/\{(?!\n)/g, ' {\n  ')
        .replace(/\}(?!\n)/g, '\n}\n')
        .trim();
      
      setFormattedExportJs(formatted);
      toast({
        title: "Formatted!",
        description: "JavaScript code has been formatted.",
      });
    } catch (error) {
      toast({
        title: "Format failed",
        description: "Unable to format JavaScript.",
        variant: "destructive",
      });
    }
  };

  const getDeviceWidth = () => {
    if (isDesktopView) return undefined; // 100% width
    const device = devicePresets.find((d) => d.name === selectedDevice);
    return device ? device.width : 600;
  };

  const handleOpenConfig = () => {
    // Parse available fields from current HTML
    const headers = parseTableHeaders(htmlCode);
    if (headers.length === 0) {
      toast({
        title: "No table found",
        description: "Add a table with headers to configure field mappings.",
        variant: "destructive",
      });
      return;
    }
    
    setIsConfigOpen(true);
  };

  const handleExpandConfig = () => {
    setIsConfigExpanded(true);
  };

  const handleCloseConfig = () => {
    setIsConfigOpen(false);
    setIsConfigExpanded(false);
  };

  const handleMappingChange = (newMapping: FieldMapping) => {
    setFieldMapping(newMapping);
    toast({
      title: "Configuration applied",
      description: "Preview has been updated with the new field layout.",
    });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Collapsible Controls */}
      <Accordion type="single" collapsible defaultValue="settings" className="border-b border-border">
        <AccordionItem value="settings">
          <AccordionTrigger className="px-4 py-3 hover:no-underline">
            <span className="text-sm font-medium">Device and Mobile Pattern Settings</span>
          </AccordionTrigger>
          <AccordionContent>
            <div>
              {/* Device Controls */}
              <DeviceControls
                selectedDevice={selectedDevice}
                onDeviceChange={setSelectedDevice}
                zoom={zoom}
                onZoomChange={setZoom}
                isDesktopView={isDesktopView}
                onDesktopViewChange={setIsDesktopView}
              />

              {/* Pattern Settings */}
              <div className="px-4 pb-3 flex items-center gap-4 border-t border-border pt-3">
                <label className="text-sm font-medium text-foreground">
                  Mobile Pattern:
                </label>
                <PatternSelector
                  value={selectedPattern}
                  onChange={setSelectedPattern}
                  data-testid="select-pattern"
                />
                <Button
                  onClick={handleOpenConfig}
                  variant="outline"
                  data-testid="button-configure"
                  className="gap-2"
                  disabled={selectedPattern !== "card-list"}
                  title={selectedPattern !== "card-list" ? "Only available for Card List pattern" : "Configure field layout"}
                >
                  <Settings className="w-4 h-4" />
                  Configure Layout
                </Button>
                <Button
                  onClick={handleTransform}
                  variant="default"
                  data-testid="button-transform"
                  className="bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700"
                >
                  Transform
                </Button>
                <Button
                  onClick={() => setIsExportOpen(true)}
                  variant="secondary"
                  data-testid="button-export"
                  className="gap-2 bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700 text-white"
                >
                  <Download className="w-4 h-4" />
                  Export Code
                </Button>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Preview and Configuration Panel */}
      <div className="flex-1 overflow-hidden">
        {isConfigOpen && !isConfigExpanded ? (
          <PanelGroup direction="horizontal" className="h-full">
            {/* Preview Section */}
            <Panel defaultSize={70} minSize={40}>
              <div className="h-full overflow-hidden">
                {viewMode === "preview" ? (
                  <PreviewFrame
                    title={isDesktopView ? "Desktop Preview" : `Device Preview - ${selectedDevice}`}
                    html={preview.html}
                    css={preview.css}
                    js={preview.js}
                    width={getDeviceWidth()}
                    zoom={zoom}
                    showDot={false}
                    data-testid="preview-device"
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                  />
                ) : (
                  <div className="h-full flex flex-col border border-border rounded-lg overflow-hidden bg-card">
                    <div className="h-10 px-4 flex items-center justify-between border-b border-border bg-muted/20">
                      <span className="text-sm font-medium text-muted-foreground">HTML Source</span>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setViewMode("preview")}
                          data-testid="button-view-preview"
                          className="h-7 gap-1 px-2"
                        >
                          <span className="text-xs">Preview</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => setViewMode("source")}
                          data-testid="button-view-source"
                          className="h-7 gap-1 px-2"
                        >
                          <span className="text-xs">Source</span>
                        </Button>
                      </div>
                    </div>
                    <div className="flex-1 overflow-auto bg-background p-6">
                      <div className="max-w-4xl mx-auto">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-semibold text-foreground">HTML Source</h3>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCopy(preview.html, "HTML Source")}
                            data-testid="button-copy-source"
                            className="gap-2"
                          >
                            {copiedSection === "HTML Source" ? (
                              <>
                                <Check className="w-4 h-4" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" />
                                Copy
                              </>
                            )}
                          </Button>
                        </div>
                        <div className="border rounded-lg bg-muted/20 p-4">
                          <pre className="text-sm font-mono whitespace-pre-wrap break-words text-foreground">
                            {preview.html}
                          </pre>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Panel>

            <PanelResizeHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />

            {/* Configuration Panel (Side Panel) */}
            <Panel defaultSize={30} minSize={20} maxSize={60}>
              <div className="h-full overflow-hidden flex flex-col bg-background">
                <ConfigurationPanel
                  isOpen={isConfigOpen}
                  onClose={handleCloseConfig}
                  availableFields={parseTableHeaders(htmlCode)}
                  currentMapping={fieldMapping}
                  onMappingChange={handleMappingChange}
                  isExpanded={false}
                  onExpand={handleExpandConfig}
                />
              </div>
            </Panel>
          </PanelGroup>
        ) : (
          <div className="h-full overflow-hidden">
            {viewMode === "preview" ? (
              <PreviewFrame
                title={isDesktopView ? "Desktop Preview" : `Device Preview - ${selectedDevice}`}
                html={preview.html}
                css={preview.css}
                js={preview.js}
                width={getDeviceWidth()}
                zoom={zoom}
                showDot={false}
                data-testid="preview-device"
                viewMode={viewMode}
                onViewModeChange={setViewMode}
              />
            ) : (
              <div className="h-full flex flex-col border border-border rounded-lg overflow-hidden bg-card">
                <div className="h-10 px-4 flex items-center justify-between border-b border-border bg-muted/20">
                  <span className="text-sm font-medium text-muted-foreground">HTML Source</span>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setViewMode("preview")}
                      data-testid="button-view-preview"
                      className="h-7 gap-1 px-2"
                    >
                      <span className="text-xs">Preview</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => setViewMode("source")}
                      data-testid="button-view-source"
                      className="h-7 gap-1 px-2"
                    >
                      <span className="text-xs">Source</span>
                    </Button>
                  </div>
                </div>
                <div className="flex-1 overflow-auto bg-background p-6">
                  <div className="max-w-4xl mx-auto">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-foreground">HTML Source</h3>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopy(preview.html, "HTML Source")}
                        data-testid="button-copy-source"
                        className="gap-2"
                      >
                        {copiedSection === "HTML Source" ? (
                          <>
                            <Check className="w-4 h-4" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="border rounded-lg bg-muted/20 p-4">
                      <pre className="text-sm font-mono whitespace-pre-wrap break-words text-foreground">
                        {preview.html}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Configuration Panel (Expanded Modal) */}
      {isConfigExpanded && (
        <ConfigurationPanel
          isOpen={isConfigExpanded}
          onClose={handleCloseConfig}
          availableFields={parseTableHeaders(htmlCode)}
          currentMapping={fieldMapping}
          onMappingChange={handleMappingChange}
          isExpanded={true}
        />
      )}


      {/* Live Region */}
      <LiveRegion message={liveMessage} type={liveMessageType} />

      {/* Export Code Dialog */}
      <Dialog open={isExportOpen} onOpenChange={setIsExportOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col" data-testid="dialog-export">
          <DialogHeader>
            <DialogTitle>Export Transformed Code</DialogTitle>
            <DialogDescription>
              Copy the transformed HTML, CSS, and JavaScript code to use in your own website.
              This includes all the responsive transformations and interactive features applied to your table.
            </DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="html" className="flex-1 overflow-hidden flex flex-col">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="html" data-testid="tab-html">HTML</TabsTrigger>
              <TabsTrigger value="css" data-testid="tab-css">CSS</TabsTrigger>
              <TabsTrigger value="javascript" data-testid="tab-javascript">JavaScript</TabsTrigger>
            </TabsList>
            <TabsContent value="html" className="flex-1 overflow-hidden flex flex-col mt-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-muted-foreground">HTML with transformed structure</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={formatExportHtml}
                    data-testid="button-format-html"
                    className="gap-2 hover:bg-green-600 hover:text-white dark:hover:bg-green-600"
                  >
                    <Wand2 className="w-4 h-4" />
                    Format Code
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopy(formattedExportHtml || getExportCode().html, "HTML")}
                    data-testid="button-copy-html"
                    className="gap-2"
                  >
                    {copiedSection === "HTML" ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy HTML
                      </>
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex-1 overflow-auto border rounded-lg bg-muted/20 p-4">
                <pre className="text-xs font-mono">{formattedExportHtml || getExportCode().html}</pre>
              </div>
            </TabsContent>
            <TabsContent value="css" className="flex-1 overflow-hidden flex flex-col mt-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-muted-foreground">CSS with responsive media queries</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={formatExportCss}
                    data-testid="button-format-css"
                    className="gap-2 hover:bg-green-600 hover:text-white dark:hover:bg-green-600"
                  >
                    <Wand2 className="w-4 h-4" />
                    Format Code
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopy(formattedExportCss || getExportCode().css, "CSS")}
                    data-testid="button-copy-css"
                    className="gap-2"
                  >
                    {copiedSection === "CSS" ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy CSS
                      </>
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex-1 overflow-auto border rounded-lg bg-muted/20 p-4">
                <pre className="text-xs font-mono">{formattedExportCss || getExportCode().css}</pre>
              </div>
            </TabsContent>
            <TabsContent value="javascript" className="flex-1 overflow-hidden flex flex-col mt-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-muted-foreground">JavaScript for interactive features (includes pattern-generated code)</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={formatExportJs}
                    data-testid="button-format-js"
                    className="gap-2 hover:bg-green-600 hover:text-white dark:hover:bg-green-600"
                  >
                    <Wand2 className="w-4 h-4" />
                    Format Code
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopy(formattedExportJs || getExportCode().js, "JavaScript")}
                    data-testid="button-copy-js"
                    className="gap-2"
                  >
                    {copiedSection === "JavaScript" ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy JavaScript
                      </>
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex-1 overflow-auto border rounded-lg bg-muted/20 p-4">
                <pre className="text-xs font-mono">{formattedExportJs || getExportCode().js}</pre>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
