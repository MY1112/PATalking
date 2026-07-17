import { useState } from 'react';
import type { JsonValue } from '../../../../../packages/domain/src';

export function ResultPanel({ result }: { result: JsonValue | null }): JSX.Element {
  const [copied, setCopied] = useState(false);
  if (result === null)
    return (
      <div className="result-empty">
        <span>✧</span>
        <p>执行结果会显示在这里</p>
        <small>填写输入后运行 Agent</small>
      </div>
    );
  const text = typeof result === 'string' ? result : JSON.stringify(result, null, 2);
  async function copyResult(): Promise<void> {
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }
  return (
    <div className="result-content">
      <div className="result-toolbar">
        <span className="result-label">Output</span>
        <button type="button" onClick={() => void copyResult()}>
          {copied ? '已复制' : '复制结果'}
        </button>
      </div>
      <pre>{text}</pre>
    </div>
  );
}
