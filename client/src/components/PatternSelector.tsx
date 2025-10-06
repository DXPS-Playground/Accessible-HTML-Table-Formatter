import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type MobilePattern =
  | "none"
  | "css-stacked"
  | "card-list"
  | "details-summary"
  | "accordion-rows"
  | "horizontal-scroll"
  | "two-column-cards"
  | "gallery-facts";

interface PatternSelectorProps {
  value: MobilePattern;
  onChange: (value: MobilePattern) => void;
  "data-testid"?: string;
}

const patterns = [
  { value: "none" as const, label: "No Transform" },
  { value: "css-stacked" as const, label: "CSS Stacked (Keep Table)" },
  { value: "card-list" as const, label: "Card List (DOM Transform)" },
  { value: "details-summary" as const, label: "Details/Summary" },
  { value: "accordion-rows" as const, label: "Accordion Rows" },
  { value: "horizontal-scroll" as const, label: "Horizontal Scroll + Sticky" },
  { value: "two-column-cards" as const, label: "Two-Column Cards" },
  { value: "gallery-facts" as const, label: "Gallery + Facts" },
];

export default function PatternSelector({
  value,
  onChange,
  "data-testid": testId,
}: PatternSelectorProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        data-testid={testId}
        className="w-64"
        aria-label="Select mobile pattern"
      >
        <SelectValue placeholder="Select a pattern" />
      </SelectTrigger>
      <SelectContent>
        {patterns.map((pattern) => (
          <SelectItem key={pattern.value} value={pattern.value}>
            {pattern.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
