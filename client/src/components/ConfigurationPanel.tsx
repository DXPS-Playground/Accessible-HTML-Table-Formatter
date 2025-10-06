import { useState, useEffect } from "react";
import { X, GripVertical, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { FieldMapping } from "@/lib/tableTransforms";

interface ConfigurationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  availableFields: string[];
  currentMapping: FieldMapping;
  onMappingChange: (mapping: FieldMapping) => void;
  isExpanded?: boolean;
  onExpand?: () => void;
}

type ZoneType = "header" | "primary" | "secondary" | "footer" | "available";

export default function ConfigurationPanel({
  isOpen,
  onClose,
  availableFields,
  currentMapping,
  onMappingChange,
  isExpanded = false,
  onExpand,
}: ConfigurationPanelProps) {
  const [mapping, setMapping] = useState<FieldMapping>(currentMapping);
  const [draggedField, setDraggedField] = useState<string | null>(null);
  const [draggedFrom, setDraggedFrom] = useState<ZoneType | null>(null);

  useEffect(() => {
    setMapping(currentMapping);
  }, [currentMapping]);

  // Get fields that aren't assigned to any zone
  const unassignedFields = availableFields.filter(
    (field) =>
      !mapping.header.includes(field) &&
      !mapping.primary.includes(field) &&
      !mapping.secondary.includes(field) &&
      !mapping.footer.includes(field)
  );

  const handleDragStart = (field: string, zone: ZoneType) => {
    setDraggedField(field);
    setDraggedFrom(zone);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetZone: ZoneType, targetIndex?: number) => {
    if (!draggedField || !draggedFrom) return;

    const newMapping = { ...mapping };

    // Remove from source zone
    if (draggedFrom !== "available") {
      newMapping[draggedFrom] = newMapping[draggedFrom].filter(
        (f) => f !== draggedField
      );
    }

    // Add to target zone
    if (targetZone !== "available") {
      if (targetIndex !== undefined) {
        newMapping[targetZone].splice(targetIndex, 0, draggedField);
      } else {
        newMapping[targetZone].push(draggedField);
      }
    }

    setMapping(newMapping);
    setDraggedField(null);
    setDraggedFrom(null);
  };

  const handleRemoveField = (field: string, zone: keyof FieldMapping) => {
    const newMapping = { ...mapping };
    newMapping[zone] = newMapping[zone].filter((f) => f !== field);
    setMapping(newMapping);
  };

  const handleApply = () => {
    onMappingChange(mapping);
    onClose();
  };

  const handleReset = () => {
    setMapping({
      header: [],
      primary: [],
      secondary: [],
      footer: [],
    });
  };

  const renderFieldChip = (field: string, zone: ZoneType, index?: number) => (
    <div
      key={field}
      draggable
      onDragStart={() => handleDragStart(field, zone)}
      onDragOver={handleDragOver}
      onDrop={(e) => {
        e.stopPropagation();
        if (index !== undefined) {
          handleDrop(zone, index);
        }
      }}
      className="flex items-center gap-2 px-3 py-2 bg-primary/10 border border-primary/20 rounded-md cursor-move hover-elevate group"
      data-testid={`field-chip-${field}`}
    >
      <GripVertical className="w-3 h-3 text-muted-foreground" />
      <span className="text-sm font-medium flex-1">{field}</span>
      {zone !== "available" && (
        <button
          onClick={() => handleRemoveField(field, zone as keyof FieldMapping)}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
          data-testid={`remove-${field}`}
        >
          <X className="w-3 h-3 text-muted-foreground hover:text-foreground" />
        </button>
      )}
    </div>
  );

  const renderDropZone = (
    zone: keyof FieldMapping,
    title: string,
    description: string,
    maxFields?: number
  ) => (
    <div className="space-y-2">
      <div>
        <Label className="text-sm font-semibold">{title}</Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <div
        onDragOver={handleDragOver}
        onDrop={() => handleDrop(zone)}
        className="min-h-24 p-3 border-2 border-dashed border-border rounded-lg bg-muted/20 space-y-2"
        data-testid={`drop-zone-${zone}`}
      >
        {mapping[zone].length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            Drag fields here
          </p>
        ) : (
          mapping[zone].map((field, index) => renderFieldChip(field, zone, index))
        )}
        {maxFields && mapping[zone].length >= maxFields && (
          <p className="text-xs text-warning text-center">
            Maximum {maxFields} fields
          </p>
        )}
      </div>
    </div>
  );

  const panelContent = (
    <>
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold">Configure Layout</h2>
          <div className="flex items-center gap-2">
            {!isExpanded && onExpand && (
              <Button
                size="sm"
                variant="ghost"
                onClick={onExpand}
                data-testid="button-expand-config"
                className="gap-1 h-8"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="text-xs">Expand</span>
              </Button>
            )}
            {!isExpanded && (
              <Button
                size="icon"
                variant="ghost"
                onClick={onClose}
                data-testid="button-close-config"
                className="h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Drag and drop table columns into different sections of the mobile card layout.
          Reorder fields by dragging them within each section.
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-4">
          <div className="flex gap-4">
            {/* Mobile Card Layout - Left Side */}
            <div className="flex-1 space-y-4">
              <div className="border border-border rounded-lg p-4 bg-card space-y-4">
                <h3 className="text-sm font-semibold text-center mb-4">
                  Mobile Card Layout
                </h3>

                {/* Header Zone */}
                {renderDropZone(
                  "header",
                  "Header",
                  "Primary information shown at the top (1-2 fields recommended)"
                )}

                {/* Primary Content Zone */}
                {renderDropZone(
                  "primary",
                  "Primary Content",
                  "Main details displayed prominently"
                )}

                {/* Secondary Content Zone */}
                {renderDropZone(
                  "secondary",
                  "Secondary Content",
                  "Additional information shown below primary content"
                )}

                {/* Footer Zone */}
                {renderDropZone(
                  "footer",
                  "Footer",
                  "Metadata or less important information at the bottom"
                )}
              </div>
            </div>

            {/* Available Fields - Right Side */}
            <div className="w-64 space-y-2 sticky top-0 self-start">
              <Label className="text-sm font-semibold">Available Fields</Label>
              <div className="flex flex-wrap gap-2 p-3 border border-border rounded-lg bg-background">
                {unassignedFields.length === 0 ? (
                  <p className="text-xs text-muted-foreground w-full text-center py-2">
                    All fields assigned
                  </p>
                ) : (
                  unassignedFields.map((field) =>
                    renderFieldChip(field, "available")
                  )
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 mt-4 border-t border-border">
            <Button
              variant="outline"
              onClick={handleReset}
              data-testid="button-reset-config"
            >
              Reset
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={onClose}
                data-testid="button-close-config-2"
              >
                Close
              </Button>
              <Button
                onClick={handleApply}
                data-testid="button-apply-config"
              >
                Apply
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  // Render as expanded modal
  if (isExpanded) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col" data-testid="dialog-configuration">
          <DialogHeader className="sr-only">
            <DialogTitle>Configure Mobile Card Layout</DialogTitle>
            <DialogDescription>
              Drag and drop table columns into different sections of the mobile card layout.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-hidden flex flex-col">
            {panelContent}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Render as side panel
  return (
    <div className="h-full flex flex-col" data-testid="panel-configuration">
      {panelContent}
    </div>
  );
}
