
import React, { useState } from 'react';
import { RichTextEditor } from './components/editor-package/RichTextEditor';
import { FileText, Share2, MoreHorizontal, User } from 'lucide-react';

const INITIAL_CONTENT = `
<h1>欢迎使用 Pro Tiptap 编辑器</h1>
<p>这是一个功能强大的，基于 <strong>React 的富文本编辑器</strong>，仿腾讯文档风格设计。</p>

<h3>项目待办清单</h3>
<p>使用我们需要的新任务列表功能保持条理：</p>
<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true">更新 Markdown 元素样式</li>
  <li data-type="taskItem" data-checked="true">修复悬浮气泡菜单</li>
  <li data-type="taskItem" data-checked="false">实现图表配置选项</li>
  <li data-type="taskItem" data-checked="false">添加表格功能</li>
</ul>

<h3>功能演示：</h3>
<ul>
  <li><strong>Markdown 快捷键</strong> (尝试输入 <code>#</code> 空格, 或 <code>-</code> 空格)</li>
  <li><strong>AI 助手</strong> 集成</li>
  <li><strong>视频支持</strong> (YouTube 等)</li>
  <li><strong>表格</strong> 支持调整大小</li>
  <li><strong>交互式图表</strong> 支持编辑数据</li>
</ul>

<p>选择任意文本查看 <strong>悬浮菜单</strong>，或点击下方表格内部查看表格控件。</p>

<table>
  <tbody>
    <tr>
      <th>功能</th>
      <th>状态</th>
      <th>备注</th>
    </tr>
    <tr>
      <td>Markdown</td>
      <td>✅ 就绪</td>
      <td>使用 Typography 插件</td>
    </tr>
    <tr>
      <td>表格</td>
      <td>✅ 就绪</td>
      <td>支持列宽调整</td>
    </tr>
    <tr>
      <td>图表</td>
      <td>✅ 就绪</td>
      <td>数据可编辑</td>
    </tr>
  </tbody>
</table>

<p>下面是一个自定义 <strong>图表节点</strong> 的示例。点击图表即可查看配置按钮！</p>

<react-chart type="area" title="月度增长趋势" color="#0891b2"></react-chart>

<p>试着编辑这段内容吧！</p>
`;

const App: React.FC = () => {
  const [content, setContent] = useState<string>(INITIAL_CONTENT);

  return (
    <div className="flex flex-col h-screen bg-[#f5f6f7] overflow-hidden">
      {/* Top Navigation Bar (Tencent Docs Style) */}
      <div className="flex-none h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-30">
        <div className="flex items-center gap-4">
          <div className="bg-blue-500 p-1.5 rounded text-white">
            <FileText size={20} />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-gray-800">未命名文档</h1>
            <div className="flex items-center gap-2 text-xs text-gray-500">
               <span>自动保存</span>
               <span>•</span>
               <span>最近修改刚刚</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
           <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded transition-colors">
              <MoreHorizontal size={16} />
           </button>
           <button className="flex items-center gap-1 px-4 py-1.5 bg-blue-500 text-white text-xs font-medium rounded hover:bg-blue-600 transition-colors shadow-sm">
             <Share2 size={14} />
             分享
           </button>
           <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 border border-gray-300 ml-2">
              <User size={16} />
           </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative">
          <RichTextEditor 
            content={content} 
            onChange={setContent} 
            className="h-full"
          />
      </div>
    </div>
  );
};

export default App;
