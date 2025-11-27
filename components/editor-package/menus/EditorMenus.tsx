
import React from 'react';
import { 
  Bold, 
  Italic, 
  Strikethrough, 
  Columns,
  Rows,
  Trash2,
  Sparkles
} from 'lucide-react';

interface MenuProps {
  editor: any; // Using any to avoid type mismatch with esm.sh types
  onAIRequest?: () => void;
}

export const EditorBubbleMenu: React.FC<MenuProps> = ({ editor, onAIRequest }) => {
  if (!editor) return null;

  // BubbleMenu is unavailable in this environment
  return null;
};

export const EditorTableMenu: React.FC<MenuProps> = ({ editor }) => {
  if (!editor) return null;

  // BubbleMenu is unavailable in this environment
  return null;
};
