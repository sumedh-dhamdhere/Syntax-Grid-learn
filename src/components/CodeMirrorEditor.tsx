import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { css as cssLang } from '@codemirror/lang-css';
import { html as htmlLang } from '@codemirror/lang-html';
import { javascript as jsLang } from '@codemirror/lang-javascript';
import { bracketMatching, indentOnInput } from '@codemirror/language';
import { Compartment, EditorState } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { useEffect, useRef } from 'react';

export type CodeLanguage =
  | 'html'
  | 'css'
  | 'javascript'
  | 'typescript'
  | 'jsx'
  | 'python'
  | 'sql'
  | 'shell';

interface CodeMirrorEditorProps {
  id?: string;
  ariaLabel: string;
  language: CodeLanguage;
  value: string;
  onChange: (value: string) => void;
  onRunShortcut?: () => void;
  onCursorMove?: (line: number, col: number) => void;
  className?: string;
}

const architecturalTheme = EditorView.theme(
  {
    '&': {
      height: '100%',
      backgroundColor: '#0B0D11',
      color: '#F1F5F9',
      fontSize: '12px',
      fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
    },
    '.cm-scroller': {
      overflow: 'auto',
      lineHeight: '1.6',
      fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
    },
    '.cm-content': {
      padding: '12px 0',
      caretColor: '#10B981',
    },
    '.cm-gutters': {
      backgroundColor: '#0D1016',
      color: '#64748B',
      borderRight: '1px solid rgba(255, 255, 255, 0.06)',
      fontVariantNumeric: 'tabular-nums',
      minWidth: '40px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#131822',
      color: '#34D399',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(255, 255, 255, 0.025)',
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '&.cm-focused .cm-cursor': {
      borderLeftColor: '#10B981',
    },
    '&.cm-focused .cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(16, 185, 129, 0.22)',
    },
  },
  { dark: true }
);

function getLanguageExtension(lang: CodeLanguage) {
  switch (lang) {
    case 'html':
      return htmlLang({ autoCloseTags: true });
    case 'css':
      return cssLang();
    case 'typescript':
      return jsLang({ typescript: true });
    case 'jsx':
      return jsLang({ jsx: true, typescript: true });
    case 'javascript':
    case 'python':
    case 'sql':
    case 'shell':
    default:
      return jsLang();
  }
}

export function CodeMirrorEditor({
  id,
  ariaLabel,
  language,
  value,
  onChange,
  onRunShortcut,
  onCursorMove,
  className = '',
}: CodeMirrorEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const langCompartment = useRef(new Compartment());
  const attrCompartment = useRef(new Compartment());

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const onRunRef = useRef(onRunShortcut);
  onRunRef.current = onRunShortcut;

  const onCursorRef = useRef(onCursorMove);
  onCursorRef.current = onCursorMove;

  useEffect(() => {
    if (!hostRef.current) return;

    const runBinding = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          onRunRef.current?.();
          return true;
        },
      },
    ]);

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onChangeRef.current(update.state.doc.toString());
      }
      if (update.selectionSet || update.docChanged) {
        const head = update.state.selection.main.head;
        const line = update.state.doc.lineAt(head);
        onCursorRef.current?.(line.number, head - line.from + 1);
      }
    });

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        bracketMatching(),
        closeBrackets(),
        indentOnInput(),
        oneDark,
        architecturalTheme,
        langCompartment.current.of(getLanguageExtension(language)),
        attrCompartment.current.of(
          EditorView.contentAttributes.of({
            ...(id ? { id } : {}),
            'aria-label': ariaLabel,
          })
        ),
        runBinding,
        keymap.of([indentWithTab, ...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap]),
        updateListener,
      ],
    });

    const view = new EditorView({
      state,
      parent: hostRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: langCompartment.current.reconfigure(getLanguageExtension(language)),
    });
  }, [language]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: attrCompartment.current.reconfigure(
        EditorView.contentAttributes.of({
          ...(id ? { id } : {}),
          'aria-label': ariaLabel,
        })
      ),
    });
  }, [ariaLabel, id]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div
      ref={hostRef}
      className={`h-full w-full overflow-hidden bg-[#0B0D11] ${className}`}
    />
  );
}
