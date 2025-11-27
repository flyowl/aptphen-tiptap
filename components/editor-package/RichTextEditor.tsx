
import React, { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Youtube from '@tiptap/extension-youtube';
import Placeholder from '@tiptap/extension-placeholder';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import { FontFamily } from '@tiptap/extension-font-family';
import Link from '@tiptap/extension-link';
import { EditorToolbar } from './EditorToolbar';
import { ChartExtension } from './extensions/ChartExtension';
import { FontSizeExtension } from './extensions/FontSizeExtension';
import { EditorProps } from '../../types';
import { EditorBubbleMenu, EditorTableMenu } from './menus/EditorMenus';
import { AIModal } from './menus/AIModal';
import { TableOfContents } from './TableOfContents';

// Inline styles for Tiptap specific internals
const TiptapStyles = () => (
  <style>{`
    .ProseMirror {
      outline: none;
      min-height: 100%;
      padding: 3rem 4rem;
      word-break: break-word;
      overflow-wrap: break-word;
      white-space: pre-wrap;
      width: 100%;
      box-sizing: border-box;
    }

    @media (max-width: 640px) {
        .ProseMirror {
            padding: 1.5rem;
        }
    }
    
    .ProseMirror p.is-editor-empty:first-child::before {
      color: #adb5bd;
      content: attr(data-placeholder);
      float: left;
      height: 0;
      pointer-events: none;
    }

    /* Table Styles */
    .ProseMirror table {
      border-collapse: collapse;
      table-layout: fixed;
      width: 100%;
      margin: 0;
      overflow: hidden;
    }
    
    .ProseMirror table td,
    .ProseMirror table th {
      min-width: 1em;
      border: 1px solid #d1d5db;
      padding: 6px 8px;
      vertical-align: top;
      box-sizing: border-box;
      position: relative;
    }
    
    .ProseMirror table th {
      font-weight: 600;
      text-align: left;
      background-color: #f3f4f6;
    }
    
    .ProseMirror table .selectedCell:after {
      z-index: 2;
      position: absolute;
      content: "";
      left: 0; right: 0; top: 0; bottom: 0;
      background: rgba(200, 200, 255, 0.4);
      pointer-events: none;
    }
    
    /* Image Styles */
    .ProseMirror img {
      max-width: 100%;
      height: auto;
      border-radius: 4px;
      display: block;
      margin: 1rem 0;
    }
    .ProseMirror img.ProseMirror-selectednode {
      outline: 3px solid #6366f1;
    }

    /* Youtube Styles */
    .ProseMirror div[data-youtube-video] {
        cursor: move;
        padding-right: 24px;
    }
    
    /* Link Styles */
    .ProseMirror a {
      color: #2563eb;
      text-decoration: underline;
      cursor: pointer;
    }
    
    /* Highlight Styles */
    .ProseMirror mark {
      background-color: #fef08a;
      padding: 0.1em 0;
    }
  `}</style>
);

export const RichTextEditor: React.FC<EditorProps> = ({ 
  content, 
  onChange, 
  editable = true,
  className = ''
}) => {
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
            levels: [1, 2, 3],
        }
      }),
      Placeholder.configure({
        placeholder: '输入 / 开始...',
      }),
      Image,
      Youtube.configure({
        controls: false,
        nocookie: true,
      }),
      TextStyle,
      FontFamily,
      FontSizeExtension,
      Color,
      Underline,
      Highlight.configure({
        multicolor: true,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      ChartExtension,
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
    ],
    content: content,
    editable: editable,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      if (onChange) {
        onChange(html);
      }
    },
    editorProps: {
      attributes: {
        class: 'prose prose-lg prose-slate max-w-none focus:outline-none min-h-[800px]',
      },
    },
  });

  // Update content if it changes externally
  useEffect(() => {
    if (editor && content && content !== editor.getHTML()) {
       editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) {
    return <div className="h-full w-full flex items-center justify-center bg-gray-50"><div className="animate-spin w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full"></div></div>;
  }

  return (
    <div className={`flex flex-col h-full w-full overflow-hidden ${className}`}>
      <TiptapStyles />
      
      {/* Toolbar at the top */}
      <EditorToolbar 
        editor={editor} 
        onOpenAI={() => setIsAIModalOpen(true)}
      />
      
      {/* Main Layout: Sidebar + Editor */}
      <div className="flex flex-1 overflow-hidden relative bg-[#f5f6f7]">
        
        {/* Left Sidebar: Table of Contents */}
        <div className="hidden lg:block w-64 flex-shrink-0 border-r border-gray-200 bg-white h-full overflow-y-auto custom-scrollbar">
            <TableOfContents editor={editor} />
        </div>

        {/* Editor Canvas Area */}
        <div className="flex-1 overflow-y-auto relative p-4 md:p-8 flex justify-center" onClick={() => editor.chain().focus().run()}>
            {/* Paper Sheet */}
            <div className="bg-white shadow-sm border border-gray-200 min-h-[1000px] w-full max-w-[850px] relative">
                {editor && (
                    <>
                        <EditorBubbleMenu editor={editor} onAIRequest={() => setIsAIModalOpen(true)} />
                        <EditorTableMenu editor={editor} />
                    </>
                )}
                <EditorContent editor={editor} />
            </div>
        </div>

      </div>

      <AIModal 
        isOpen={isAIModalOpen} 
        onClose={() => setIsAIModalOpen(false)} 
        editor={editor} 
      />
    </div>
  );
};
