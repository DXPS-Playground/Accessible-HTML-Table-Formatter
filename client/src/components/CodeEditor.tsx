import { useState } from "react";

interface CodeEditorProps {
  title: string;
  language: "html" | "css" | "javascript";
  value: string;
  onChange: (value: string) => void;
  "data-testid"?: string;
}

export default function CodeEditor({
  title,
  language,
  value,
  onChange,
  "data-testid": testId,
}: CodeEditorProps) {
  return (
    <div className="flex flex-col h-full border border-border rounded-lg overflow-hidden bg-card">
      <div className="h-12 px-4 flex items-center border-b border-border bg-muted/30">
        <span className="text-sm font-medium text-foreground">{title}</span>
      </div>
      <div className="flex-1 overflow-hidden">
        <textarea
          data-testid={testId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-full p-4 bg-card text-foreground font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:ring-inset leading-relaxed"
          placeholder={`Enter ${language.toUpperCase()} code here...`}
          spellCheck={false}
          aria-label={`${title} code editor`}
        />
      </div>
    </div>
  );
}
