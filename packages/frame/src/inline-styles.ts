// Save just the longhands we borrow. A shorthand can be empty when only
// one axis is set. Other styles may legitimately change while a panel is open.
export function rememberStyles(style: CSSStyleDeclaration, properties: string[]) {
  const saved = properties.map((name) => ({
    name,
    value: style.getPropertyValue(name),
    priority: style.getPropertyPriority(name),
  }));
  return () => {
    for (const { name, value, priority } of saved) {
      if (value) style.setProperty(name, value, priority);
      else style.removeProperty(name);
    }
  };
}
