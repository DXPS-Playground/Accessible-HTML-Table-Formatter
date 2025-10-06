import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface AccessibilityIssue {
  message: string;
  fix: string;
  codeExample: string;
}

interface AccessibilityHintProps {
  issue: AccessibilityIssue;
  onClose?: () => void;
  "data-testid"?: string;
}

export default function AccessibilityHint({
  issue,
  onClose,
  "data-testid": testId,
}: AccessibilityHintProps) {
  return (
    <div
      data-testid={testId}
      className="flex items-start gap-3 p-4 bg-warning/10 border-l-4 border-warning rounded-md"
      role="alert"
    >
      <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
      <div className="flex-1 space-y-2">
        <p className="text-sm text-foreground font-medium">{issue.message}</p>
        <div className="text-sm text-muted-foreground">
          <p className="mb-2"><span className="font-medium text-foreground">Fix:</span> {issue.fix}</p>
          <div className="bg-card border border-border rounded-md p-3 font-mono text-xs">
            <pre className="text-foreground whitespace-pre-wrap break-words">{issue.codeExample}</pre>
          </div>
        </div>
      </div>
      {onClose && (
        <Button
          size="icon"
          variant="ghost"
          onClick={onClose}
          className="w-6 h-6 flex-shrink-0"
          aria-label="Dismiss hint"
        >
          <X className="w-3 h-3" />
        </Button>
      )}
    </div>
  );
}
