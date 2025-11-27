
import React, { useRef, useEffect, useState } from 'react';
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
  Minus,
  Plus,
  Columns,
  ChevronDown,
  Check,
  PaintRoller,
  Palette,
  Layout,
  Settings2
} from 'lucide-react';

interface EditorToolbarProps {
  editor: Editor;
  onOpenAI: () => void;
  onOpenPageSetup: () => void;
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

const presetColors = [
  { name: '黑色', value: '#000000' },
  { name: '深灰', value: '#4B5563' },
  { name: '灰色', value: '#9CA3AF' },
  { name: '红色', value: '#EF4444' },
  { name: '橙色', value: '#F97316' },
  { name: '黄色', value: '#EAB308' },
  { name: '绿色', value: '#22C55E' },
  { name: '青色', value: '#06B6D4' },
  { name: '蓝色', value: '#3B82F6' },
  { name: '紫色', value: '#A855F7' },
  { name: '粉色', value: '#EC4899' },
  { name: '棕色', value: '#854d0e' },
];

export const EditorToolbar: React.FC<EditorToolbarProps> = ({ editor, onOpenAI, onOpenPageSetup }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const insertMenuRef = useRef<HTMLDivElement>(null);
  const fontFamilyRef = useRef<HTMLDivElement>(null);
  const fontSizeRef = useRef<HTMLDivElement>(null);
  const colorRef = useRef<HTMLDivElement>(null);

  const [isInsertMenuOpen, setIsInsertMenuOpen] = useState(false);
  const [isFontFamilyOpen, setIsFontFamilyOpen] = useState(false);
  const [isFontSizeOpen, setIsFontSizeOpen] = useState(false);
  const [isColorOpen, setIsColorOpen] = useState(false);
  
  // Format Painter State: Stores the styles to be pasted
  const [clipboardStyles, setClipboardStyles] = useState<any>(null);
  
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

  // Handle click outside to close menus
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      
      // For insertMenu, we handle it via mouseEnter/Leave mostly, but click outside is good backup
      if (insertMenuRef.current && !insertMenuRef.current.contains(target)) {
        setIsInsertMenuOpen(false);
      }
      if (fontFamilyRef.current && !fontFamilyRef.current.contains(target)) {
        setIsFontFamilyOpen(false);
      }
      if (fontSizeRef.current && !fontSizeRef.current.contains(target)) {
        setIsFontSizeOpen(false);
      }
      if (colorRef.current && !colorRef.current.contains(target)) {
        setIsColorOpen(false);
      }
    };

