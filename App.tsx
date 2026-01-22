
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Settings, 
  Copy, 
  Check, 
  Search, 
  Trash2, 
  Edit2, 
  X, 
  ArrowLeft,
  LayoutGrid,
  FileText,
  ChevronRight
} from 'lucide-react';
import { Category, Prompt, ViewMode } from './types';

// Initial data for first-time users
const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: '全能助手' },
  { id: '2', name: '编程开发' },
  { id: '3', name: '文案写作' },
];

const DEFAULT_PROMPTS: Prompt[] = [
  { id: 'p1', categoryId: '1', title: '智能翻译官', content: '你是一位精通多国语言的翻译官，请将以下文本翻译成自然流畅的中文：', createdAt: Date.now() },
  { id: 'p2', categoryId: '2', title: '代码重构建议', content: '请作为一名资深工程师，审阅以下代码并给出性能优化和可读性改进的建议：', createdAt: Date.now() },
];

const App: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode | 'detail'>('viewer');
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);

  // Modal states
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);

  // Persistence
  useEffect(() => {
    const savedCats = localStorage.getItem('pv_categories');
    const savedPrompts = localStorage.getItem('pv_prompts');
    
    if (savedCats) setCategories(JSON.parse(savedCats));
    else setCategories(DEFAULT_CATEGORIES);

    if (savedPrompts) setPrompts(JSON.parse(savedPrompts));
    else setPrompts(DEFAULT_PROMPTS);
  }, []);

  useEffect(() => {
    if (categories.length > 0) localStorage.setItem('pv_categories', JSON.stringify(categories));
    if (prompts.length > 0) localStorage.setItem('pv_prompts', JSON.stringify(prompts));
  }, [categories, prompts]);

  // Derived state
  const filteredPrompts = useMemo(() => {
    return prompts.filter(p => {
      const matchesCategory = activeCategoryId === 'all' || p.categoryId === activeCategoryId;
      const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.content.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    }).sort((a, b) => b.createdAt - a.createdAt);
  }, [prompts, activeCategoryId, searchQuery]);

  // Actions: Categories
  const saveCategory = (name: string) => {
    if (editingCategory) {
      setCategories(categories.map(c => c.id === editingCategory.id ? { ...c, name } : c));
    } else {
      const newCat: Category = { id: Date.now().toString(), name };
      setCategories([...categories, newCat]);
    }
    setEditingCategory(null);
    setIsCategoryModalOpen(false);
  };

  const deleteCategory = (id: string) => {
    if (window.confirm('确定要删除这个分类吗？该分类下的提示词将保留但归类为未定义。')) {
      setCategories(categories.filter(c => c.id !== id));
      if (activeCategoryId === id) setActiveCategoryId('all');
    }
  };

  // Actions: Prompts
  const savePrompt = (data: Omit<Prompt, 'id' | 'createdAt'>) => {
    if (editingPrompt) {
      const updated = prompts.map(p => p.id === editingPrompt.id ? { ...p, ...data } : p);
      setPrompts(updated);
      if (selectedPrompt?.id === editingPrompt.id) {
        setSelectedPrompt({ ...selectedPrompt, ...data });
      }
    } else {
      const newPrompt: Prompt = { id: Date.now().toString(), ...data, createdAt: Date.now() };
      setPrompts([...prompts, newPrompt]);
    }
    setEditingPrompt(null);
    setIsPromptModalOpen(false);
  };

  const deletePrompt = (id: string) => {
    if (window.confirm('确定删除该提示词？')) {
      setPrompts(prompts.filter(p => p.id !== id));
      if (selectedPrompt?.id === id) {
        setViewMode('viewer');
        setSelectedPrompt(null);
      }
    }
  };

  const copyToClipboard = (prompt: Prompt) => {
    navigator.clipboard.writeText(prompt.content);
    setCopiedId(prompt.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handlePromptClick = (prompt: Prompt) => {
    setSelectedPrompt(prompt);
    setViewMode('detail');
  };

  return (
    <div className="min-h-screen pb-24 flex flex-col max-w-md mx-auto bg-white shadow-xl relative overflow-x-hidden">
      {/* Detail View Overlay */}
      {viewMode === 'detail' && selectedPrompt && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col animate-in slide-in-from-right duration-300">
          <header className="px-4 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
            <button 
              onClick={() => setViewMode('viewer')}
              className="p-2 -ml-2 text-slate-500 bg-slate-100 rounded-full active:scale-90 transition-transform"
            >
              <ArrowLeft size={20} />
            </button>
            <h2 className="text-lg font-bold text-slate-800">提示词详情</h2>
            <div className="w-9" /> {/* Spacer */}
          </header>
          
          <main className="flex-1 p-6 space-y-6 overflow-y-auto">
            <div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-500 bg-indigo-50 px-2.5 py-1 rounded-full mb-3 inline-block">
                {categories.find(c => c.id === selectedPrompt.categoryId)?.name || '未分类'}
              </span>
              <h1 className="text-2xl font-bold text-slate-900 leading-tight">
                {selectedPrompt.title}
              </h1>
            </div>

            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 relative group">
              <div className="absolute top-4 right-4 opacity-30 group-hover:opacity-100 transition-opacity">
                <FileText size={20} className="text-slate-400" />
              </div>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap break-words text-base">
                {selectedPrompt.content}
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button 
                onClick={() => {
                  setEditingPrompt(selectedPrompt);
                  setIsPromptModalOpen(true);
                }}
                className="flex-1 py-4 flex items-center justify-center gap-2 font-bold text-slate-600 bg-slate-100 rounded-2xl active:scale-95 transition-all"
              >
                <Edit2 size={18} /> 编辑
              </button>
              <button 
                onClick={() => copyToClipboard(selectedPrompt)}
                className={`flex-[2] py-4 flex items-center justify-center gap-2 font-bold text-white rounded-2xl shadow-lg transition-all active:scale-95 ${copiedId === selectedPrompt.id ? 'bg-emerald-500 shadow-emerald-100' : 'bg-indigo-600 shadow-indigo-100'}`}
              >
                {copiedId === selectedPrompt.id ? (
                  <><Check size={20} /> 已成功复制</>
                ) : (
                  <><Copy size={20} /> 复制全部内容</>
                )}
              </button>
            </div>
          </main>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            PromptVault
          </h1>
          <button 
            onClick={() => setViewMode(viewMode === 'viewer' ? 'admin' : 'viewer')}
            className={`p-2 rounded-full transition-all ${viewMode === 'admin' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}
          >
            {viewMode === 'admin' ? <ArrowLeft size={20} /> : <Settings size={20} />}
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
          <input 
            type="text"
            placeholder="搜索提示词..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
          />
        </div>

        {/* Category Scroll */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-3 mt-2">
          <button 
            onClick={() => setActiveCategoryId('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${activeCategoryId === 'all' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-slate-100 text-slate-500 active:scale-95'}`}
          >
            全部
          </button>
          {categories.map(cat => (
            <button 
              key={cat.id}
              onClick={() => setActiveCategoryId(cat.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${activeCategoryId === cat.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-slate-100 text-slate-500 active:scale-95'}`}
            >
              {cat.name}
            </button>
          ))}
          {viewMode === 'admin' && (
            <button 
              onClick={() => setIsCategoryModalOpen(true)}
              className="px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center gap-1 active:scale-95"
            >
              <Plus size={14} /> 分类
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
        {viewMode === 'viewer' ? (
          <>
            {filteredPrompts.length === 0 ? (
              <div className="py-20 text-center space-y-2">
                <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search size={32} className="text-slate-300" />
                </div>
                <p className="text-slate-500 font-medium">没找到相关的提示词</p>
                <p className="text-slate-400 text-sm px-10">尝试切换分类或搜索其他关键词</p>
              </div>
            ) : (
              filteredPrompts.map(prompt => (
                <div 
                  key={prompt.id}
                  onClick={() => handlePromptClick(prompt)}
                  className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm active:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer relative group overflow-hidden"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-slate-800 line-clamp-1 flex-1 pr-2">{prompt.title}</h3>
                    <ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-400 transition-colors mt-1" />
                  </div>
                  <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">
                    {prompt.content}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-400 bg-indigo-50 px-2 py-0.5 rounded">
                      {categories.find(c => c.id === prompt.categoryId)?.name || '未分类'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </>
        ) : (
          /* Admin View */
          <div className="space-y-6">
            <section>
              <div className="flex items-center justify-between mb-3 px-1">
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <LayoutGrid size={14} /> 分类管理
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {categories.map(cat => (
                  <div key={cat.id} className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col justify-between group">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-medium text-slate-700 text-sm">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setEditingCategory(cat); setIsCategoryModalOpen(true); }} className="p-1.5 text-slate-400 hover:text-indigo-600"><Edit2 size={14} /></button>
                      <button onClick={() => deleteCategory(cat.id)} className="p-1.5 text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-center justify-between mb-3 px-1">
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <FileText size={14} /> 提示词管理
                </h2>
                <button 
                  onClick={() => { setEditingPrompt(null); setIsPromptModalOpen(true); }}
                  className="text-xs font-bold text-indigo-600 flex items-center gap-1 bg-indigo-50 px-3 py-1.5 rounded-lg active:scale-95"
                >
                  <Plus size={14} /> 新增
                </button>
              </div>
              <div className="space-y-3">
                {filteredPrompts.map(prompt => (
                  <div key={prompt.id} className="flex items-center justify-between bg-white border border-slate-100 p-3 rounded-xl shadow-sm">
                    <div className="flex-1 min-w-0 pr-4">
                      <h4 className="text-sm font-semibold text-slate-800 truncate">{prompt.title}</h4>
                      <p className="text-xs text-slate-400 truncate mt-1">{prompt.content}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => { setEditingPrompt(prompt); setIsPromptModalOpen(true); }}
                        className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => deletePrompt(prompt.id)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Floating Action Button for Viewers */}
      {viewMode === 'viewer' && (
        <button 
          onClick={() => {
            setEditingPrompt(null);
            setIsPromptModalOpen(true);
          }}
          className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-2xl shadow-indigo-300 flex items-center justify-center active:scale-90 transition-transform z-40"
        >
          <Plus size={28} />
        </button>
      )}

      {/* Modals */}
      {isCategoryModalOpen && (
        <Modal 
          title={editingCategory ? "编辑分类" : "新增分类"} 
          onClose={() => { setIsCategoryModalOpen(false); setEditingCategory(null); }}
        >
          <CategoryForm 
            initialValue={editingCategory?.name || ''} 
            onSubmit={saveCategory} 
            onCancel={() => { setIsCategoryModalOpen(false); setEditingCategory(null); }}
          />
        </Modal>
      )}

      {isPromptModalOpen && (
        <Modal 
          title={editingPrompt ? "编辑提示词" : "新增提示词"} 
          onClose={() => { setIsPromptModalOpen(false); setEditingPrompt(null); }}
        >
          <PromptForm 
            categories={categories}
            initialData={editingPrompt || { title: '', content: '', categoryId: activeCategoryId === 'all' ? (categories[0]?.id || '') : activeCategoryId }} 
            onSubmit={savePrompt}
            onCancel={() => { setIsPromptModalOpen(false); setEditingPrompt(null); }}
          />
        </Modal>
      )}
    </div>
  );
};

// Helper Components
const Modal: React.FC<{ title: string, onClose: () => void, children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center bg-slate-900/40 backdrop-blur-[2px]">
    <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-slate-800">{title}</h3>
        <button onClick={onClose} className="p-2 bg-slate-100 rounded-full text-slate-400"><X size={18} /></button>
      </div>
      {children}
    </div>
  </div>
);

const CategoryForm: React.FC<{ initialValue: string, onSubmit: (val: string) => void, onCancel: () => void }> = ({ initialValue, onSubmit, onCancel }) => {
  const [val, setVal] = useState(initialValue);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if(val.trim()) onSubmit(val); }} className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">分类名称</label>
        <input 
          autoFocus
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="例如：编程助手"
        />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 py-3 font-semibold text-slate-500 bg-slate-100 rounded-xl active:scale-95 transition-all">取消</button>
        <button type="submit" className="flex-1 py-3 font-semibold text-white bg-indigo-600 rounded-xl shadow-lg shadow-indigo-100 active:scale-95 transition-all">确认</button>
      </div>
    </form>
  );
};

const PromptForm: React.FC<{ 
  categories: Category[], 
  initialData: Partial<Prompt>, 
  onSubmit: (data: Omit<Prompt, 'id' | 'createdAt'>) => void,
  onCancel: () => void 
}> = ({ categories, initialData, onSubmit, onCancel }) => {
  const [title, setTitle] = useState(initialData.title || '');
  const [content, setContent] = useState(initialData.content || '');
  const [categoryId, setCategoryId] = useState(initialData.categoryId || (categories[0]?.id || ''));

  return (
    <form onSubmit={(e) => { e.preventDefault(); if(title && content && categoryId) onSubmit({ title, content, categoryId }); }} className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">所属分类</label>
        <select 
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">标题</label>
        <input 
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例如：写作大师"
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">内容</label>
        <textarea 
          rows={5}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="输入您的 AI 提示词内容..."
        />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 py-3 font-semibold text-slate-500 bg-slate-100 rounded-xl active:scale-95 transition-all">取消</button>
        <button type="submit" className="flex-1 py-3 font-semibold text-white bg-indigo-600 rounded-xl shadow-lg shadow-indigo-100 active:scale-95 transition-all">保存</button>
      </div>
    </form>
  );
};

export default App;
