import { CopyButton } from "./code-controls";

// Each row has a name, any labeled details, a description and a copyable example.
export function Options({ head, rows }: { head: string[]; rows: string[][] }) {
  const labels = head.slice(1, -1);
  return (
    <dl className="options">
      {rows.map((row) => {
        const name = row[0];
        const description = row[head.length - 1];
        const example = row[head.length];
        if (row.length !== head.length + 1 || !example) {
          throw new Error(`Check the option details and example for ${name}.`);
        }
        return (
          <div className="option-row" key={name}>
            <dt>
              <code>{name}</code>
              {labels.map((label, index) => (
                <span key={label}>
                  <small>{label}</small>
                  {row[index + 1]}
                </span>
              ))}
            </dt>
            <dd>
              <p>{description}</p>
              <div className="option-example">
                <code dir="ltr">{example}</code>
                <CopyButton option={name} />
              </div>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
