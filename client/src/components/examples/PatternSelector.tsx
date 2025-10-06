import { useState } from "react";
import PatternSelector, { MobilePattern } from "../PatternSelector";

export default function PatternSelectorExample() {
  const [pattern, setPattern] = useState<MobilePattern>("none");

  return (
    <div className="p-8">
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Select Mobile Pattern:
        </label>
        <PatternSelector
          value={pattern}
          onChange={setPattern}
          data-testid="select-pattern"
        />
      </div>
      <p className="text-sm text-muted-foreground">
        Selected: <span className="font-mono">{pattern}</span>
      </p>
    </div>
  );
}
