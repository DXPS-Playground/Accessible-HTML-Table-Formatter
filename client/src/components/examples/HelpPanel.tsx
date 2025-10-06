import { useState } from "react";
import HelpPanel from "../HelpPanel";
import { Button } from "@/components/ui/button";

export default function HelpPanelExample() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="h-screen flex">
      <div className="flex-1 p-8">
        <Button onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? "Close" : "Open"} Help Panel
        </Button>
      </div>
      <HelpPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
}
