import { useState, useEffect } from "react";
import { Play, HelpCircle, ChevronUp, ChevronDown, Copy, Check, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CodeEditor from "@/components/CodeEditor";
import PreviewFrame from "@/components/PreviewFrame";
import PatternSelector, { MobilePattern } from "@/components/PatternSelector";
import HelpPanel from "@/components/HelpPanel";
import LiveRegion from "@/components/LiveRegion";
import AccessibilityHint from "@/components/AccessibilityHint";
import ThemeToggle from "@/components/ThemeToggle";
import { applyTransform } from "@/lib/tableTransforms";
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

export default function Playground() {
  const { toast } = useToast();
  const [htmlCode, setHtmlCode] = useState(INITIAL_HTML);
  const [cssCode, setCssCode] = useState(INITIAL_CSS);
  const [jsCode, setJsCode] = useState(INITIAL_JS);
  
  const [normalPreview, setNormalPreview] = useState({ html: "", css: "", js: "" });
  const [responsivePreview, setResponsivePreview] = useState({ html: "", css: "", js: "" });
  
  const [selectedPattern, setSelectedPattern] = useState<MobilePattern>("none");
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [liveMessage, setLiveMessage] = useState("");
  const [liveMessageType, setLiveMessageType] = useState<"success" | "warning" | "error" | "info">("info");
  
  const [hints, setHints] = useState<string[]>([]);
  const [isEditorsCollapsed, setIsEditorsCollapsed] = useState(false);
  const [showHtmlEditor, setShowHtmlEditor] = useState(true);
  const [showCssEditor, setShowCssEditor] = useState(true);
  const [showJsEditor, setShowJsEditor] = useState(true);
  const [showNormalPreview, setShowNormalPreview] = useState(true);
  const [showResponsivePreview, setShowResponsivePreview] = useState(true);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  useEffect(() => {
    handleRun();
  }, []);

  const handleRun = () => {
    setNormalPreview({ html: htmlCode, css: cssCode, js: jsCode });
    setResponsivePreview({ html: htmlCode, css: cssCode, js: jsCode });
    setSelectedPattern("none");
    
    checkAccessibility(htmlCode);
    
    setLiveMessage("Previews updated. Ready to apply mobile transforms.");
    setLiveMessageType("info");
  };

  const handleTransform = () => {
    if (selectedPattern === "none") {
      setResponsivePreview({ html: htmlCode, css: cssCode, js: jsCode });
      setLiveMessage("Reset to original table view.");
      setLiveMessageType("info");
      return;
    }

    const result = applyTransform(htmlCode, cssCode, selectedPattern);
    
    if (result.tableCount === 0) {
      setLiveMessage("No tables found in HTML. Add a <table> element to use transforms.");
      setLiveMessageType("error");
      return;
    }

    setResponsivePreview({
      html: result.html,
      css: result.css,
      js: jsCode,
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

  const checkAccessibility = (html: string) => {
    const newHints: string[] = [];
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    
    const tables = doc.querySelectorAll("table");
    tables.forEach((table, index) => {
      if (!table.querySelector("caption")) {
        newHints.push(`Table ${index + 1}: Missing <caption> element. Add a caption to describe the table purpose.`);
      }
      
      const ths = table.querySelectorAll("th");
      let hasScope = false;
      ths.forEach((th) => {
        if (th.hasAttribute("scope")) hasScope = true;
      });
      if (ths.length > 0 && !hasScope) {
        newHints.push(`Table ${index + 1}: Missing scope attributes. Add scope="col" or scope="row" to <th> elements.`);
      }
      
      const imgs = table.querySelectorAll("img");
      imgs.forEach((img, imgIndex) => {
        if (!img.hasAttribute("alt")) {
          newHints.push(`Table ${index + 1}, Image ${imgIndex + 1}: Missing alt text. Add descriptive alt attribute.`);
        }
      });
    });
    
    setHints(newHints);
  };

  const removeHint = (index: number) => {
    setHints((prev) => prev.filter((_, i) => i !== index));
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

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Bar */}
      <header className="h-16 px-6 flex items-center justify-between border-b border-border bg-card">
        <h1 className="text-xl font-semibold text-foreground">
          Accessible Table-to-Card Playground
        </h1>
        <div className="flex items-center gap-2">
          <Button
            onClick={handleRun}
            data-testid="button-run"
            className="gap-2"
          >
            <Play className="w-4 h-4" />
            Run
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setIsHelpOpen(!isHelpOpen)}
            data-testid="button-help"
            aria-label="Toggle help panel"
          >
            <HelpCircle className="w-5 h-5" />
          </Button>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Editors Section */}
          <div className={`border-b border-border ${isEditorsCollapsed ? '' : 'h-80'}`}>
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
                </div>
              </div>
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
            {!isEditorsCollapsed && (
              <div className={`h-[calc(100%-2.5rem)] gap-4 p-4 ${
                [showHtmlEditor, showCssEditor, showJsEditor].filter(Boolean).length === 3
                  ? 'grid grid-cols-3'
                  : [showHtmlEditor, showCssEditor, showJsEditor].filter(Boolean).length === 2
                  ? 'grid grid-cols-2'
                  : 'flex'
              }`}>
                {showHtmlEditor && (
                  <CodeEditor
                    title="HTML"
                    language="html"
                    value={htmlCode}
                    onChange={setHtmlCode}
                    data-testid="input-html"
                  />
                )}
                {showCssEditor && (
                  <CodeEditor
                    title="CSS"
                    language="css"
                    value={cssCode}
                    onChange={setCssCode}
                    data-testid="input-css"
                  />
                )}
                {showJsEditor && (
                  <CodeEditor
                    title="JavaScript"
                    language="javascript"
                    value={jsCode}
                    onChange={setJsCode}
                    data-testid="input-javascript"
                  />
                )}
              </div>
            )}
          </div>

          {/* Accessibility Hints */}
          {hints.length > 0 && (
            <div className="px-4 py-2 space-y-2 border-b border-border bg-muted/10">
              {hints.map((hint, index) => (
                <AccessibilityHint
                  key={index}
                  message={hint}
                  onClose={() => removeHint(index)}
                  data-testid={`hint-${index}`}
                />
              ))}
            </div>
          )}

          {/* Controls */}
          <div className="h-20 px-4 flex items-center gap-4 border-b border-border bg-muted/10">
            <label className="text-sm font-medium text-foreground">
              Mobile Pattern:
            </label>
            <PatternSelector
              value={selectedPattern}
              onChange={setSelectedPattern}
              data-testid="select-pattern"
            />
            <Button
              onClick={handleTransform}
              variant="default"
              data-testid="button-transform"
            >
              Transform
            </Button>
            <Button
              onClick={() => setIsExportOpen(true)}
              variant="secondary"
              data-testid="button-export"
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              Export Code
            </Button>
            <div className="flex-1" />
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="show-normal"
                  checked={showNormalPreview}
                  onCheckedChange={(checked) => setShowNormalPreview(checked as boolean)}
                  data-testid="checkbox-normal-preview"
                />
                <Label htmlFor="show-normal" className="text-sm font-normal cursor-pointer">
                  Normal
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="show-responsive"
                  checked={showResponsivePreview}
                  onCheckedChange={(checked) => setShowResponsivePreview(checked as boolean)}
                  data-testid="checkbox-responsive-preview"
                />
                <Label htmlFor="show-responsive" className="text-sm font-normal cursor-pointer">
                  Responsive (≤600px)
                </Label>
              </div>
            </div>
          </div>

          {/* Previews */}
          {(showNormalPreview || showResponsivePreview) ? (
            <div className="flex-1 p-4 overflow-auto">
              <div className={`h-full gap-4 ${
                showNormalPreview && showResponsivePreview ? 'grid grid-cols-2' : 'flex'
              }`}>
                {showNormalPreview && (
                  <div className="w-full">
                    <PreviewFrame
                      title="Normal Preview"
                      html={normalPreview.html}
                      css={normalPreview.css}
                      js={normalPreview.js}
                      showDot={true}
                      dotColor="blue"
                      data-testid="preview-normal"
                    />
                  </div>
                )}
                {showResponsivePreview && (
                  <div className="w-full">
                    <PreviewFrame
                      title="Responsive Alternative (≤600px)"
                      html={responsivePreview.html}
                      css={responsivePreview.css}
                      js={responsivePreview.js}
                      maxWidth="600px"
                      showDot={true}
                      dotColor="orange"
                      data-testid="preview-responsive"
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <p>Select at least one preview to display</p>
            </div>
          )}

          {/* Live Region */}
          <LiveRegion message={liveMessage} type={liveMessageType} />
        </div>

        {/* Help Panel */}
        <HelpPanel isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
      </div>

      {/* Export Code Dialog */}
      <Dialog open={isExportOpen} onOpenChange={setIsExportOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col" data-testid="dialog-export">
          <DialogHeader>
            <DialogTitle>Export Transformed Code</DialogTitle>
            <DialogDescription>
              Copy the transformed HTML, CSS, and JavaScript code to use in your own website.
              This includes all the responsive transformations applied to your table.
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
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopy(responsivePreview.html, "HTML")}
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
              <div className="flex-1 overflow-auto border rounded-lg bg-muted/20 p-4">
                <pre className="text-xs font-mono">{responsivePreview.html || htmlCode}</pre>
              </div>
            </TabsContent>
            <TabsContent value="css" className="flex-1 overflow-hidden flex flex-col mt-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-muted-foreground">CSS with responsive media queries</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopy(responsivePreview.css, "CSS")}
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
              <div className="flex-1 overflow-auto border rounded-lg bg-muted/20 p-4">
                <pre className="text-xs font-mono">{responsivePreview.css || cssCode}</pre>
              </div>
            </TabsContent>
            <TabsContent value="javascript" className="flex-1 overflow-hidden flex flex-col mt-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-muted-foreground">JavaScript for interactive features</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopy(responsivePreview.js, "JavaScript")}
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
              <div className="flex-1 overflow-auto border rounded-lg bg-muted/20 p-4">
                <pre className="text-xs font-mono">{responsivePreview.js || jsCode}</pre>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
