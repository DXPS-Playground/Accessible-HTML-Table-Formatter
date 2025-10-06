import { CheckCircle, AlertTriangle, XCircle } from "lucide-react";

interface LiveRegionProps {
  message: string;
  type?: "success" | "warning" | "error" | "info";
}

export default function LiveRegion({ message, type = "info" }: LiveRegionProps) {
  if (!message) return null;

  const icons = {
    success: <CheckCircle className="w-4 h-4 text-success" />,
    warning: <AlertTriangle className="w-4 h-4 text-warning" />,
    error: <XCircle className="w-4 h-4 text-error" />,
    info: null,
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="h-12 px-6 flex items-center gap-2 border-t border-border bg-muted/20"
      data-testid="live-region"
    >
      {icons[type]}
      <span className="text-sm text-foreground">{message}</span>
    </div>
  );
}
