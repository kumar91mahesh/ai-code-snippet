'use client';

import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

interface CodeBlockProps {
  code: string;
  language: string;
  onCopy?: () => void;
}

/** Map our stored language values to Prism's expected identifiers. */
const LANG_MAP: Record<string, string> = {
  plaintext: 'text',
  cpp: 'cpp',
  csharp: 'csharp',
  yaml: 'yaml',
};

export default function CodeBlock({ code, language, onCopy }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const { success, error } = useToast();
  const lang = LANG_MAP[language] || language || 'text';

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      success('Copied to clipboard');
    } catch {
      error('Could not access clipboard');
    }
    onCopy?.();
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="group relative overflow-hidden rounded-xl border border-border">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-border bg-surface px-3 py-1.5">
        <span className="font-mono text-xs text-muted">{language}</span>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          {copied ? (
            <>
              <Check size={13} className="text-green-400" />
              Copied
            </>
          ) : (
            <>
              <Copy size={13} />
              Copy
            </>
          )}
        </button>
      </div>

      <SyntaxHighlighter
        language={lang}
        style={oneDark}
        showLineNumbers
        customStyle={{
          margin: 0,
          background: 'rgb(var(--background))',
          fontSize: '0.8125rem',
          padding: '1rem',
        }}
        codeTagProps={{ style: { fontFamily: 'var(--font-mono)' } }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
