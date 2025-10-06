import { useMemo } from "react";

interface PreviewFrameProps {
  title: string;
  html: string;
  css: string;
  js: string;
  width?: number;
  height?: number;
  zoom?: number;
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
  width,
  height,
  zoom = 100,
  maxWidth,
  showDot = false,
  dotColor = "blue",
  "data-testid": testId,
}: PreviewFrameProps) {
  const srcDoc = useMemo(() => {
    return `<!DOCTYPE html>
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
</html>`;
  }, [html, css, js]);

  return (
    <div className="flex flex-col h-full border border-border rounded-lg overflow-hidden bg-card">
      <div className="h-10 px-4 flex items-center justify-between border-b border-border bg-muted/20">
        <div className="flex items-center gap-2">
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
        {width && (
          <div className="px-2 py-0.5 text-xs font-mono text-muted-foreground border border-border rounded bg-background">
            Width: {width}px
          </div>
        )}
      </div>
      <div className="flex-1 overflow-auto bg-background p-4 flex justify-center items-start">
        <div
          style={{
            width: width ? `${width}px` : maxWidth || "100%",
            minHeight: "600px",
            transform: `scale(${zoom / 100})`,
            transformOrigin: "top center",
            transition: "transform 0.2s ease",
          }}
        >
          <iframe
            data-testid={testId}
            title={title}
            srcDoc={srcDoc}
            className="w-full h-full border-2 border-border rounded-lg bg-white"
            sandbox="allow-scripts"
            style={{ minHeight: "600px" }}
          />
        </div>
      </div>
    </div>
  );
}
