
import React, { useEffect, useState } from 'react';
import { Editor } from '@tiptap/react';
import { List } from 'lucide-react';

interface TOCItem {
  id: string;
  text: string;
  level: number;
  pos: number;
}

export const TableOfContents: React.FC<{ editor: Editor }> = ({ editor }) => {
  const [items, setItems] = useState<TOCItem[]>([]);

  useEffect(() => {
    if (!editor) return;

    const updateTOC = () => {
      const newItems: TOCItem[] = [];
      const content = editor.getJSON();

      let headingCount = 0;

      // Helper function to recursively find headings
      // Note: Tiptap structure is usually flat for blocks, but good to be robust
      editor.state.doc.descendants((node, pos) => {
        if (node.type.name === 'heading') {
          // Get text content
          const text = node.textContent;
          if (text) {
             newItems.push({
                id: `heading-${headingCount++}`,
                text,
                level: node.attrs.level,
                pos
             });
          }
        }
      });

      setItems(newItems);
    };

    // Initial load
    updateTOC();

    // Subscribe to updates
    editor.on('update', updateTOC);

    return () => {
      editor.off('update', updateTOC);
    };
  }, [editor]);

  const handleItemClick = (pos: number) => {
    editor.chain().focus().setTextSelection(pos).scrollIntoView().run();
  };

  return (
    <div className="p-4">
      <div className="flex items-center gap-2 mb-4 text-gray-500 font-medium pb-2 border-b border-gray-100">
         <List size={16} />
         <span className="text-sm">文档目录</span>
      </div>
      
      {items.length === 0 ? (
        <div className="text-xs text-gray-400 italic">
          暂无标题
        </div>
      ) : (
        <ul className="space-y-1">
          {items.map((item, index) => (
            <li key={index}>
              <button
                onClick={() => handleItemClick(item.pos)}
                className={`
                  w-full text-left text-sm py-1.5 px-2 rounded-md hover:bg-gray-100 transition-colors truncate
                  ${item.level === 1 ? 'font-semibold text-gray-800' : ''}
                  ${item.level === 2 ? 'pl-4 text-gray-700' : ''}
                  ${item.level === 3 ? 'pl-8 text-gray-600' : ''}
                `}
                title={item.text}
              >
                {item.text}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
