import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AccessibilityHintProps {
  message: string;
  onClose?: () => void;
  "data-testid"?: string;
}

export default function AccessibilityHint({
  message,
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
      <p className="text-sm text-foreground flex-1">{message}</p>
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
