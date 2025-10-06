import { useState } from "react";
import AccessibilityHint from "../AccessibilityHint";

export default function AccessibilityHintExample() {
  const [show1, setShow1] = useState(true);
  const [show2, setShow2] = useState(true);

  return (
    <div className="p-8 space-y-4">
      {show1 && (
        <AccessibilityHint
          message="Missing <caption> element. Add a caption to describe the table purpose."
          onClose={() => setShow1(false)}
          data-testid="hint-caption"
        />
      )}
      {show2 && (
        <AccessibilityHint
          message="Image found without alt text. Consider adding alt='Dog, Chow Chow, intake 06/16/2016'."
          onClose={() => setShow2(false)}
          data-testid="hint-alt"
        />
      )}
    </div>
  );
}
