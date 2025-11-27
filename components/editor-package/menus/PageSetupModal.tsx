
import React from 'react';
import { X, Layout, FileText, Check } from 'lucide-react';

export interface PageConfig {
  size: 'a4' | 'letter' | 'auto';
  orientation: 'portrait' | 'landscape';
  showHeader: boolean;
  showFooter: boolean;
}

interface PageSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: PageConfig;
  onConfigChange: (config: PageConfig) => void;
}

export const PageSetupModal: React.FC<PageSetupModalProps> = ({ 
  isOpen, 
  onClose, 
  config, 
  onConfigChange 
}) => {
  if (!isOpen) return null;

  const handleSizeChange = (size: PageConfig['size']) => {
    onConfigChange({ ...config, size });
  };

  const toggleHeader = () => {
    onConfigChange({ ...config, showHeader: !config.showHeader });
  };

  const toggleFooter = () => {
    onConfigChange({ ...config, showFooter: !config.showFooter });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md border border-gray-200 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-2 text-gray-800">
            <Layout className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold">页面设置</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
            
            {/* Paper Size */}
            <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">纸张大小</label>
                <div className="grid grid-cols-3 gap-3">
                    <button 
                        onClick={() => handleSizeChange('a4')}
                        className={`flex flex-col items-center gap-2 p-3 border rounded-lg transition-all ${config.size === 'a4' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}
                    >
                        <FileText size={24} className={config.size === 'a4' ? 'text-indigo-600' : 'text-gray-400'} />
                        <span className="text-xs font-medium">A4</span>
                    </button>
                    <button 
                        onClick={() => handleSizeChange('letter')}
                        className={`flex flex-col items-center gap-2 p-3 border rounded-lg transition-all ${config.size === 'letter' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}
                    >
                        <FileText size={24} className={config.size === 'letter' ? 'text-indigo-600' : 'text-gray-400'} />
                        <span className="text-xs font-medium">Letter</span>
                    </button>
                    <button 
                        onClick={() => handleSizeChange('auto')}
                        className={`flex flex-col items-center gap-2 p-3 border rounded-lg transition-all ${config.size === 'auto' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}
                    >
                        <Layout size={24} className={config.size === 'auto' ? 'text-indigo-600' : 'text-gray-400'} />
                        <span className="text-xs font-medium">自动高度</span>
                    </button>
                </div>
            </div>

            <div className="h-px bg-gray-100" />

            {/* Header / Footer Toggles */}
            <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">版式选项</label>
                
                <div 
                    onClick={toggleHeader}
                    className="flex items-center justify-between p-3 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${config.showHeader ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 bg-white'}`}>
                            {config.showHeader && <Check size={14} className="text-white" />}
                        </div>
                        <span className="text-sm text-gray-700 font-medium">显示页眉</span>
                    </div>
                </div>

                <div 
                    onClick={toggleFooter}
                    className="flex items-center justify-between p-3 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${config.showFooter ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 bg-white'}`}>
                            {config.showFooter && <Check size={14} className="text-white" />}
                        </div>
                        <span className="text-sm text-gray-700 font-medium">显示页脚</span>
                    </div>
                </div>
            </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
          <button 
            onClick={onClose} 
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium text-sm shadow-md transition-all"
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
};
