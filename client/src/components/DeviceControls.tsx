import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export interface DevicePreset {
  name: string;
  width: number;
  height: number;
  category: "mobile" | "tablet" | "desktop" | "custom";
}

export const devicePresets: DevicePreset[] = [
  { name: "iPhone SE", width: 375, height: 667, category: "mobile" },
  { name: "iPhone 12 Pro", width: 390, height: 844, category: "mobile" },
  { name: "iPhone 14 Pro Max", width: 430, height: 932, category: "mobile" },
  { name: "Pixel 5", width: 393, height: 851, category: "mobile" },
  { name: "Samsung Galaxy S20", width: 360, height: 800, category: "mobile" },
  { name: "iPad Mini", width: 768, height: 1024, category: "tablet" },
  { name: "iPad Air", width: 820, height: 1180, category: "tablet" },
  { name: "iPad Pro 12.9", width: 1024, height: 1366, category: "tablet" },
  { name: "Desktop 1920x1080", width: 1920, height: 1080, category: "desktop" },
  { name: "Desktop 1366x768", width: 1366, height: 768, category: "desktop" },
  { name: "Custom 600px", width: 600, height: 800, category: "custom" },
];

interface DeviceControlsProps {
  selectedDevice: string;
  onDeviceChange: (deviceName: string) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  isRotated: boolean;
  onRotateToggle: () => void;
  currentWidth: number;
  currentHeight: number;
}

export default function DeviceControls({
  selectedDevice,
  onDeviceChange,
  zoom,
  onZoomChange,
  isRotated,
  onRotateToggle,
  currentWidth,
  currentHeight,
}: DeviceControlsProps) {
  return (
    <div className="flex items-center gap-4 px-4 py-3 border-b border-border bg-muted/10">
      <div className="flex items-center gap-2">
        <Label htmlFor="device-select" className="text-sm font-medium whitespace-nowrap">
          Device:
        </Label>
        <Select value={selectedDevice} onValueChange={onDeviceChange}>
          <SelectTrigger
            id="device-select"
            className="w-48"
            data-testid="select-device"
          >
            <SelectValue placeholder="Select device" />
          </SelectTrigger>
          <SelectContent>
            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
              Mobile
            </div>
            {devicePresets
              .filter((d) => d.category === "mobile")
              .map((device) => (
                <SelectItem key={device.name} value={device.name}>
                  {device.name} ({device.width} × {device.height})
                </SelectItem>
              ))}
            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
              Tablet
            </div>
            {devicePresets
              .filter((d) => d.category === "tablet")
              .map((device) => (
                <SelectItem key={device.name} value={device.name}>
                  {device.name} ({device.width} × {device.height})
                </SelectItem>
              ))}
            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
              Desktop
            </div>
            {devicePresets
              .filter((d) => d.category === "desktop")
              .map((device) => (
                <SelectItem key={device.name} value={device.name}>
                  {device.name} ({device.width} × {device.height})
                </SelectItem>
              ))}
            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
              Custom
            </div>
            {devicePresets
              .filter((d) => d.category === "custom")
              .map((device) => (
                <SelectItem key={device.name} value={device.name}>
                  {device.name} ({device.width} × {device.height})
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2 px-3 py-1 border border-border rounded-md bg-background text-xs font-mono">
        <span className="text-muted-foreground">
          {isRotated ? currentHeight : currentWidth} × {isRotated ? currentWidth : currentHeight}
        </span>
      </div>

      <Button
        size="sm"
        variant="outline"
        onClick={onRotateToggle}
        data-testid="button-rotate"
        className="gap-2"
      >
        <RotateCw className="w-4 h-4" />
        Rotate
      </Button>

      <div className="flex items-center gap-3 flex-1 max-w-xs">
        <Label htmlFor="zoom-slider" className="text-sm font-medium whitespace-nowrap">
          Zoom:
        </Label>
        <Slider
          id="zoom-slider"
          min={25}
          max={200}
          step={25}
          value={[zoom]}
          onValueChange={(values) => onZoomChange(values[0])}
          className="flex-1"
          data-testid="slider-zoom"
        />
        <span className="text-sm font-mono w-12 text-right">{zoom}%</span>
      </div>
    </div>
  );
}
