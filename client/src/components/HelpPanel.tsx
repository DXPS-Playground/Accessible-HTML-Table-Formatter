import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface HelpPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HelpPanel({ isOpen, onClose }: HelpPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="w-80 border-l border-border bg-card flex flex-col">
      <div className="h-16 px-6 flex items-center justify-between border-b border-border">
        <h2 className="text-base font-semibold text-foreground">
          Accessibility Guide
        </h2>
        <Button
          size="icon"
          variant="ghost"
          onClick={onClose}
          data-testid="button-close-help"
          aria-label="Close help panel"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6 text-sm">
          <section>
            <h3 className="font-semibold text-foreground mb-2">
              Table Best Practices
            </h3>
            <ul className="space-y-2 text-muted-foreground list-disc list-inside">
              <li>Include a <code className="text-xs bg-muted px-1 py-0.5 rounded">&lt;caption&gt;</code> that explains the table</li>
              <li>Use <code className="text-xs bg-muted px-1 py-0.5 rounded">&lt;thead&gt;</code>, <code className="text-xs bg-muted px-1 py-0.5 rounded">&lt;tbody&gt;</code> for structure</li>
              <li>Add <code className="text-xs bg-muted px-1 py-0.5 rounded">scope="col"</code> to column headers</li>
              <li>Use <code className="text-xs bg-muted px-1 py-0.5 rounded">scope="row"</code> for row headers if needed</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-foreground mb-2">Images</h3>
            <ul className="space-y-2 text-muted-foreground list-disc list-inside">
              <li>Always provide meaningful <code className="text-xs bg-muted px-1 py-0.5 rounded">alt</code> text</li>
              <li>Use <code className="text-xs bg-muted px-1 py-0.5 rounded">alt=""</code> for decorative images</li>
              <li>Avoid redundant <code className="text-xs bg-muted px-1 py-0.5 rounded">&lt;figcaption&gt;</code> if info is already in alt</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-foreground mb-2">
              Mobile Patterns
            </h3>
            <ul className="space-y-2 text-muted-foreground list-disc list-inside">
              <li><strong>CSS Stacked:</strong> Preserves table semantics, best for accessibility</li>
              <li><strong>Card List:</strong> Use role="list" and proper labeling</li>
              <li><strong>Accordion:</strong> Implement arrow-key navigation</li>
              <li>Prefer keeping table semantics when possible</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-foreground mb-2">
              Other Tips
            </h3>
            <ul className="space-y-2 text-muted-foreground list-disc list-inside">
              <li>Use <code className="text-xs bg-muted px-1 py-0.5 rounded">&lt;time datetime=""&gt;</code> for dates</li>
              <li>Clear, non-abbreviated header names</li>
              <li>Add <code className="text-xs bg-muted px-1 py-0.5 rounded">&lt;abbr title=""&gt;</code> when needed</li>
              <li>Keep full text in DOM even if visually truncated</li>
            </ul>
          </section>
        </div>
      </ScrollArea>
    </div>
  );
}
