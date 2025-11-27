
import React, { useRef, useEffect } from 'react';
import { Editor } from '@tiptap/react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  BarChart3,
  Sparkles,
  Table as TableIcon,
  CheckSquare,
  Image as ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Youtube,
  Link as LinkIcon,
  Eraser,
  Minus
} from 'lucide-react';

interface EditorToolbarProps {
  editor: Editor;
  onOpenAI: () => void;
}

interface ButtonProps {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
  title?: string;
  className?: string;
}

const Button = ({ 
  onClick, 
  isActive = false, 
  disabled = false, 
  children,
  title,
  className = ''
}: ButtonProps) => (
  <button
    onClick={onClick}
    disabled={disabled}
    title={title}
    type="button"
    className={`
      p-1.5 rounded hover:bg-gray-100 transition-all duration-200 relative group
      ${disabled ? 'opacity-30 cursor-not-allowed' : ''}
      ${isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-700'}
      ${className}
    `}
  >
    {children}
  </button>
);

const Divider = () => <div className="w-px h-5 bg-gray-200 mx-1.5" />;

const fontFamilies = [
  { name: '默认字体', value: 'Inter' },
  { name: '微软雅黑', value: 'Microsoft YaHei' },
  { name: '宋体', value: 'SimSun' },
  { name: '黑体', value: 'SimHei' },
  { name: 'Arial', value: 'Arial' },
  { name: 'Georgia', value: 'Georgia' },
  { name: 'Times New Roman', value: 'Times New Roman' },
  { name: 'Courier New', value: 'Courier New' },
  { name: 'JetBrains Mono', value: 'JetBrains Mono' },
];

const fontSizes = [
  { name: '12px', value: '12px' },
  { name: '14px', value: '14px' },
  { name: '16px', value: '16px' },
  { name: '18px', value: '18px' },
  { name: '20px', value: '20px' },
  { name: '24px', value: '24px' },
  { name: '30px', value: '30px' },
  { name: '36px', value: '36px' },
  { name: '48px', value: '48px' },
];

