
import React, { useState } from 'react';
import { Editor } from '@tiptap/react';
import { Sparkles, X, Loader2, Check } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface AIModalProps {
  isOpen: boolean;
  onClose: () => void;
  editor: Editor;
}

export const AIModal: React.FC<AIModalProps> = ({ isOpen, onClose, editor }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedText, setGeneratedText] = useState('');

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setGeneratedText('');

    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        setGeneratedText('错误: 环境变量中未设置 API_KEY');
        setIsGenerating(false);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      
      // Contextualize the request based on editor content
      const context = editor.getText().slice(0, 1000); // provide some context
      
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `你是一个乐于助人的写作助手。
        当前文档上下文: "${context}..."
        
        用户请求: ${prompt}
        
        请直接提供适合富文本编辑器的 HTML 格式内容（使用 <p>, <ul>, <strong> 等标签）。不要使用 Markdown 代码块包裹。语言请使用中文。`,
      });

      setGeneratedText(result.text || '');
    } catch (error) {
      console.error("AI Error:", error);
      setGeneratedText("抱歉，生成文本时遇到错误。");
    } finally {
      setIsGenerating(false);
    }
  };

  const insertContent = () => {
    editor.chain().focus().insertContent(generatedText).run();
    onClose();
    setPrompt('');
    setGeneratedText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg border border-gray-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-white">
          <div className="flex items-center gap-2 text-indigo-700">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-semibold">AI 智能助手</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 overflow-y-auto">
          
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase mb-1">你想写点什么？</label>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="例如：写一段关于 Tiptap 编辑器优势的介绍..."
                className="w-full p-3 pr-12 rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none resize-none h-24 text-sm"
                onKeyDown={(e) => {
                    if(e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleGenerate();
                    }
                }}
              />
              <button 
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="absolute bottom-3 right-3 p-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                 {isGenerating ? <Loader2 className="animate-spin w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {generatedText && (
            <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center justify-between">
                 <span className="text-xs font-medium text-gray-500 uppercase">预览</span>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-sm prose prose-sm max-w-none max-h-60 overflow-y-auto">
                 <div dangerouslySetInnerHTML={{ __html: generatedText }} />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors">
            取消
          </button>
          {generatedText && (
            <button 
                onClick={insertContent}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all"
            >
                <Check className="w-4 h-4" />
                插入文本
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
