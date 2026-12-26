import { PanelBottom, PanelRight, PanelsTopLeft } from "lucide-react";
import type { CSSProperties } from "react";
export const tabs = [
  { kind: "BottomSheet", label: "Bottom Sheet", icon: PanelBottom },
  { kind: "Modal", label: "Modal", icon: PanelsTopLeft },
  { kind: "Drawer", label: "Drawer", icon: PanelRight },
] as const;

export type Kind = (typeof tabs)[number]["kind"];

export function Range({
  name,
  min,
  max,
  value,
  onChange,
}: {
  name: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
}) {
  const unit = (value - min) / (max - min);
  return (
    <label className="range-setting">
      <span>
        {name}
        <output>{value}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        step={max > 100 ? 10 : 1}
        aria-label={name}
        onChange={(e) => onChange(e.target.valueAsNumber)}
        style={{ "--fill": unit * 100 + "%" } as CSSProperties}
      />
    </label>
  );
}
