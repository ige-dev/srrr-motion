// iPad may request desktop pages. Other touch browsers use the ordinary scroll lock.
export function isIOSWebKit() {
  return (
    navigator.userAgent.includes("AppleWebKit") &&
    (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1))
  );
}

// Use the same definition for initial focus, viewport fitting and scroll recovery.
export function isEditor(node: Element | null): node is HTMLElement {
  if (!(node instanceof HTMLElement)) return false;
  if (node.isContentEditable) return true;
  if (node instanceof HTMLTextAreaElement)
    return !node.readOnly && !node.matches(":disabled");
  return (
    node instanceof HTMLInputElement &&
    !node.readOnly &&
    !node.matches(":disabled") &&
    /^(text|search|tel|url|email|number|password)$/.test(node.type)
  );
}

export function firstEditor(dialog: HTMLDialogElement) {
  for (const node of dialog.querySelectorAll("input,textarea,[contenteditable]")) {
    if (
      isEditor(node) &&
      node.closest("dialog") === dialog &&
      !node.closest("[hidden],[inert]")
    )
      return node;
  }
}
