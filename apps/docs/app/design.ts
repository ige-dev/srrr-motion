import type { Language } from "./language";
import type { Kind } from "./controls";

export const palettes = [
  {
    surface: "#ffffff",
    color: "#191925",
    accent: "#288858",
    handleColor: "#cccccc",
    backdrop: "#000000",
  },
  {
    surface: "#201d30",
    color: "#faf9ff",
    accent: "#ad99ff",
    handleColor: "#817b98",
    backdrop: "#110d21",
  },
  {
    surface: "#effaf5",
    color: "#133f36",
    accent: "#04755c",
    handleColor: "#73bdaa",
    backdrop: "#0d382f",
  },
  {
    surface: "#fff6ee",
    color: "#442518",
    accent: "#ae411c",
    handleColor: "#d9a48e",
    backdrop: "#391d25",
  },
] as const;

export type Colors = Record<keyof (typeof palettes)[number], string>;
export type Design = {
  variant: "attached" | "floating" | "actions";
  handle: "inline" | "overlay" | "none" | "invisible" | "custom";
  size: number;
  handleLength: number;
  handleThickness: number;
  actionGap: number;
  inset: number;
  radius: number;
  colors: Colors;
};

export const initialDesign: Design = {
  variant: "floating",
  handle: "none",
  size: 32,
  handleLength: 40,
  handleThickness: 4,
  actionGap: 8,
  inset: 16,
  radius: 28,
  colors: palettes[0],
};

export function designTheme(kind: Kind, design: Design) {
  const bar = kind !== "Modal" && (design.handle === "inline" || design.handle === "overlay");
  const overlay = kind === "BottomSheet" && design.handle === "overlay";
  const headerTop = overlay
    ? design.size
    : design.handle === "none" || kind !== "BottomSheet"
      ? 22
      : 4;
  const spacing =
    design.variant === "actions"
      ? {
          actionGap: design.actionGap,
          ...(overlay && { bodyPadding: design.size + "px 0 0" }),
        }
      : {
          headerPadding: headerTop + "px 24px 0",
          bodyPadding: "10px 24px 0",
          footerPadding: "14px 24px 22px",
        };
  return {
    ...design.colors,
    backdrop: design.colors.backdrop + "66",
    radius: design.radius,
    width: kind === "Drawer" ? 320 : 400,
    ...(bar && {
      handleLength: design.handleLength,
      handleThickness: design.handleThickness,
    }),
    ...spacing,
  };
}

// The preview and the example use exactly the same theme and handle settings.
export function handleSettings(design: Design) {
  const { handle, size } = design;
  if (handle === "none") return false;
  if (handle === "overlay") return { size, placement: "overlay" as const };
  if (handle === "invisible") return { size, indicator: false };
  if (handle === "custom") return { size, indicator: "•••" };
  return { size };
}

export function designCode(kind: Kind, design: Design, lang: Language) {
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  const { variant, inset } = design;
  const theme = designTheme(kind, design);
  const entries = Object.entries(theme)
    .map(([key, value]) => "        " + key + ": " + JSON.stringify(value))
    .join(",\n");
  const grip = JSON.stringify(handleSettings(design)).replace(/"(\w+)":/g, "$1: ");
  const handleProp = kind === "Modal" ? "" : "\n      handle={" + grip + "}";
  const actions = variant === "actions";
  const content = actions
    ? `<FrameClose>${t("Play next", "다음에 재생")}</FrameClose>
      <FrameClose>${t("Add to queue", "대기열에 추가")}</FrameClose>
      <FrameClose>${t("View album", "앨범 보기")}</FrameClose>`
    : `<p>Violet Horizon · srrr Studio</p>`;
  const heading = actions
    ? ""
    : "\n      header={<strong>" + t("Listening mode", "감상 모드") + "</strong>}";
  return `import { ${kind}, FrameClose } from "srrr-motion";

export default function Example() {
  return (
    <${kind}
      label="${actions ? t("Track actions", "곡 메뉴") : t("Listening mode", "감상 모드")}"
      trigger="${t("Open", "열기")}"
      variant="${variant}"
      inset={${inset}}${handleProp}
      theme={{
${entries}
      }}${heading}
      footer={<FrameClose>${actions ? t("Cancel", "취소") : t("Done", "완료")}</FrameClose>}
    >
      ${content}
    </${kind}>
  );
}`;
}
