import type { InputSchema, JsonValue } from '../../../../../packages/domain/src';

interface Props {
  schema: InputSchema;
  values: Record<string, JsonValue>;
  disabled?: boolean;
  onChange: (name: string, value: JsonValue) => void;
}
function labelFor(name: string): string {
  return name.replace(/([A-Z])/g, ' $1').replace(/^./, (char) => char.toUpperCase());
}
export function DynamicInputForm({ schema, values, disabled, onChange }: Props): JSX.Element {
  const required = new Set(schema.required ?? []);
  return (
    <div className="dynamic-form">
      {Object.entries(schema.properties ?? {}).map(([name, field]) => {
        const value = values[name];
        return (
          <label className="field" key={name}>
            <span className="field-label">
              {labelFor(name)} {required.has(name) && <em>*</em>}
            </span>
            {field.description && <span className="field-description">{field.description}</span>}
            {field.type === 'boolean' ? (
              <span className="checkbox-row">
                <input
                  type="checkbox"
                  checked={value === true}
                  disabled={disabled}
                  onChange={(event) => onChange(name, event.target.checked)}
                />{' '}
                启用
              </span>
            ) : field.type === 'number' ? (
              <input
                type="number"
                value={typeof value === 'number' ? value : ''}
                disabled={disabled}
                onChange={(event) =>
                  onChange(name, event.target.value === '' ? '' : Number(event.target.value))
                }
              />
            ) : (
              <textarea
                rows={name === 'text' ? 6 : 3}
                value={typeof value === 'string' ? value : ''}
                disabled={disabled}
                placeholder={`输入${labelFor(name)}…`}
                onChange={(event) => onChange(name, event.target.value)}
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