export const EditorToolbar: React.FC<EditorToolbarProps> = ({ editor, onOpenAI }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Force re-render on selection update to update active states
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  useEffect(() => {
    if (!editor) return;
    
    const handleUpdate = () => forceUpdate();
    editor.on('selectionUpdate', handleUpdate);
    editor.on('transaction', handleUpdate);
    
    return () => {
      editor.off('selectionUpdate', handleUpdate);
      editor.off('transaction', handleUpdate);
    };
  }, [editor]);

  if (!editor) {
    return null;
  }

  const addChart = () => {
    editor.chain().focus().insertContent({
        type: 'reactComponent', 
        attrs: {
            type: 'bar',
            title: '新统计图表'
        }
    }).run();
  };

  const addTable = () => {
    (editor.chain().focus() as any).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  const addVideo = () => {
    const url = window.prompt('请输入 YouTube 视频链接');
    if (url) {
      (editor.commands as any).setYoutubeVideo({
        src: url,
        width: 640,
        height: 480,
      });
    }
  };

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('输入链接 URL', previousUrl);

    // cancelled
    if (url === null) {
      return;
    }

    // empty
    if (url === '') {
      (editor.chain().focus().extendMarkRange('link') as any).unsetLink().run();
      return;
    }

    // update link
    (editor.chain().focus().extendMarkRange('link') as any).setLink({ href: url }).run();
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        if (src) {
          (editor.chain().focus() as any).setImage({ src }).run();
        }
      };
      reader.readAsDataURL(file);
    }
    // Reset input
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  const currentFont = editor.getAttributes('textStyle').fontFamily || 'Inter';
  const currentFontSize = editor.getAttributes('textStyle').fontSize || '16px';

  return (
    <div className="flex flex-wrap items-center px-4 py-2 bg-white border-b border-gray-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] z-20 gap-y-2">
      
      <div className="flex items-center gap-0.5">
          <Button
            onClick={() => (editor.chain().focus() as any).undo().run()}
            disabled={!(editor.can().chain().focus() as any).undo().run()}
            title="撤销"
          >
            <Undo size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).redo().run()}
            disabled={!(editor.can().chain().focus() as any).redo().run()}
            title="重做"
          >
            <Redo size={18} strokeWidth={2} />
          </Button>
      </div>

      <Divider />

      <div className="flex items-center gap-0.5">
          <Button 
            onClick={onOpenAI}
            title="AI 智能写作"
            className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
          >
            <Sparkles size={18} strokeWidth={2} />
          </Button>
      </div>

      <Divider />

      {/* Font Family Selector */}
      <div className="flex items-center gap-0.5 px-1">
         <select
           className="h-7 text-xs border border-gray-200 rounded px-1 text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-100 max-w-[100px] cursor-pointer"
           value={currentFont.replace(/['"]+/g, '')}
           onChange={(e) => {
              (editor.chain().focus() as any).setFontFamily(e.target.value).run();
           }}
           title="选择字体"
         >
           {fontFamilies.map(font => (
              <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>
                  {font.name}
              </option>
           ))}
         </select>
      </div>

      {/* Font Size Selector */}
      <div className="flex items-center gap-0.5 px-1">
         <select
           className="h-7 text-xs border border-gray-200 rounded px-1 text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-100 w-[70px] cursor-pointer"
           value={currentFontSize}
           onChange={(e) => {
              (editor.chain().focus() as any).setFontSize(e.target.value).run();
           }}
           title="字体大小"
         >
           {fontSizes.map(size => (
              <option key={size.value} value={size.value}>
                  {size.name}
              </option>
           ))}
         </select>
      </div>

      <Divider />

      <div className="flex items-center gap-0.5">
          <Button
            onClick={() => (editor.chain().focus() as any).toggleHeading({ level: 1 }).run()}
            isActive={editor.isActive('heading', { level: 1 })}
            title="标题 1"
          >
            <Heading1 size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).toggleHeading({ level: 2 }).run()}
            isActive={editor.isActive('heading', { level: 2 })}
            title="标题 2"
          >
            <Heading2 size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).toggleHeading({ level: 3 }).run()}
            isActive={editor.isActive('heading', { level: 3 })}
            title="标题 3"
          >
            <Heading3 size={18} strokeWidth={2} />
          </Button>
      </div>

      <Divider />

      <div className="flex items-center gap-0.5">
          <Button
            onClick={() => (editor.chain().focus() as any).toggleBold().run()}
            isActive={editor.isActive('bold')}
            title="加粗"
          >
            <Bold size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).toggleItalic().run()}
            isActive={editor.isActive('italic')}
            title="斜体"
          >
            <Italic size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).toggleUnderline().run()}
            isActive={editor.isActive('underline')}
            title="下划线"
          >
            <Underline size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).toggleStrike().run()}
            isActive={editor.isActive('strike')}
            title="删除线"
          >
            <Strikethrough size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).toggleHighlight().run()}
            isActive={editor.isActive('highlight')}
            title="高亮"
          >
            <Highlighter size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).toggleCode().run()}
            isActive={editor.isActive('code')}
            title="代码"
          >
            <Code size={18} strokeWidth={2} />
          </Button>
           <div className="relative flex items-center justify-center mx-1" title="文字颜色">
             <input
                type="color"
                onInput={(event: any) => (editor.chain().focus() as any).setColor(event.target.value).run()}
                value={editor.getAttributes('textStyle').color || '#000000'}
                className="w-5 h-5 p-0 rounded-sm cursor-pointer border border-gray-300 overflow-hidden"
              />
          </div>
          <Button
            onClick={setLink}
            isActive={editor.isActive('link')}
            title="插入链接"
          >
            <LinkIcon size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).unsetAllMarks().run()}
            title="清除格式"
          >
            <Eraser size={18} strokeWidth={2} />
          </Button>
      </div>

      <Divider />

      <div className="flex items-center gap-0.5">
        <Button
          onClick={() => (editor.chain().focus() as any).setTextAlign('left').run()}
          isActive={editor.isActive({ textAlign: 'left' })}
          title="左对齐"
        >
          <AlignLeft size={18} strokeWidth={2} />
        </Button>
        <Button
          onClick={() => (editor.chain().focus() as any).setTextAlign('center').run()}
          isActive={editor.isActive({ textAlign: 'center' })}
          title="居中对齐"
        >
          <AlignCenter size={18} strokeWidth={2} />
        </Button>
        <Button
          onClick={() => (editor.chain().focus() as any).setTextAlign('right').run()}
          isActive={editor.isActive({ textAlign: 'right' })}
          title="右对齐"
        >
          <AlignRight size={18} strokeWidth={2} />
        </Button>
        <Button
          onClick={() => (editor.chain().focus() as any).setTextAlign('justify').run()}
          isActive={editor.isActive({ textAlign: 'justify' })}
          title="两端对齐"
        >
          <AlignJustify size={18} strokeWidth={2} />
        </Button>
      </div>

      <Divider />

      <div className="flex items-center gap-0.5">
          <Button
            onClick={() => (editor.chain().focus() as any).toggleBulletList().run()}
            isActive={editor.isActive('bulletList')}
            title="无序列表"
          >
            <List size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).toggleOrderedList().run()}
            isActive={editor.isActive('orderedList')}
            title="有序列表"
          >
            <ListOrdered size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).toggleTaskList().run()}
            isActive={editor.isActive('taskList')}
            title="待办清单"
          >
            <CheckSquare size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).toggleBlockquote().run()}
            isActive={editor.isActive('blockquote')}
            title="引用"
          >
            <Quote size={18} strokeWidth={2} />
          </Button>
      </div>

      <Divider />

      <div className="flex items-center gap-0.5">
          <Button
            onClick={addTable}
            isActive={editor.isActive('table')}
            title="插入表格"
          >
            <TableIcon size={18} strokeWidth={2} />
          </Button>

          <Button
            onClick={triggerImageUpload}
            isActive={editor.isActive('image')}
            title="插入图片"
          >
            <ImageIcon size={18} strokeWidth={2} />
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
            />
          </Button>

          <Button
            onClick={addVideo}
            isActive={editor.isActive('youtube')}
            title="插入视频"
          >
            <Youtube size={18} strokeWidth={2} />
          </Button>

          <Button
            onClick={addChart}
            isActive={editor.isActive('reactComponent')}
            title="插入图表"
          >
            <BarChart3 size={18} strokeWidth={2} />
          </Button>

          <Button
            onClick={() => (editor.chain().focus() as any).setHorizontalRule().run()}
            title="插入分割线"
          >
            <Minus size={18} strokeWidth={2} />
          </Button>
      </div>

    </div>
  );
};
