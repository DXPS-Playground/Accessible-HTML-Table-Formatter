import { AlertTriangle, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface AccessibilityIssue {
  message: string;
  fix: string;
  codeExample: string;
  id: string;
  isFixed?: boolean;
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
  const isFixed = issue.isFixed;
  
  return (
    <div
      data-testid={testId}
      className={`flex items-start gap-3 p-4 border-l-4 rounded-md transition-all duration-1000 ${
        isFixed 
          ? 'bg-green-500/10 border-green-500' 
          : 'bg-warning/10 border-warning'
      }`}
      role="alert"
    >
      <div className="relative w-5 h-5 flex-shrink-0 mt-0.5">
        <AlertTriangle 
          className={`absolute inset-0 w-5 h-5 text-warning transition-opacity duration-500 ${
            isFixed ? 'opacity-0' : 'opacity-100'
          }`} 
        />
        <Check 
          className={`absolute inset-0 w-5 h-5 text-green-500 transition-opacity duration-500 ${
            isFixed ? 'opacity-100' : 'opacity-0'
          }`} 
        />
      </div>
      <div className="flex-1 space-y-2">
        <p className="text-sm text-foreground font-medium">
          {isFixed && <span className="text-green-500">✓ Fixed: </span>}
          {issue.message}
        </p>
        {!isFixed && (
          <div className="text-sm text-muted-foreground">
            <p className="mb-2"><span className="font-medium text-foreground">Fix:</span> {issue.fix}</p>
            <div className="bg-card border border-border rounded-md p-3 font-mono text-xs">
              <pre className="text-foreground whitespace-pre-wrap break-words">{issue.codeExample}</pre>
            </div>
          </div>
        )}
      </div>
      {onClose && !isFixed && (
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
