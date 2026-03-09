
import React, { useState, useEffect } from 'react';
import { 
  Target, 
  Sliders, 
  Info, 
  Save, 
  Plus, 
  Trash2, 
  Edit2, 
  Clock, 
  Layers, 
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { KnowledgeArea, ExamSet } from '../types';

const ExamConfig: React.FC = () => {
  const KAs = Object.values(KnowledgeArea);
  
  // State for Exam Sets
  const [examSets, setExamSets] = useState<ExamSet[]>([]);
  const [selectedSet, setSelectedSet] = useState<ExamSet | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  // Load from localStorage
  useEffect(() => {
    const savedSets = localStorage.getItem('itba_exam_sets');
    if (savedSets) {
      setExamSets(JSON.parse(savedSets));
    } else {
      // Default set if none exists
      const defaultSet: ExamSet = {
        id: 'SET-1',
        name: 'Bộ đề chuẩn 1',
        description: 'Cấu trúc đề thi chuẩn theo BABOK v3',
        timeLimit: 180,
        totalQuestions: 150,
        status: 'active',
        createdAt: new Date().toISOString(),
        structure: KAs.reduce((acc, ka) => ({ ...acc, [ka]: 25 }), {})
      };
      setExamSets([defaultSet]);
      localStorage.setItem('itba_exam_sets', JSON.stringify([defaultSet]));
    }
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSaveSet = (updatedSet: ExamSet) => {
    const newSets = examSets.map(s => s.id === updatedSet.id ? updatedSet : s);
    setExamSets(newSets);
    localStorage.setItem('itba_exam_sets', JSON.stringify(newSets));
    showToast(`Đã lưu cấu hình cho ${updatedSet.name}`);
    setIsEditing(false);
    setSelectedSet(updatedSet);
  };

  const handleCreateSet = () => {
    const newId = `SET-${Date.now()}`;
    const newSet: ExamSet = {
      id: newId,
      name: `Bộ đề mới ${examSets.length + 1}`,
      description: 'Mô tả bộ đề thi mới...',
      timeLimit: 180,
      totalQuestions: 150,
      status: 'active',
      createdAt: new Date().toISOString(),
      structure: KAs.reduce((acc, ka) => ({ ...acc, [ka]: 25 }), {})
    };
    const nextSets = [...examSets, newSet];
    setExamSets(nextSets);
    localStorage.setItem('itba_exam_sets', JSON.stringify(nextSets));
    setSelectedSet(newSet);
    setIsEditing(true);
    showToast("Đã tạo bộ đề mới");
  };

  const handleDeleteSet = (id: string) => {
    if (examSets.length <= 1) {
      showToast("Phải có ít nhất một bộ đề thi", "error");
      return;
    }
    if (window.confirm("Bạn có chắc chắn muốn xóa bộ đề này?")) {
      const nextSets = examSets.filter(s => s.id !== id);
      setExamSets(nextSets);
      localStorage.setItem('itba_exam_sets', JSON.stringify(nextSets));
      setSelectedSet(null);
      showToast("Đã xóa bộ đề");
    }
  };

  // Detail View Component
  const ExamSetDetail = ({ set }: { set: ExamSet }) => {
    const [localSet, setLocalSet] = useState<ExamSet>(set);
    
    const totalQuestions = (Object.values(localSet.structure) as number[]).reduce((a: number, b: number) => a + b, 0);
    const totalQ = totalQuestions > 0 ? totalQuestions : 1;
    const avgSecondsPerQuestion = ((localSet.timeLimit || 0) * 60) / totalQ;

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => { setSelectedSet(null); setIsEditing(false); }}
            className="flex items-center text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft size={18} className="mr-2" /> Quay lại danh sách
          </button>
          <div className="flex space-x-3">
            <button 
              onClick={() => handleDeleteSet(set.id)}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
            >
              <Trash2 size={20} />
            </button>
            <button 
              onClick={() => handleSaveSet({ ...localSet, totalQuestions })}
              className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100 font-bold text-sm transition-all active:scale-95"
            >
              <Save size={18} className="mr-2" /> Lưu cấu hình
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Basic Info */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Thông tin cơ bản</h4>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Tên bộ đề</label>
                  <input 
                    type="text" 
                    value={localSet.name}
                    onChange={e => setLocalSet({ ...localSet, name: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Thời gian (phút)</label>
                  <div className="relative">
                    <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="number" 
                      value={localSet.timeLimit}
                      onChange={e => setLocalSet({ ...localSet, timeLimit: parseInt(e.target.value) || 0 })}
                      className="w-full p-3 pl-10 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Mô tả</label>
                  <textarea 
                    value={localSet.description}
                    onChange={e => setLocalSet({ ...localSet, description: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 h-24 resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="bg-blue-600 p-6 rounded-3xl shadow-xl shadow-blue-100 text-white">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Target size={20} />
                </div>
                <h4 className="font-bold">Tóm tắt đề thi</h4>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-blue-100 text-sm">Tổng số câu:</span>
                  <span className="text-2xl font-black">{totalQuestions}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-100 text-sm">Thời gian:</span>
                  <span className="text-lg font-bold">{localSet.timeLimit} phút</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-100 text-sm">Trung bình:</span>
                  <span className="text-sm font-bold">{avgSecondsPerQuestion.toFixed(1)} giây/câu</span>
                </div>
              </div>
            </div>
          </div>

          {/* Blueprint */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 text-purple-600 rounded-xl">
                    <Layers size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Cấu trúc đề thi (Blueprint)</h3>
                    <p className="text-xs text-slate-500">Phân bổ số lượng câu hỏi theo mảng kiến thức</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {KAs.map((ka) => (
                  <div key={ka} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white hover:shadow-md transition-all">
                    <div className="flex-1">
                      <span className="text-sm font-bold text-slate-700 block">{ka}</span>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                        <div 
                          className="bg-blue-500 h-full transition-all duration-500" 
                          style={{ width: `${((localSet.structure[ka] || 0) / totalQ) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 ml-6">
                      <input 
                        type="number" 
                        value={localSet.structure[ka]}
                        onChange={e => {
                          const val = parseInt(e.target.value) || 0;
                          setLocalSet({
                            ...localSet,
                            structure: { ...localSet.structure, [ka]: val }
                          });
                        }}
                        className="w-20 p-2 bg-white border border-slate-200 rounded-xl text-right text-sm font-black text-blue-600 outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                      <span className="text-[10px] font-bold text-slate-400 uppercase">câu</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      {/* Notification Toast */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[200] flex items-center p-4 rounded-xl shadow-2xl border animate-in slide-in-from-right duration-300 ${
          notification.type === 'success' ? 'bg-white border-emerald-100 text-emerald-800' : 'bg-white border-red-100 text-red-800'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={18} className="mr-2 text-emerald-500" /> : <AlertCircle size={18} className="mr-2 text-red-500" />}
          <span className="text-sm font-bold">{notification.message}</span>
        </div>
      )}

      {selectedSet ? (
        <ExamSetDetail set={selectedSet} />
      ) : (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-800">Cấu hình Đề thi</h2>
              <p className="text-sm text-slate-500 font-medium">Quản lý các bộ đề thi Full Mock và cấu trúc câu hỏi</p>
            </div>
            <button 
              onClick={handleCreateSet}
              className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all active:scale-95"
            >
              <Plus size={18} className="mr-2" /> Tạo bộ đề mới
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {examSets.map((set) => (
              <div 
                key={set.id}
                onClick={() => setSelectedSet(set)}
                className="group bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all cursor-pointer relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight size={24} className="text-blue-600" />
                </div>
                
                <div className="flex items-center space-x-4 mb-6">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-inner group-hover:scale-110 transition-transform">
                    <Target size={24} />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-800 leading-none">{set.name}</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{set.id}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 font-medium mb-6 line-clamp-2 h-8">
                  {set.description}
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Thời gian</p>
                    <p className="text-sm font-black text-slate-700">{set.timeLimit}m</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Số câu hỏi</p>
                    <p className="text-sm font-black text-slate-700">{set.totalQuestions} câu</p>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Cập nhật: {new Date(set.createdAt).toLocaleDateString()}</span>
                  <div className="flex items-center text-blue-600 text-xs font-bold">
                    Cấu hình <Edit2 size={12} className="ml-1" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Global AI Config (Moved to bottom of list view) */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm mt-12">
            <div className="flex items-center space-x-4 mb-8">
              <div className="p-3 bg-purple-100 text-purple-600 rounded-2xl">
                <Sliders size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800">Logic Adaptive Learning (AI)</h3>
                <p className="text-sm text-slate-500 font-medium">Cấu hình thuật toán đề xuất lộ trình học tập thông minh</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Ngưỡng yếu (Weakness Threshold)</label>
                  <span className="text-sm font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">60%</span>
                </div>
                <input type="range" className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600" min="0" max="100" defaultValue="60" />
                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                  <span>Dễ</span>
                  <span>Trung bình</span>
                  <span>Khó</span>
                </div>
              </div>
              
              <div className="flex items-center p-6 bg-slate-50 rounded-3xl border border-slate-100 group hover:border-blue-200 transition-all">
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-slate-800">Tự động điều chỉnh độ khó</h4>
                  <p className="text-xs text-slate-500 mt-1">AI sẽ tự động tăng/giảm độ khó dựa trên lịch sử làm bài</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamConfig;
