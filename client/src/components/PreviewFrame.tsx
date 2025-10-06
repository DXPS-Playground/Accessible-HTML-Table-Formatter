import { useEffect, useRef } from "react";

interface PreviewFrameProps {
  title: string;
  html: string;
  css: string;
  js: string;
  maxWidth?: string;
  showDot?: boolean;
  dotColor?: string;
  "data-testid"?: string;
}

export default function PreviewFrame({
  title,
  html,
  css,
  js,
  maxWidth,
  showDot = false,
  dotColor = "blue",
  "data-testid": testId,
}: PreviewFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!iframeRef.current) return;

    const iframeDoc = iframeRef.current.contentDocument;
    if (!iframeDoc) return;

    const content = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              margin: 16px;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              color: #1a1a1a;
              background: white;
              line-height: 1.6;
            }
            ${css}
          </style>
        </head>
        <body>
          ${html}
          <script>
            try {
              ${js}
            } catch (err) {
              console.error('Preview error:', err);
            }
          </script>
        </body>
      </html>
    `;

    iframeDoc.open();
    iframeDoc.write(content);
    iframeDoc.close();
  }, [html, css, js]);

  return (
    <div className="flex flex-col h-full border border-border rounded-lg overflow-hidden bg-card">
      <div className="h-10 px-4 flex items-center gap-2 border-b border-border bg-muted/20">
        {showDot && (
          <div
            className={`w-2 h-2 rounded-full ${
              dotColor === "blue" ? "bg-primary" : "bg-warning"
            }`}
            aria-hidden="true"
          />
        )}
        <span className="text-sm font-medium text-muted-foreground">{title}</span>
      </div>
      <div className="flex-1 overflow-auto bg-background p-4 flex justify-center">
        <div
          className="w-full"
          style={{ maxWidth: maxWidth || "100%" }}
        >
          <iframe
            ref={iframeRef}
            data-testid={testId}
            title={title}
            className="w-full h-full border-2 border-border rounded-lg bg-white"
            style={{ minHeight: "400px" }}
            sandbox="allow-scripts"
          />
        </div>
      </div>
    </div>
  );
}
