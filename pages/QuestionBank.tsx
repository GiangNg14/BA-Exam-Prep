
import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Plus, 
  Sparkles, 
  Edit2, 
  Trash2, 
  X, 
  CheckCircle2, 
  Clock, 
  Archive,
  Save,
  AlertCircle,
  AlertTriangle,
  FileUp,
  FileDown,
  Download,
  Tag as TagIcon,
  FolderTree,
  Settings2
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Question, KnowledgeArea, Topic, Tag } from '../types';
import { generateQuestion } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';

const QuestionBank: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'questions' | 'taxonomy'>('questions');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Taxonomy Modals
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [isTagModalOpen, setIsTagModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);

  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteTopicId, setConfirmDeleteTopicId] = useState<string | null>(null);
  const [confirmDeleteTagId, setConfirmDeleteTagId] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const [formData, setFormData] = useState<Partial<Question>>({
    content: '',
    knowledgeArea: KnowledgeArea.STRATEGY_ANALYSIS,
    options: ['', '', '', ''],
    correctAnswer: 0,
    explanation: '',
    status: 'draft',
    topicId: '',
    tags: []
  });

  const isSuperAdmin = user?.role === 'Super Admin';

  useEffect(() => {
    const savedQ = localStorage.getItem('itba_questions');
    const savedT = localStorage.getItem('itba_topics');
    const savedTags = localStorage.getItem('itba_tags');

    if (savedQ) setQuestions(JSON.parse(savedQ));
    else {
      const defaultQ: Question = {
        id: 'Q-001',
        content: 'Một chuyên viên phân tích nghiệp vụ (BA) đang xác định phạm vi của một sáng kiến mới. Tài liệu nào là nguồn tham khảo chính theo BABOK v3?',
        knowledgeArea: KnowledgeArea.PLANNING_MONITORING,
        options: ['Business Case', 'Project Charter', 'Stakeholder Matrix', 'Solution Scope'],
        correctAnswer: 0,
        explanation: 'Business Case cung cấp bối cảnh và lý do kinh doanh cho sáng kiến, giúp BA xác định phạm vi ban đầu.',
        status: 'published'
      };
      setQuestions([defaultQ]);
    }

    if (savedT) setTopics(JSON.parse(savedT));
    else {
      setTopics([
        { id: 'T-001', name: 'BABOK Fundamentals', description: 'Basic concepts of BABOK v3' },
        { id: 'T-002', name: 'Strategy Analysis', description: 'Techniques for strategy analysis' }
      ]);
    }

    if (savedTags) setTags(JSON.parse(savedTags));
    else {
      setTags([
        { id: 'TAG-001', name: 'Hard', color: '#ef4444' },
        { id: 'TAG-002', name: 'Medium', color: '#f59e0b' },
        { id: 'TAG-003', name: 'Easy', color: '#10b981' }
      ]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('itba_questions', JSON.stringify(questions));
  }, [questions]);

  useEffect(() => {
    localStorage.setItem('itba_topics', JSON.stringify(topics));
  }, [topics]);

  useEffect(() => {
    localStorage.setItem('itba_tags', JSON.stringify(tags));
  }, [tags]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // --- Excel Import/Export Logic ---

  const handleExportExcel = () => {
    if (!isSuperAdmin) {
      showToast("Bạn không có quyền xuất dữ liệu", "error");
      return;
    }
    
    if (questions.length === 0) {
      showToast("Không có dữ liệu để xuất", "error");
      return;
    }

    const exportData = questions.map(q => ({
      'Mã ID': q.id,
      'Nội dung câu hỏi': q.content,
      'Mảng kiến thức': q.knowledgeArea,
      'Lựa chọn A': q.options[0],
      'Lựa chọn B': q.options[1],
      'Lựa chọn C': q.options[2],
      'Lựa chọn D': q.options[3],
      'Đáp án đúng (0-3)': q.correctAnswer,
      'Giải thích': q.explanation,
      'Trạng thái': q.status
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Ngân hàng câu hỏi");
    
    // Tải file
    XLSX.writeFile(workbook, `ngan-hang-cau-hoi-itba-${new Date().toISOString().split('T')[0]}.xlsx`);
    showToast("Đã xuất file Excel thành công!");
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        const importedQuestions: Question[] = data.map((item, index) => ({
          id: item['Mã ID'] || `IMP-${Math.floor(Math.random() * 10000)}`,
          content: item['Nội dung câu hỏi'] || '',
          knowledgeArea: (item['Mảng kiến thức'] as KnowledgeArea) || KnowledgeArea.STRATEGY_ANALYSIS,
          options: [
            item['Lựa chọn A'] || '',
            item['Lựa chọn B'] || '',
            item['Lựa chọn C'] || '',
            item['Lựa chọn D'] || ''
          ],
          correctAnswer: parseInt(item['Đáp án đúng (0-3)']) || 0,
          explanation: item['Giải thích'] || '',
          status: (item['Trạng thái'] as any) || 'draft'
        }));

        setQuestions(prev => [...importedQuestions, ...prev]);
        showToast(`Đã nhập thành công ${importedQuestions.length} câu hỏi!`);
      } catch (error) {
        showToast("Lỗi khi đọc file Excel. Vui lòng kiểm tra lại định dạng.", "error");
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsBinaryString(file);
  };

  // --- UI Handlers ---

  const handleAiGenerate = async () => {
    setIsGenerating(true);
    try {
      const newQ = await generateQuestion(KnowledgeArea.STRATEGY_ANALYSIS);
      const formatted: Question = {
        id: `AI-${Math.floor(Math.random() * 1000)}`,
        ...newQ,
        knowledgeArea: KnowledgeArea.STRATEGY_ANALYSIS,
        status: 'draft'
      };
      setQuestions(prev => [formatted, ...prev]);
      showToast("Đã tạo câu hỏi AI thành công!");
    } catch (error) {
      showToast("Lỗi khi tạo câu hỏi AI", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenCreateModal = () => {
    setIsEditMode(false);
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (q: Question) => {
    setIsEditMode(true);
    setFormData({ ...q });
    setIsModalOpen(true);
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditMode && formData.id) {
      setQuestions(prev => prev.map(q => q.id === formData.id ? (formData as Question) : q));
      showToast("Đã cập nhật câu hỏi!");
    } else {
      const newQuestion: Question = {
        id: `Q-${Math.floor(Math.random() * 10000)}`,
        content: formData.content || '',
        knowledgeArea: formData.knowledgeArea as KnowledgeArea,
        options: formData.options as string[],
        correctAnswer: formData.correctAnswer || 0,
        explanation: formData.explanation || '',
        status: formData.status as any || 'draft',
        topicId: formData.topicId,
        tags: formData.tags
      };
      setQuestions(prev => [newQuestion, ...prev]);
      showToast("Đã thêm câu hỏi mới!");
    }
    setIsModalOpen(false);
  };

  const resetForm = () => {
    setFormData({
      content: '',
      knowledgeArea: KnowledgeArea.STRATEGY_ANALYSIS,
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: '',
      status: 'draft',
      topicId: '',
      tags: []
    });
  };

  // --- Topic & Tag Handlers ---

  const handleSaveTopic = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const name = (form.elements.namedItem('topic-name') as HTMLInputElement).value;
    const desc = (form.elements.namedItem('topic-desc') as HTMLTextAreaElement).value;

    if (editingTopic) {
      setTopics(prev => prev.map(t => t.id === editingTopic.id ? { ...t, name, description: desc } : t));
      showToast("Đã cập nhật chủ đề!");
    } else {
      const newTopic: Topic = {
        id: `T-${Math.floor(Math.random() * 1000)}`,
        name,
        description: desc
      };
      setTopics(prev => [...prev, newTopic]);
      showToast("Đã thêm chủ đề mới!");
    }
    setIsTopicModalOpen(false);
    setEditingTopic(null);
  };

  const handleSaveTag = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const name = (form.elements.namedItem('tag-name') as HTMLInputElement).value;
    const color = (form.elements.namedItem('tag-color') as HTMLInputElement).value;

    if (editingTag) {
      setTags(prev => prev.map(t => t.id === editingTag.id ? { ...t, name, color } : t));
      showToast("Đã cập nhật tag!");
    } else {
      const newTag: Tag = {
        id: `TAG-${Math.floor(Math.random() * 1000)}`,
        name,
        color
      };
      setTags(prev => [...prev, newTag]);
      showToast("Đã thêm tag mới!");
    }
    setIsTagModalOpen(false);
    setEditingTag(null);
  };

  const handleDeleteTopic = (id: string) => {
    setTopics(prev => prev.filter(t => t.id !== id));
    setConfirmDeleteTopicId(null);
    showToast("Đã xóa chủ đề");
  };

  const handleDeleteTag = (id: string) => {
    setTags(prev => prev.filter(t => t.id !== id));
    setConfirmDeleteTagId(null);
    showToast("Đã xóa tag");
  };

  const updateStatus = (id: string, newStatus: Question['status']) => {
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, status: newStatus } : q));
    setActiveDropdown(null);
    showToast(`Đã chuyển trạng thái bài viết.`);
  };

  const handleDelete = (id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
    setConfirmDeleteId(null);
    showToast("Đã xóa câu hỏi vĩnh viễn", "success");
  };

  const getStatusBadge = (status: Question['status']) => {
    switch (status) {
      case 'published':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-sm"><CheckCircle2 size={10} className="mr-1" /> Đã duyệt</span>;
      case 'draft':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-700 border border-amber-200 shadow-sm"><Clock size={10} className="mr-1" /> Bản nháp</span>;
      case 'archived':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200 shadow-sm"><Archive size={10} className="mr-1" /> Lưu trữ</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleImportExcel} 
        accept=".xlsx, .xls, .csv" 
        className="hidden" 
      />

      {/* Toast Notifications */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[100] flex items-center p-4 rounded-xl shadow-2xl border animate-in slide-in-from-right duration-300 ${
          notification.type === 'success' ? 'bg-white border-emerald-100 text-emerald-800' : 'bg-white border-red-100 text-red-800'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={18} className="mr-2 text-emerald-500" /> : <AlertCircle size={18} className="mr-2 text-red-500" />}
          <span className="text-sm font-bold">{notification.message}</span>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex space-x-1 bg-slate-100 p-1 rounded-2xl w-fit border border-slate-200">
        <button
          onClick={() => setActiveTab('questions')}
          className={`flex items-center px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'questions' 
            ? 'bg-white text-blue-600 shadow-sm border border-slate-200' 
            : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Settings2 size={16} className="mr-2" /> Quản lý Câu hỏi
        </button>
        <button
          onClick={() => setActiveTab('taxonomy')}
          className={`flex items-center px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'taxonomy' 
            ? 'bg-white text-blue-600 shadow-sm border border-slate-200' 
            : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <FolderTree size={16} className="mr-2" /> Chủ đề & Tag
        </button>
      </div>

      {activeTab === 'questions' ? (
        <>
          {/* Header Controls */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex items-center bg-white border border-slate-200 shadow-sm rounded-xl px-4 py-2.5 w-full max-w-md focus-within:ring-2 ring-blue-500/10 transition-all">
              <Search size={18} className="text-slate-400 mr-2" />
              <input type="text" placeholder="Tìm câu hỏi theo nội dung hoặc ID..." className="outline-none flex-1 text-sm bg-transparent" />
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              {/* Excel Controls */}
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 mr-2">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center px-4 py-2 bg-white text-slate-700 rounded-lg font-bold text-xs hover:bg-blue-50 hover:text-blue-600 transition-all shadow-sm border border-slate-200"
                  title="Nhập dữ liệu từ Excel"
                >
                  <FileUp size={14} className="mr-2" /> Nhập Excel
                </button>
                {isSuperAdmin && (
                  <button 
                    onClick={handleExportExcel}
                    className="flex items-center px-4 py-2 bg-white text-slate-700 rounded-lg font-bold text-xs hover:bg-emerald-50 hover:text-emerald-600 transition-all shadow-sm border border-slate-200 ml-1"
                    title="Xuất dữ liệu ra Excel"
                  >
                    <FileDown size={14} className="mr-2" /> Xuất Excel
                  </button>
                )}
              </div>

              <button 
                onClick={handleAiGenerate}
                disabled={isGenerating}
                className="flex items-center px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-xl font-bold text-sm hover:shadow-lg transition-all disabled:opacity-50"
              >
                <Sparkles size={16} className={`mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
                {isGenerating ? 'AI đang tạo...' : 'AI Generate'}
              </button>
              
              <button 
                onClick={handleOpenCreateModal}
                className="flex items-center px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
              >
                <Plus size={16} className="mr-2" /> Thêm mới
              </button>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-visible shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">ID</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Câu hỏi</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-center">Trạng thái</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {questions.map((q) => (
                    <tr key={q.id} className="hover:bg-blue-50/20 transition-colors group">
                      <td className="px-6 py-4 text-[10px] font-bold text-blue-600 font-mono">{q.id}</td>
                      <td className="px-6 py-4">
                        <div className="max-w-2xl">
                          <p className="text-sm text-slate-800 font-medium mb-1.5 line-clamp-1">{q.content}</p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-100 px-2 py-0.5 rounded tracking-tighter border border-slate-200">
                              {q.knowledgeArea}
                            </span>
                            {q.topicId && (
                              <span className="text-[9px] font-bold text-indigo-500 uppercase bg-indigo-50 px-2 py-0.5 rounded tracking-tighter border border-indigo-100">
                                <FolderTree size={8} className="inline mr-1" />
                                {topics.find(t => t.id === q.topicId)?.name}
                              </span>
                            )}
                            {q.tags?.map(tagId => {
                              const tag = tags.find(t => t.id === tagId);
                              if (!tag) return null;
                              return (
                                <span 
                                  key={tagId}
                                  className="text-[9px] font-bold px-2 py-0.5 rounded tracking-tighter border"
                                  style={{ backgroundColor: `${tag.color}10`, color: tag.color, borderColor: `${tag.color}30` }}
                                >
                                  <TagIcon size={8} className="inline mr-1" />
                                  {tag.name}
                                </span>
                              );
                            })}
                            <span className="text-[9px] text-slate-400">Đáp án: {String.fromCharCode(65 + q.correctAnswer)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="relative inline-block">
                          <button 
                            onClick={() => setActiveDropdown(activeDropdown === q.id ? null : q.id)}
                            className="transition-all active:scale-95"
                          >
                            {getStatusBadge(q.status)}
                          </button>
                          
                          {activeDropdown === q.id && (
                            <>
                              <div className="fixed inset-0 z-[60]" onClick={() => setActiveDropdown(null)}></div>
                              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-[70] bg-white border border-slate-200 shadow-2xl rounded-2xl p-1.5 min-w-[160px] animate-in fade-in zoom-in-95 duration-200">
                                {(['draft', 'published', 'archived'] as const).map(status => (
                                  <button
                                    key={status}
                                    onClick={() => updateStatus(q.id, status)}
                                    className={`w-full text-left px-3 py-2.5 text-[11px] font-bold uppercase hover:bg-slate-50 rounded-xl transition-colors flex items-center mb-0.5 last:mb-0 ${q.status === status ? 'text-blue-600 bg-blue-50' : 'text-slate-600'}`}
                                  >
                                    <span className={`w-2.5 h-2.5 rounded-full mr-2.5 ${
                                      status === 'published' ? 'bg-emerald-500' : status === 'draft' ? 'bg-amber-500' : 'bg-slate-500'
                                    }`}></span>
                                    {status === 'published' ? 'Duyệt bài' : status === 'draft' ? 'Để nháp' : 'Lưu trữ'}
                                    {q.status === status && <CheckCircle2 size={12} className="ml-auto" />}
                                  </button>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          <button 
                            onClick={() => handleOpenEditModal(q)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                            title="Sửa nội dung"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => setConfirmDeleteId(q.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Xóa vĩnh viễn"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {questions.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-24 text-center">
                        <div className="flex flex-col items-center max-w-xs mx-auto">
                          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                            <Download size={32} className="text-slate-200" />
                          </div>
                          <p className="text-slate-400 font-medium mb-1">Ngân hàng trống</p>
                          <p className="text-xs text-slate-300">Hãy thêm mới câu hỏi hoặc nhập từ file Excel mẫu.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-4 duration-500">
          {/* Topics Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800 flex items-center">
                <FolderTree size={20} className="mr-2 text-blue-600" /> Quản lý Chủ đề
              </h3>
              <button 
                onClick={() => { setEditingTopic(null); setIsTopicModalOpen(true); }}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-xs hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
              >
                <Plus size={14} className="mr-1.5" /> Tạo chủ đề
              </button>
            </div>
            
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tên chủ đề</th>
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topics.map(topic => (
                    <tr key={topic.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-700">{topic.name}</p>
                        <p className="text-[10px] text-slate-400 line-clamp-1">{topic.description || 'Không có mô tả'}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          <button 
                            onClick={() => { setEditingTopic(topic); setIsTopicModalOpen(true); }}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={() => setConfirmDeleteTopicId(topic.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {topics.length === 0 && (
                    <tr>
                      <td colSpan={2} className="px-6 py-12 text-center text-slate-400 text-xs">Chưa có chủ đề nào</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tags Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800 flex items-center">
                <TagIcon size={20} className="mr-2 text-emerald-600" /> Quản lý Tag
              </h3>
              <button 
                onClick={() => { setEditingTag(null); setIsTagModalOpen(true); }}
                className="flex items-center px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-xs hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
              >
                <Plus size={14} className="mr-1.5" /> Tạo tag
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tên Tag</th>
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tags.map(tag => (
                    <tr key={tag.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <span 
                            className="w-3 h-3 rounded-full mr-3 shadow-sm" 
                            style={{ backgroundColor: tag.color }}
                          ></span>
                          <span 
                            className="text-xs font-bold px-2 py-1 rounded border"
                            style={{ backgroundColor: `${tag.color}10`, color: tag.color, borderColor: `${tag.color}30` }}
                          >
                            {tag.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          <button 
                            onClick={() => { setEditingTag(tag); setIsTagModalOpen(true); }}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={() => setConfirmDeleteTagId(tag.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {tags.length === 0 && (
                    <tr>
                      <td colSpan={2} className="px-6 py-12 text-center text-slate-400 text-xs">Chưa có tag nào</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Thêm/Sửa câu hỏi */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800 flex items-center">
                {isEditMode ? <Edit2 size={20} className="mr-2 text-blue-600" /> : <Plus size={20} className="mr-2 text-blue-600" />}
                {isEditMode ? `Chỉnh sửa: ${formData.id}` : 'Tạo câu hỏi mới'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-white rounded-xl transition-all">
                <X size={24} />
              </button>
            </div>
            
            <form id="question-form" onSubmit={handleSaveQuestion} className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nội dung câu hỏi</label>
                <textarea 
                  required
                  value={formData.content}
                  onChange={e => setFormData({...formData, content: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all min-h-[140px] resize-none"
                  placeholder="Nhập nội dung chi tiết của câu hỏi..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Mảng kiến thức</label>
                  <select 
                    value={formData.knowledgeArea}
                    onChange={e => setFormData({...formData, knowledgeArea: e.target.value as KnowledgeArea})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  >
                    {Object.values(KnowledgeArea).map(ka => (
                      <option key={ka} value={ka}>{ka}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Chủ đề (Topic)</label>
                  <select 
                    value={formData.topicId}
                    onChange={e => setFormData({...formData, topicId: e.target.value})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  >
                    <option value="">-- Chọn chủ đề --</option>
                    {topics.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Gán Tag</label>
                <div className="flex flex-wrap gap-2 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                  {tags.map(tag => (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => {
                        const currentTags = formData.tags || [];
                        if (currentTags.includes(tag.id)) {
                          setFormData({ ...formData, tags: currentTags.filter(id => id !== tag.id) });
                        } else {
                          setFormData({ ...formData, tags: [...currentTags, tag.id] });
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center ${
                        formData.tags?.includes(tag.id)
                        ? 'shadow-sm'
                        : 'opacity-50 grayscale hover:opacity-100 hover:grayscale-0'
                      }`}
                      style={{ 
                        backgroundColor: formData.tags?.includes(tag.id) ? `${tag.color}20` : 'transparent', 
                        color: tag.color, 
                        borderColor: formData.tags?.includes(tag.id) ? tag.color : '#e2e8f0' 
                      }}
                    >
                      <TagIcon size={12} className="mr-1.5" />
                      {tag.name}
                      {formData.tags?.includes(tag.id) && <CheckCircle2 size={12} className="ml-1.5" />}
                    </button>
                  ))}
                  {tags.length === 0 && <span className="text-xs text-slate-400 italic">Chưa có tag nào được tạo</span>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Trạng thái mặc định</label>
                  <select 
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value as any})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  >
                    <option value="draft">Bản nháp (Draft)</option>
                    <option value="published">Đã duyệt (Published)</option>
                    <option value="archived">Lưu trữ (Archived)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 block">Đáp án (Tích chọn đáp án chính xác)</label>
                {(formData.options || []).map((opt, idx) => (
                  <div key={idx} className="flex items-center space-x-3 group/opt">
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, correctAnswer: idx})}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer border-2 transition-all font-bold text-xs shrink-0 ${
                        formData.correctAnswer === idx 
                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg' 
                        : 'bg-white border-slate-200 text-slate-400 hover:border-blue-300'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </button>
                    <input 
                      required
                      type="text"
                      value={opt}
                      onChange={e => {
                        const newOpts = [...(formData.options || [])];
                        newOpts[idx] = e.target.value;
                        setFormData({...formData, options: newOpts});
                      }}
                      className={`flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 transition-all ${
                        formData.correctAnswer === idx ? 'border-blue-300 bg-blue-50/20' : ''
                      }`}
                      placeholder={`Lựa chọn ${String.fromCharCode(65 + idx)}`}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Giải thích chi tiết đáp án</label>
                <textarea 
                  required
                  value={formData.explanation}
                  onChange={e => setFormData({...formData, explanation: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all min-h-[120px] resize-none"
                  placeholder="Tại sao đáp án này lại đúng?..."
                />
              </div>
            </form>

            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end space-x-3">
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-3 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
              >
                Đóng
              </button>
              <button 
                form="question-form"
                type="submit"
                className="px-10 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all flex items-center active:scale-95"
              >
                <Save size={18} className="mr-2" /> {isEditMode ? 'Lưu cập nhật' : 'Thêm vào hệ thống'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Xác nhận xóa */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-8 text-center animate-in zoom-in-95 duration-200">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Xác nhận xóa?</h3>
            <p className="text-sm text-slate-500 mb-8 leading-relaxed">
              Bạn đang chuẩn bị xóa câu hỏi <span className="font-mono font-bold text-red-600">{confirmDeleteId}</span>. Dữ liệu này sẽ mất vĩnh viễn.
            </p>
            <div className="flex space-x-3">
              <button 
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-all border border-slate-100"
              >
                Hủy bỏ
              </button>
              <button 
                onClick={() => handleDelete(confirmDeleteId)}
                className="flex-1 py-3 bg-red-600 text-white text-sm font-bold rounded-2xl shadow-lg shadow-red-100 hover:bg-red-700 transition-all active:scale-95"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Thêm/Sửa Chủ đề */}
      {isTopicModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800">
                {editingTopic ? 'Chỉnh sửa chủ đề' : 'Tạo chủ đề mới'}
              </h3>
              <button onClick={() => setIsTopicModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSaveTopic} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Tên chủ đề</label>
                <input 
                  name="topic-name"
                  required
                  defaultValue={editingTopic?.name}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  placeholder="Ví dụ: BABOK Chapter 1"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Mô tả</label>
                <textarea 
                  name="topic-desc"
                  defaultValue={editingTopic?.description}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all min-h-[80px]"
                  placeholder="Mô tả ngắn gọn về chủ đề này..."
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setIsTopicModalOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-500">Hủy</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-100">Lưu lại</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Thêm/Sửa Tag */}
      {isTagModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800">
                {editingTag ? 'Chỉnh sửa Tag' : 'Tạo Tag mới'}
              </h3>
              <button onClick={() => setIsTagModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSaveTag} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Tên Tag</label>
                <input 
                  name="tag-name"
                  required
                  defaultValue={editingTag?.name}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  placeholder="Ví dụ: Khó, Quan trọng..."
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Màu sắc</label>
                <div className="flex items-center space-x-3">
                  <input 
                    type="color"
                    name="tag-color"
                    defaultValue={editingTag?.color || '#3b82f6'}
                    className="w-12 h-12 p-1 bg-white border border-slate-200 rounded-xl cursor-pointer"
                  />
                  <span className="text-xs text-slate-400 italic">Chọn màu đại diện cho tag này</span>
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setIsTagModalOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-500">Hủy</button>
                <button type="submit" className="px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-100">Lưu lại</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Xác nhận xóa Chủ đề */}
      {confirmDeleteTopicId && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-8 text-center animate-in zoom-in-95 duration-200">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Xóa chủ đề?</h3>
            <p className="text-sm text-slate-500 mb-8 leading-relaxed">
              Xóa chủ đề này sẽ gỡ bỏ liên kết của các câu hỏi thuộc chủ đề này. Bạn có chắc chắn?
            </p>
            <div className="flex space-x-3">
              <button onClick={() => setConfirmDeleteTopicId(null)} className="flex-1 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-all border border-slate-100">Hủy</button>
              <button onClick={() => handleDeleteTopic(confirmDeleteTopicId)} className="flex-1 py-3 bg-red-600 text-white text-sm font-bold rounded-2xl shadow-lg shadow-red-100 hover:bg-red-700 transition-all">Xóa</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Xác nhận xóa Tag */}
      {confirmDeleteTagId && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-8 text-center animate-in zoom-in-95 duration-200">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Xóa Tag?</h3>
            <p className="text-sm text-slate-500 mb-8 leading-relaxed">
              Tag này sẽ bị gỡ khỏi tất cả các câu hỏi đang sử dụng nó.
            </p>
            <div className="flex space-x-3">
              <button onClick={() => setConfirmDeleteTagId(null)} className="flex-1 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-all border border-slate-100">Hủy</button>
              <button onClick={() => handleDeleteTag(confirmDeleteTagId)} className="flex-1 py-3 bg-red-600 text-white text-sm font-bold rounded-2xl shadow-lg shadow-red-100 hover:bg-red-700 transition-all">Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionBank;
