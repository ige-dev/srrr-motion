import { CopyButton } from "./code-controls";
export { InstallCommand } from "./code-controls";
export function Code({ source, name = "Example.tsx" }: { source: string; name?: string }) {
  const parts = source
    .trim()
    .split(
      /(\/\/[^\n]*|"[^"\n]*"|'[^'\n]*'|\b(?:import|from|const|return|function|default|export|true|false|type|as)\b|\b[A-Z]\w*\b|\b\d+\.?\d*\b)/g,
    );
  return (
    <div className="code-block">
      <div className="file">
        <span>{name}</span>
        <CopyButton value={source.trim()} />
      </div>
      <pre tabIndex={0}>
        <code>
          {parts.map((token, i) =>
            i % 2 === 0 ? (
              token
            ) : (
              <span
                key={i}
                className={
                  token.startsWith("//")
                    ? "comment"
                    : /^["']/.test(token)
                      ? "str"
                      : /^[A-Z]/.test(token)
                        ? "fn"
                        : /^\d/.test(token)
                          ? "num"
                          : "kw"
                }
              >
                {token}
              </span>
            ),
          )}
        </code>
      </pre>
    </div>
  );
}
