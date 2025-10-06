import { useState } from "react";
import CodeEditor from "../CodeEditor";

export default function CodeEditorExample() {
  const [html, setHtml] = useState(`<table>
  <caption>Sample Table</caption>
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">Age</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Alice</td>
      <td>30</td>
    </tr>
  </tbody>
</table>`);

  return (
    <div className="h-64">
      <CodeEditor
        title="HTML"
        language="html"
        value={html}
        onChange={setHtml}
        data-testid="input-html"
      />
    </div>
  );
}
