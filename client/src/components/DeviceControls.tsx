import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";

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
  { name: "600px", width: 600, height: 800, category: "custom" },
];

// Filter to only show devices with width <= 600px
export const filteredDevicePresets = devicePresets.filter(d => d.width <= 600);

interface DeviceControlsProps {
  selectedDevice: string;
  onDeviceChange: (deviceName: string) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  isDesktopView: boolean;
  onDesktopViewChange: (checked: boolean) => void;
}

export default function DeviceControls({
  selectedDevice,
  onDeviceChange,
  zoom,
  onZoomChange,
  isDesktopView,
  onDesktopViewChange,
}: DeviceControlsProps) {
  return (
    <div className="flex items-center gap-4 px-4 py-3 border-b border-border bg-muted/10">
      <div className="flex items-center gap-2">
        <Checkbox
          id="desktop-view"
          checked={isDesktopView}
          onCheckedChange={(checked) => onDesktopViewChange(checked as boolean)}
          data-testid="checkbox-desktop-view"
        />
        <Label htmlFor="desktop-view" className="text-sm font-medium cursor-pointer whitespace-nowrap">
          Desktop View (100%)
        </Label>
      </div>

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
            {filteredDevicePresets
              .filter((d) => d.category === "mobile")
              .map((device) => (
                <SelectItem key={device.name} value={device.name}>
                  {device.name} ({device.width}px)
                </SelectItem>
              ))}
            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
              Custom
            </div>
            {filteredDevicePresets
              .filter((d) => d.category === "custom")
              .map((device) => (
                <SelectItem key={device.name} value={device.name}>
                  {device.name}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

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
