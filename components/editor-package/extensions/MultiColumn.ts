
import { Node, mergeAttributes } from '@tiptap/core'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    columnBlock: {
      setColumns: (cols: number) => ReturnType;
    }
  }
}

export const Column = Node.create({
  name: 'column',
  content: 'block+',
  isolating: true,
  
  parseHTML() {
    return [{ tag: 'div[class~="column"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { class: 'column' }), 0]
  },
})

export const ColumnBlock = Node.create({
  name: 'columnBlock',
  group: 'block',
  content: 'column+',
  defining: true,
  isolating: true,

  addAttributes() {
    return {
      cols: {
        default: 2,
      }
    }
  },

  parseHTML() {
    return [{ tag: 'div[class~="column-block"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    const cols = HTMLAttributes.cols || 2;
    // Mobile responsive: stack on small screens, grid on larger
    const style = `display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 1rem; width: 100%;`;
    
    return ['div', mergeAttributes(HTMLAttributes, { class: 'column-block', style, 'data-cols': cols }), 0]
  },

  addCommands() {
    return {
      setColumns: (cols: number) => ({ commands }) => {
        const columns = Array.from({ length: cols }).map(() => ({
          type: 'column',
          content: [{ type: 'paragraph' }]
        }));
        
        return commands.insertContent({
          type: 'columnBlock',
          attrs: { cols },
          content: columns
        })
      },
    }
  },
})
