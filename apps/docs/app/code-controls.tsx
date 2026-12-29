"use client";

import { useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { translate } from "./language";
import { Check, Copy, TriangleAlert, Terminal } from "lucide-react";

type CopyProps = { value: string; option?: never } | { option: string; value?: never };

export function CopyButton({ value, option }: CopyProps) {
  const [state, setState] = useState<"copy" | "ok" | "selected" | "error">("copy");
  async function copy(event: MouseEvent<HTMLButtonElement>) {
    const code = event.currentTarget
      .closest(".code-block, .command, .option-example")
      ?.querySelector("code");
    try {
      const text = value ?? code?.textContent;
      if (!text) return setState("error");
      await navigator.clipboard.writeText(text);
      setState("ok");
    } catch {
      // A phone on the HTTP preview may have no clipboard API. Let the user
      // copy the selection directly without moving focus to a temporary input.
      const selection = window.getSelection();
      if (code && selection) {
        const range = document.createRange();
        range.selectNodeContents(code);
        const prompt = code.querySelector(':scope > [aria-hidden="true"]');
        if (prompt) range.setStartAfter(prompt);
        selection.removeAllRanges();
        selection.addRange(range);
        setState("selected");
      } else setState("error");
    }
    setTimeout(() => setState("copy"), 2000);
  }
  const t = translate(usePathname().split("/")[1] === "ko" ? "ko" : "en");
  const label = {
    copy: option
      ? t(`Copy example for ${option}`, `${option} 예제 복사`)
      : t("Copy code", "코드 복사"),
    ok: t("Copied", "복사 완료"),
    selected: t("Code selected. Use Copy.", "코드를 선택했습니다. 복사를 눌러 주세요."),
    error: t(
      "Copy failed. Select the code to copy it.",
      "복사 실패. 코드를 직접 선택하세요.",
    ),
  }[state];
  return (
    <button
      type="button"
      className="icon copy"
      title={label}
      aria-label={label}
      onClick={copy}
    >
      {state === "ok" ? (
        <Check size={16} />
      ) : state === "error" || state === "selected" ? (
        <TriangleAlert size={16} />
      ) : (
        <Copy size={16} />
      )}
      {state !== "copy" && (
        <span className="copy-note" role="status">
          {label}
        </span>
      )}
    </button>
  );
}

const managers = ["npm", "pnpm", "yarn", "bun"];
export function InstallCommand() {
  const [selected, setSelected] = useState("npm");
  const command =
    selected +
    (selected === "npm" ? " i " : " add ") +
    "srrr-motion" +
    (selected === "yarn" || selected === "bun" ? " motion" : "");
  return (
    <div className="command">
      <div className="package-tabs">
        <Terminal size={16} />
        {managers.map((name) => (
          <button
            key={name}
            aria-pressed={selected === name}
            onClick={() => setSelected(name)}
          >
            {name}
          </button>
        ))}
        <CopyButton value={command} />
      </div>
      <pre tabIndex={0}>
        <code>
          <span aria-hidden="true">$ </span>
          {command}
        </code>
      </pre>
    </div>
  );
}
