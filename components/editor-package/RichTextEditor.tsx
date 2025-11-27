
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
import { Column, ColumnBlock } from './extensions/MultiColumn';
import { EditorProps } from '../../types';
import { EditorBubbleMenu, EditorTableMenu } from './menus/EditorMenus';
import { AIModal } from './menus/AIModal';
import { PageSetupModal, PageConfig } from './menus/PageSetupModal';
import { TableOfContents } from './TableOfContents';

// Inline styles for Tiptap specific internals
const TiptapStyles = ({ showHeader, showFooter }: { showHeader: boolean; showFooter: boolean }) => (
  <style>{`
    .ProseMirror {
      outline: none;
      min-height: 100%;
      height: auto; /* Ensure it can grow */
      /* Dynamic padding based on header/footer visibility */
      padding-top: ${showHeader ? '6rem' : '4rem'};
      padding-bottom: ${showFooter ? '6rem' : '4rem'};
      padding-left: 4rem;
      padding-right: 4rem;
      word-break: break-word;
      overflow-wrap: break-word;
      white-space: pre-wrap;
      width: 100%;
      box-sizing: border-box;
    }

    @media (max-width: 640px) {
        .ProseMirror {
            padding: 2rem 1.5rem;
        }
    }

    /* Print Styles */
    @media print {
        @page {
            margin: 0;
            size: auto;
        }
        body {
            background: white;
        }
        .no-print {
            display: none !important;
        }
        .ProseMirror {
            padding: 4rem !important;
        }
        /* Hide placeholders when printing */
        .ProseMirror p.is-editor-empty:first-child::before {
            content: none !important;
        }
    }
    
    .ProseMirror p.is-editor-empty:first-child::before {
      color: #adb5bd;
      content: attr(data-placeholder);
      float: left;
      height: 0;
      pointer-events: none;
    }

    /* Column Styles */
    .ProseMirror .column-block {
        margin: 1.5rem 0;
    }
    .ProseMirror .column {
        border: 1px dashed #e5e7eb;
        border-radius: 6px;
        padding: 0.75rem;
        min-width: 0;
        transition: border-color 0.2s;
    }
    .ProseMirror .column:hover {
        border-color: #9ca3af;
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

    /* Blockquote Styles - Override default typography plugin styles */
    .ProseMirror blockquote {
        font-style: normal;
        font-weight: normal;
        border-left: 4px solid #e5e7eb;
        padding-left: 1rem;
        margin-left: 0;
        margin-right: 0;
        color: #4b5563;
    }
    
    /* Remove automatic quotes added by tailwind typography */
    .ProseMirror blockquote p:before, 
    .ProseMirror blockquote p:after {
        content: none !important;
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
  const [isPageSetupOpen, setIsPageSetupOpen] = useState(false);
  
  // Page Configuration State
  const [pageConfig, setPageConfig] = useState<PageConfig>({
    size: 'auto', // 'a4', 'letter', 'auto'
    orientation: 'portrait',
    showHeader: true,
    showFooter: true,
  });
  
  // Header and Footer Content State
  const [headerText, setHeaderText] = useState('页眉内容');
  const [footerText, setFooterText] = useState('第 1 页');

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
      ColumnBlock,
      Column,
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
        // Ensure min-h-full is used, but allow height to grow automatically
        class: 'prose prose-lg prose-slate max-w-none focus:outline-none min-h-full',
      },
    },
  });

  // Update content if it changes externally
  useEffect(() => {
    if (editor && content && content !== editor.getHTML()) {
       editor.commands.setContent(content);
    }
  }, [content, editor]);

  // Dynamic Paper Styles
  const getPaperStyles = () => {
    const styles: React.CSSProperties = {
        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        position: 'relative',
        transition: 'width 0.3s ease',
    };
    
    if (pageConfig.size === 'auto') {
        styles.width = '100%';
        styles.maxWidth = '850px';
        styles.minHeight = '1000px';
        styles.backgroundColor = '#ffffff';
    } else {
        // Page dimensions in px (approximate for screen @ 96dpi)
        // A4: 210mm x 297mm -> 794px x 1123px
        // Letter: 8.5in x 11in -> 816px x 1056px
        const pageHeight = pageConfig.size === 'a4' ? 1123 : 1056;
        const width = pageConfig.size === 'a4' ? '794px' : '816px';
        
        styles.width = width;
        // Use minHeight instead of fixed height to allow content to grow
        styles.minHeight = `${pageHeight}px`; 
        
        // Visual Pagination Logic:
        // Use a repeating linear gradient to simulate page breaks
        // Pattern: [White Paper] -> [Gray Divider] -> [Transparent Gap]
        const gapSize = 24; // Gap between pages
        const borderSize = 1; // 1px Gray divider
        const pageContentHeight = pageHeight - gapSize;
        
        // Repeating gradient:
        // 0 -> content height: White (#ffffff)
        // content height -> +border: Gray Line (#d1d5db)
        // +border -> pageHeight: Transparent (shows app bg #f5f6f7)
        styles.backgroundImage = `repeating-linear-gradient(
            to bottom, 
            #ffffff, 
            #ffffff ${pageContentHeight}px, 
            #d1d5db ${pageContentHeight}px, 
            #d1d5db ${pageContentHeight + borderSize}px, 
            transparent ${pageContentHeight + borderSize}px, 
            transparent ${pageHeight}px
        )`;
        
        // IMPORTANT: background-size height must match the repeat interval
        styles.backgroundSize = `100% ${pageHeight}px`;
        styles.backgroundRepeat = 'repeat-y';
        
        // Base color can be transparent so the gap shows the app background
        styles.backgroundColor = 'transparent'; 
    }
    
    return styles;
  };

  if (!editor) {
    return <div className="h-full w-full flex items-center justify-center bg-gray-50"><div className="animate-spin w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full"></div></div>;
  }

  return (
    <div className={`flex flex-col h-full w-full overflow-hidden ${className}`}>
      <TiptapStyles showHeader={pageConfig.showHeader} showFooter={pageConfig.showFooter} />
      
      {/* Toolbar at the top */}
      <div className="no-print">
        <EditorToolbar 
            editor={editor} 
            onOpenAI={() => setIsAIModalOpen(true)}
            onOpenPageSetup={() => setIsPageSetupOpen(true)}
        />
      </div>
      
      {/* Main Layout: Sidebar + Editor */}
      <div className="flex flex-1 overflow-hidden relative bg-[#f5f6f7]">
        
        {/* Left Sidebar: Table of Contents */}
        <div className="hidden lg:block w-64 flex-shrink-0 border-r border-gray-200 bg-white h-full overflow-y-auto custom-scrollbar no-print">
            <TableOfContents editor={editor} />
        </div>

        {/* Editor Canvas Area */}
        <div 
            className="flex-1 overflow-y-auto relative p-4 md:p-8 flex justify-center custom-scrollbar" 
            onClick={() => editor.chain().focus().run()}
        >
            {/* Paper Sheet */}
            <div 
                className="flex flex-col group/paper"
                style={getPaperStyles()}
            >
                
                {/* Header Area - Absolute positioned relative to the top of the document */}
                {pageConfig.showHeader && (
                    <div 
                        className="absolute top-0 left-0 right-0 h-24 px-16 pt-8 flex flex-col justify-end z-20 pointer-events-none"
                    >
                        <input 
                            value={headerText}
                            onChange={(e) => setHeaderText(e.target.value)}
                            className="w-full text-center text-xs text-gray-400 border-b border-transparent hover:border-dashed hover:border-gray-300 focus:border-solid focus:border-indigo-500 focus:text-gray-600 outline-none transition-all bg-transparent pointer-events-auto"
                            placeholder="点击输入页眉"
                        />
                    </div>
                )}

                {editor && (
                    <>
                        <EditorBubbleMenu editor={editor} onAIRequest={() => setIsAIModalOpen(true)} />
                        <EditorTableMenu editor={editor} />
                    </>
                )}
                
                {/* Editor Content */}
                {/* Removed 'absolute' to ensure flow. flex-grow ensures it fills min-height. */}
                <EditorContent editor={editor} className="flex-grow z-10" />

                {/* Footer Area - Absolute positioned relative to the bottom of the document */}
                {pageConfig.showFooter && (
                    <div 
                        className="absolute bottom-0 left-0 right-0 h-24 px-16 pb-8 flex flex-col justify-start z-20 pointer-events-none"
                    >
                        <input 
                            value={footerText}
                            onChange={(e) => setFooterText(e.target.value)}
                            className="w-full text-center text-xs text-gray-400 border-t border-transparent hover:border-dashed hover:border-gray-300 focus:border-solid focus:border-indigo-500 focus:text-gray-600 outline-none transition-all bg-transparent pointer-events-auto"
                            placeholder="点击输入页脚"
                        />
                    </div>
                )}

            </div>
        </div>

      </div>

      <AIModal 
        isOpen={isAIModalOpen} 
        onClose={() => setIsAIModalOpen(false)} 
        editor={editor} 
      />

      <PageSetupModal
        isOpen={isPageSetupOpen}
        onClose={() => setIsPageSetupOpen(false)}
        config={pageConfig}
        onConfigChange={setPageConfig}
      />
    </div>
  );
};