    if (isInsertMenuOpen || isFontFamilyOpen || isFontSizeOpen || isColorOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isInsertMenuOpen, isFontFamilyOpen, isFontSizeOpen, isColorOpen]);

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
    setIsInsertMenuOpen(false);
  };

  const addTable = () => {
    (editor.chain().focus() as any).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    setIsInsertMenuOpen(false);
  };

  const addVideo = () => {
    const url = window.prompt('请输入 YouTube 视频链接');
    if (url) {
      // Fix: Use chain().focus() to ensure the command runs in the editor context
      (editor.chain().focus() as any).setYoutubeVideo({
        src: url,
        width: 640,
        height: 480,
      }).run();
    }
    setIsInsertMenuOpen(false);
  };

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('输入链接 URL', previousUrl);

    if (url === null) return;

    if (url === '') {
      (editor.chain().focus().extendMarkRange('link') as any).unsetLink().run();
      return;
    }

    // Fix: Ensure focus before applying link
    (editor.chain().focus().extendMarkRange('link') as any).setLink({ href: url }).run();
  };

  const handleFormatPainter = () => {
    if (clipboardStyles) {
      // Apply Styles
      const chain = editor.chain().focus();
      
      // Remove existing marks to ensure clean application
      chain.unsetMark('bold').unsetMark('italic').unsetMark('strike').unsetMark('underline');
      chain.setMark('textStyle', { color: null, fontSize: null, fontFamily: null }); 

      // Apply boolean marks
      if (clipboardStyles.bold) chain.setMark('bold');
      if (clipboardStyles.italic) chain.setMark('italic');
      if (clipboardStyles.strike) chain.setMark('strike');
      if (clipboardStyles.underline) chain.setMark('underline');
      
      // Apply attributes
      if (clipboardStyles.textStyle) {
          chain.setMark('textStyle', clipboardStyles.textStyle);
      }
      
      chain.run();
      setClipboardStyles(null);
    } else {
      // Copy Styles
      setClipboardStyles({
          bold: editor.isActive('bold'),
          italic: editor.isActive('italic'),
          strike: editor.isActive('strike'),
          underline: editor.isActive('underline'),
          textStyle: editor.getAttributes('textStyle'),
      });
    }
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
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
    setIsInsertMenuOpen(false);
  };

  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  const setColumns = (cols: number) => {
     (editor.chain().focus() as any).setColumns(cols).run();
     setIsInsertMenuOpen(false);
  };

  // Font Helpers
  const currentFontValue = editor.getAttributes('textStyle').fontFamily || 'Inter';
  const currentFontName = fontFamilies.find(f => f.value === currentFontValue)?.name || '默认字体';

  const currentFontSizeValue = editor.getAttributes('textStyle').fontSize || '16px';
  const currentFontSizeName = fontSizes.find(s => s.value === currentFontSizeValue)?.name || '16px';
  
  const currentColor = editor.getAttributes('textStyle').color || '#000000';

  return (
    <div className="flex flex-wrap items-center px-4 py-2 bg-white border-b border-gray-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] z-20 gap-y-2 relative justify-center">
      
      {/* Insert Menu (Hover to open) */}
      <div 
        className="relative mr-1" 
        ref={insertMenuRef}
        onMouseEnter={() => setIsInsertMenuOpen(true)}
        onMouseLeave={() => setIsInsertMenuOpen(false)}
      >
        <Button 
            onClick={() => {}}
            isActive={isInsertMenuOpen}
            title="添加内容"
            className="text-indigo-600 bg-indigo-50 hover:bg-indigo-100 mr-1"
        >
            <Plus size={20} strokeWidth={2.5} />
        </Button>

        {isInsertMenuOpen && (
            <div className="absolute top-full left-0 mt-0 w-64 bg-white rounded-xl shadow-2xl border border-gray-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col gap-1 pt-3">
                {/* Invisible bridge to prevent mouseleave when moving to dropdown */}
                <div className="absolute -top-3 left-0 w-full h-3 bg-transparent" />

                {/* AI Section */}
                <button 
                    onClick={() => { onOpenAI(); setIsInsertMenuOpen(false); }}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-purple-50 text-left rounded-lg group transition-colors"
                >
                    <div className="p-1.5 bg-purple-100 text-purple-600 rounded-md group-hover:bg-purple-200 transition-colors">
                        <Sparkles size={16} />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold text-gray-800">AI 智能写作</span>
                        <span className="text-xs text-gray-500">自动生成、续写或润色内容</span>
                    </div>
                </button>

                {/* Page Setup Section */}
                <button 
                    onClick={() => { onOpenPageSetup(); setIsInsertMenuOpen(false); }}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-indigo-50 text-left rounded-lg group transition-colors"
                >
                    <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-md group-hover:bg-indigo-200 transition-colors">
                        <Settings2 size={16} />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold text-gray-800">页面设置</span>
                        <span className="text-xs text-gray-500">纸张大小、页眉页脚</span>
                    </div>
                </button>

                <div className="h-px bg-gray-100 my-1 mx-2" />

                <div className="px-3 py-1.5">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">媒体与组件</span>
                </div>

                <button onClick={triggerImageUpload} className="flex items-center gap-3 px-3 py-2 hover:bg-gray-100 text-left rounded-lg text-sm text-gray-700">
                    <ImageIcon size={16} className="text-gray-500" />
                    <span>图片</span>
                </button>
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />

                <button onClick={addTable} className="flex items-center gap-3 px-3 py-2 hover:bg-gray-100 text-left rounded-lg text-sm text-gray-700">
                    <TableIcon size={16} className="text-gray-500" />
                    <span>表格</span>
                </button>

                <button onClick={addChart} className="flex items-center gap-3 px-3 py-2 hover:bg-gray-100 text-left rounded-lg text-sm text-gray-700">
                    <BarChart3 size={16} className="text-gray-500" />
                    <span>统计图表</span>
                </button>

                <button onClick={addVideo} className="flex items-center gap-3 px-3 py-2 hover:bg-gray-100 text-left rounded-lg text-sm text-gray-700">
                    <Youtube size={16} className="text-gray-500" />
                    <span>视频链接</span>
                </button>
                
                <button onClick={() => { (editor.chain().focus() as any).setHorizontalRule().run(); setIsInsertMenuOpen(false); }} className="flex items-center gap-3 px-3 py-2 hover:bg-gray-100 text-left rounded-lg text-sm text-gray-700">
                    <Minus size={16} className="text-gray-500" />
                    <span>分割线</span>
                </button>

                <div className="h-px bg-gray-100 my-1 mx-2" />
                
                <div className="px-3 py-1.5">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">分列布局</span>
                </div>
                
                <div className="grid grid-cols-5 gap-1 px-2 pb-1">
                    {[2, 3, 4, 5, 6].map(cols => (
                        <button
                            key={cols}
                            onClick={() => setColumns(cols)}
                            className="flex flex-col items-center justify-center p-1.5 hover:bg-indigo-50 hover:text-indigo-600 rounded border border-transparent hover:border-indigo-100 transition-all text-gray-600"
                            title={`插入 ${cols} 列`}
                        >
                            <Columns size={16} />
                            <span className="text-[10px] font-medium mt-0.5">{cols}列</span>
                        </button>
                    ))}
                </div>

            </div>
        )}
      </div>

      <Divider />

      <div className="flex items-center gap-0.5">
          <Button
            onClick={() => (editor.chain().focus() as any).undo().run()}
            disabled={!editor.can().undo()}
            title="撤销"
          >
            <Undo size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={() => (editor.chain().focus() as any).redo().run()}
            disabled={!editor.can().redo()}
            title="重做"
          >
            <Redo size={18} strokeWidth={2} />
          </Button>
          <Button
            onClick={handleFormatPainter}
            isActive={clipboardStyles !== null}
            title={clipboardStyles ? "点击应用格式" : "格式刷"}
            className={clipboardStyles ? "bg-amber-100 text-amber-700 hover:bg-amber-200 ring-1 ring-amber-300" : ""}
          >
            <PaintRoller size={18} strokeWidth={2} />
          </Button>
      </div>

      <Divider />

      {/* Font Family Selector */}
      <div className="relative mx-1" ref={fontFamilyRef}>
         <button
            onClick={() => setIsFontFamilyOpen(!isFontFamilyOpen)}
            className={`
                flex items-center justify-between gap-2 h-8 px-2.5 text-xs font-medium text-gray-700 
                rounded hover:bg-gray-100 border border-transparent hover:border-gray-200 
                transition-all min-w-[110px]
                ${isFontFamilyOpen ? 'bg-gray-100 border-gray-200' : ''}
            `}
            title="选择字体"
         >
            <span className="truncate max-w-[80px]">{currentFontName}</span>
            <ChevronDown size={14} className={`text-gray-400 transition-transform ${isFontFamilyOpen ? 'rotate-180' : ''}`} />
         </button>

         {isFontFamilyOpen && (
            <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-lg shadow-xl border border-gray-100 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col max-h-[300px] overflow-y-auto">
                <div className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                    字体选择
                </div>
                {fontFamilies.map(font => {
                    const isSelected = currentFontValue.replace(/['"]+/g, '') === font.value;
                    return (
                        <button
                            key={font.value}
                            onClick={() => {
                                (editor.chain().focus() as any).setFontFamily(font.value).run();
                                setIsFontFamilyOpen(false);
                            }}
                            className={`
                                flex items-center justify-between w-full px-3 py-2 text-sm text-left group hover:bg-gray-50 transition-colors
                                ${isSelected ? 'bg-blue-50/50' : ''}
                            `}
                        >
                            <span 
                                style={{ fontFamily: font.value }} 
                                className={`text-gray-700 ${isSelected ? 'text-indigo-600 font-medium' : ''}`}
                            >
                                {font.name}
                            </span>
                            {isSelected && <Check size={14} className="text-indigo-600" />}
                        </button>
                    )
                })}
            </div>
         )}
      </div>

      {/* Font Size Selector */}
      <div className="relative mx-1" ref={fontSizeRef}>
         <button
            onClick={() => setIsFontSizeOpen(!isFontSizeOpen)}
            className={`
                flex items-center justify-between gap-2 h-8 px-2.5 text-xs font-medium text-gray-700 
                rounded hover:bg-gray-100 border border-transparent hover:border-gray-200 
                transition-all min-w-[70px]
                ${isFontSizeOpen ? 'bg-gray-100 border-gray-200' : ''}
            `}
            title="字体大小"
         >
            <span>{currentFontSizeName}</span>
            <ChevronDown size={14} className={`text-gray-400 transition-transform ${isFontSizeOpen ? 'rotate-180' : ''}`} />
         </button>

         {isFontSizeOpen && (
            <div className="absolute top-full left-0 mt-1 w-32 bg-white rounded-lg shadow-xl border border-gray-100 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col max-h-[300px] overflow-y-auto">
                 <div className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                    字号
                </div>
                {fontSizes.map(size => {
                    const isSelected = currentFontSizeValue === size.value;
                    return (
                        <button
                            key={size.value}
                            onClick={() => {
                                (editor.chain().focus() as any).setFontSize(size.value).run();
                                setIsFontSizeOpen(false);
                            }}
                            className={`
                                flex items-center justify-between w-full px-3 py-2 text-sm text-left group hover:bg-gray-50 transition-colors
                                ${isSelected ? 'bg-blue-50/50' : ''}
                            `}
                        >
                            <span className={`text-gray-700 ${isSelected ? 'text-indigo-600 font-medium' : ''}`}>
                                {size.name}
                            </span>
                            {isSelected && <Check size={14} className="text-indigo-600" />}
                        </button>
                    )
                })}
            </div>
         )}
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
           
          {/* Color Picker with Dropdown */}
          <div className="relative mx-1" ref={colorRef}>
             <Button
                onClick={() => setIsColorOpen(!isColorOpen)}
                title="文字颜色"
                className="flex flex-col items-center justify-center gap-0 w-8 h-8 px-0"
             >
                <span className="font-bold text-serif leading-none mt-[-2px]">A</span>
                <div 
                    className="w-4 h-1 mt-0.5 rounded-sm border border-gray-200" 
                    style={{ backgroundColor: currentColor }}
                />
             </Button>

             {isColorOpen && (
                <div className="absolute top-full left-0 mt-1 w-44 bg-white rounded-lg shadow-xl border border-gray-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                     <div className="px-1 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                        预设颜色
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 mb-3">
                        {presetColors.map(color => (
                            <button
                                key={color.value}
                                onClick={() => {
                                    (editor.chain().focus() as any).setColor(color.value).run();
                                    setIsColorOpen(false);
                                }}
                                className={`w-8 h-8 rounded-md hover:scale-105 transition-transform border border-gray-200 relative group`}
                                style={{ backgroundColor: color.value }}
                                title={color.name}
                            >
                                {currentColor === color.value && (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-1.5 h-1.5 rounded-full bg-white shadow-sm ring-1 ring-black/20" />
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                    
                    <div className="h-px bg-gray-100 my-2" />

                    <div className="space-y-1">
                        <button
                            onClick={() => {
                                (editor.chain().focus() as any).unsetColor().run();
                                setIsColorOpen(false);
                            }}
                            className="flex items-center gap-2 w-full px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded text-left"
                        >
                            <Eraser size={14} />
                            <span>恢复默认颜色</span>
                        </button>
                        
                        <div className="relative group">
                            <button className="flex items-center gap-2 w-full px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded text-left">
                                <Palette size={14} />
                                <span>更多颜色...</span>
                            </button>
                            <input
                                type="color"
                                onInput={(event: any) => (editor.chain().focus() as any).setColor(event.target.value).run()}
                                value={currentColor}
                                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                            />
                        </div>
                    </div>
                </div>
             )}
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

    </div>
  );
};
