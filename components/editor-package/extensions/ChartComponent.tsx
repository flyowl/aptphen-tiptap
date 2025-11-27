import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { BarChart3, TrendingUp, Settings, X, Plus, Trash, Save } from 'lucide-react';

export const ChartComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const type = node.attrs.type || 'bar';
  const title = node.attrs.title;
  const data = node.attrs.data || [];
  const color = node.attrs.color || '#4f46e5'; // Default indigo

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Data helpers
  const updateDataPoint = (index: number, field: string, value: string | number) => {
    const newData = [...data];
    newData[index] = { ...newData[index], [field]: value };
    updateAttributes({ data: newData });
  };

  const addDataPoint = () => {
    const newData = [...data, { name: 'New', value: 0 }];
    updateAttributes({ data: newData });
  };

  const removeDataPoint = (index: number) => {
    const newData = [...data];
    newData.splice(index, 1);
    updateAttributes({ data: newData });
  };

  const COLORS = [
      '#4f46e5', // Indigo
      '#2563eb', // Blue
      '#0891b2', // Cyan
      '#059669', // Emerald
      '#db2777', // Pink
      '#e11d48', // Rose
      '#d97706', // Amber
  ];

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isModalOpen]);

  return (
    <NodeViewWrapper className="chart-component my-8 mx-auto max-w-3xl relative group">
      {/* Chart Visualization */}
      <div 
        className={`
            bg-white rounded-xl border-2 transition-all duration-200 overflow-hidden relative
            ${selected ? 'border-indigo-500 shadow-lg ring-4 ring-indigo-500/10' : 'border-gray-200 shadow-sm'}
        `}
      >
        <div className="p-6 h-[320px] flex flex-col">
            <h3 className="text-center text-gray-700 font-semibold mb-4 text-lg tracking-tight">{title}</h3>
            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    {type === 'bar' ? (
                        <BarChart data={data} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                            <Tooltip 
                                cursor={{fill: '#f9fafb'}}
                                contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                            />
                            <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} animationDuration={500} />
                        </BarChart>
                    ) : (
                        <AreaChart data={data} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                            <defs>
                                <linearGradient id={`colorValue-${color}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                                <stop offset="95%" stopColor={color} stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                            <Tooltip 
                                contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                            />
                            <Area type="monotone" dataKey="value" stroke={color} fillOpacity={1} fill={`url(#colorValue-${color})`} strokeWidth={2} animationDuration={500} />
                        </AreaChart>
                    )}
                </ResponsiveContainer>
            </div>
        </div>
      </div>

      {/* Floating Edit Button - Visible only when selected */}
      {selected && (
         <div className="absolute top-2 right-2 z-10 animate-in fade-in zoom-in-95 duration-200">
             <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-full shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:scale-105 transition-all"
                title="编辑图表"
             >
                <Settings size={14} />
                配置图表
             </button>
         </div>
       )}

      {/* Configuration Modal */}
      {isModalOpen && createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setIsModalOpen(false)}>
              <div 
                className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95 slide-in-from-bottom-4 duration-200"
                onClick={e => e.stopPropagation()}
              >
                  {/* Modal Header */}
                  <div className="flex items-center justify-between p-5 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                          <div className={`p-1.5 rounded-md text-white`} style={{backgroundColor: color}}>
                             <BarChart3 size={18} />
                          </div>
                          <h3 className="font-bold text-lg text-gray-800">图表配置</h3>
                      </div>
                      <button 
                        onClick={() => setIsModalOpen(false)} 
                        className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
                      >
                        <X size={20} />
                      </button>
                  </div>

                  {/* Modal Body */}
                  <div className="overflow-y-auto p-6 space-y-8">
                      
                      {/* Section 1: Basic Config */}
                      <div className="space-y-4">
                          <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">基本设置</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                  <label className="text-sm font-medium text-gray-700">图表标题</label>
                                  <input 
                                      type="text" 
                                      value={title}
                                      onChange={(e) => updateAttributes({ title: e.target.value })}
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all"
                                      placeholder="输入标题..."
                                  />
                              </div>

                              <div className="space-y-2">
                                  <label className="text-sm font-medium text-gray-700">图表类型</label>
                                  <div className="flex bg-gray-100 p-1 rounded-lg">
                                      <button 
                                          onClick={() => updateAttributes({ type: 'bar' })}
                                          className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-md text-sm font-medium transition-all ${type === 'bar' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                      >
                                          <BarChart3 size={16} /> 柱状图
                                      </button>
                                      <button 
                                          onClick={() => updateAttributes({ type: 'area' })}
                                          className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-md text-sm font-medium transition-all ${type === 'area' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                      >
                                          <TrendingUp size={16} /> 面积图
                                      </button>
                                  </div>
                              </div>
                          </div>

                          <div className="space-y-2">
                              <label className="text-sm font-medium text-gray-700">主题颜色</label>
                              <div className="flex flex-wrap gap-2">
                                  {COLORS.map(c => (
                                      <button
                                          key={c}
                                          onClick={() => updateAttributes({ color: c })}
                                          className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${color === c ? 'border-gray-900 scale-110' : 'border-transparent'}`}
                                          style={{backgroundColor: c}}
                                      />
                                  ))}
                              </div>
                          </div>
                      </div>

                      <hr className="border-gray-100" />

                      {/* Section 2: Data Editor */}
                      <div className="space-y-4">
                          <div className="flex items-center justify-between">
                             <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">数据源</h4>
                             <button 
                                onClick={addDataPoint}
                                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-2 py-1 rounded transition-colors flex items-center gap-1"
                             >
                                <Plus size={14} /> 添加行
                             </button>
                          </div>
                          
                          <div className="border border-gray-200 rounded-lg overflow-hidden">
                              <table className="w-full text-sm text-left">
                                  <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                                      <tr>
                                          <th className="px-4 py-3 font-medium">名称 / 标签</th>
                                          <th className="px-4 py-3 font-medium">数值</th>
                                          <th className="px-4 py-3 w-10"></th>
                                      </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-100">
                                      {data.map((point: any, index: number) => (
                                          <tr key={index} className="group hover:bg-gray-50/80 transition-colors">
                                              <td className="px-4 py-2">
                                                  <input 
                                                      type="text" 
                                                      value={point.name} 
                                                      onChange={(e) => updateDataPoint(index, 'name', e.target.value)}
                                                      className="w-full bg-transparent border-none focus:ring-0 p-0 text-sm text-gray-900 font-medium placeholder-gray-400"
                                                      placeholder="标签名"
                                                  />
                                              </td>
                                              <td className="px-4 py-2">
                                                  <input 
                                                      type="number" 
                                                      value={point.value} 
                                                      onChange={(e) => updateDataPoint(index, 'value', parseInt(e.target.value) || 0)}
                                                      className="w-full bg-transparent border-none focus:ring-0 p-0 text-sm text-gray-600 font-mono"
                                                  />
                                              </td>
                                              <td className="px-4 py-2 text-center">
                                                  <button 
                                                      onClick={() => removeDataPoint(index)}
                                                      className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1"
                                                      title="删除行"
                                                  >
                                                      <Trash size={14} />
                                                  </button>
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                              {data.length === 0 && (
                                  <div className="p-8 text-center text-gray-400 text-sm">
                                      暂无数据，点击上方“添加行”开始编辑
                                  </div>
                              )}
                          </div>
                      </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
                      <button 
                        onClick={() => setIsModalOpen(false)}
                        className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium text-sm shadow-md shadow-indigo-200 transition-all hover:scale-[1.02]"
                      >
                        <Save size={16} />
                        完成配置
                      </button>
                  </div>
              </div>
          </div>,
          document.body
      )}
    </NodeViewWrapper>
  );
};
