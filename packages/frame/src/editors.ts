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
