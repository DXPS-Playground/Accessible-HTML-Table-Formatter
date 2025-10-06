import PreviewFrame from "../PreviewFrame";

export default function PreviewFrameExample() {
  const html = `<h1>Hello World</h1><p>This is a preview.</p>`;
  const css = `h1 { color: #2563eb; } p { color: #64748b; }`;
  const js = `console.log('Preview loaded');`;

  return (
    <div className="h-96">
      <PreviewFrame
        title="Normal Preview"
        html={html}
        css={css}
        js={js}
        showDot={true}
        dotColor="blue"
        data-testid="preview-normal"
      />
    </div>
  );
}
