
import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { ChartComponent } from './ChartComponent';

export const ChartExtension = Node.create({
  name: 'reactComponent',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      type: {
        default: 'bar',
      },
      title: {
        default: '销售预测',
      },
      data: {
        default: [
          { name: '一月', value: 4000 },
          { name: '二月', value: 3000 },
          { name: '三月', value: 2000 },
          { name: '四月', value: 2780 },
          { name: '五月', value: 1890 },
          { name: '六月', value: 2390 },
        ],
      },
      color: {
        default: '#4f46e5'
      }
    };
  },

  parseHTML() {
    return [
      {
        tag: 'react-chart',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['react-chart', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ChartComponent);
  },
});
