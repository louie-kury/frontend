'use client';

import { useEffect, type ReactNode } from 'react';
import { Placeholder } from '@tiptap/extension-placeholder';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Bold, Italic, List, ListOrdered, Redo2, Undo2 } from 'lucide-react';
import { myLabelClass } from '@/components/atoms/my-field';
import { Text, textClass } from '@/components/ui/type';

const limit = 1000;

export function BoardEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        link: false,
      }),
      Placeholder.configure({ placeholder: '내용을 입력해주세요.' }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: 'board-editor min-h-40 px-3 py-3 outline-none',
        'aria-label': '내용을 입력해주세요.',
      },
    },
    onUpdate: ({ editor: current }) => {
      const next = current.getText();
      if (next.length > limit) {
        current.commands.undo();
        return;
      }
      onChange(next);
    },
  });

  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (!current) return null;
      return {
        bold: current.isActive('bold'),
        italic: current.isActive('italic'),
        bullet: current.isActive('bulletList'),
        ordered: current.isActive('orderedList'),
      };
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (editor.getText() === value) return;
    editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  return (
    <div className="flex flex-col gap-1">
      <span className={myLabelClass}>* 내용</span>
      <input type="hidden" name="body" value={value} />
      <div className="overflow-hidden rounded-xl border border-[#e6d8d2] bg-white">
        <div className="flex gap-1 border-b border-[#efe4dc] px-2 py-1">
          <EditorTool
            label="굵게"
            pressed={Boolean(active?.bold)}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold size={16} />
          </EditorTool>
          <EditorTool
            label="기울임"
            pressed={Boolean(active?.italic)}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic size={16} />
          </EditorTool>
          <EditorTool
            label="글머리 목록"
            pressed={Boolean(active?.bullet)}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List size={16} />
          </EditorTool>
          <EditorTool
            label="번호 목록"
            pressed={Boolean(active?.ordered)}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered size={16} />
          </EditorTool>
          <EditorTool
            label="실행 취소"
            disabled={!editor}
            onClick={() => editor?.chain().focus().undo().run()}
          >
            <Undo2 size={16} />
          </EditorTool>
          <EditorTool
            label="다시 실행"
            disabled={!editor}
            onClick={() => editor?.chain().focus().redo().run()}
          >
            <Redo2 size={16} />
          </EditorTool>
        </div>
        {editor ? <EditorContent editor={editor} /> : <div className="min-h-40" />}
      </div>
      <Text size="caption" tone="muted">
        {value.length}/{limit}
      </Text>
    </div>
  );
}

function EditorTool({
  label,
  pressed = false,
  disabled,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={`flex size-8 items-center justify-center rounded-lg disabled:text-[#e6d8d2] ${textClass({ size: 'caption', tone: pressed ? 'ink' : 'muted' })} ${pressed ? 'bg-[#efe4dc]' : ''}`}
    >
      {children}
    </button>
  );
}
