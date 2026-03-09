
import React, { useState, useEffect } from 'react';
import { 
  Eye, 
  Search, 
  Sparkles, 
  UserPlus, 
  ShieldCheck, 
  ShieldAlert, 
  Trash2,
  Lock,
  Save,
  RotateCcw,
  Settings2,
  CheckCircle2,
  Terminal,
  Clock,
  Trash,
  X,
  Mail,
  User as UserIcon,
  Shield,
  AlertCircle
} from 'lucide-react';
import { analyzeSystemLogs } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';
import { UserRole, AuthUser, SystemModule, PermissionAction, AuditLog } from '../types';
import { RBAC_CONFIG } from '../constants/rbacConfig';

const SystemAdmin: React.FC = () => {
  const { user: currentUser, refreshPermissions } = useAuth();
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  
  // State quản lý RBAC
  const [editableRbac, setEditableRbac] = useState(RBAC_CONFIG);

  // State quản lý Admin Users
  const [adminUsers, setAdminUsers] = useState<AuthUser[]>([]);
  const [isAddAdminModalOpen, setIsAddAdminModalOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Support Staff' as UserRole
  });
  
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const createAuditLog = (action: string, details: string) => {
    const logs: AuditLog[] = JSON.parse(localStorage.getItem('itba_audit_logs') || '[]');
    const newLog: AuditLog = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString(),
      adminName: currentUser?.name || 'Hệ thống',
      action,
      details,
      type: 'info'
    };
    const updatedLogs = [newLog, ...logs].slice(0, 100);
    localStorage.setItem('itba_audit_logs', JSON.stringify(updatedLogs));
    setAuditLogs(updatedLogs);
  };

  useEffect(() => {
    // Load RBAC
    const savedRbac = localStorage.getItem('itba_rbac_config');
    if (savedRbac) {
      setEditableRbac(JSON.parse(savedRbac));
    }
    
    // Load Admin Accounts
    const savedAdmins = localStorage.getItem('itba_admin_accounts');
    if (savedAdmins) {
      setAdminUsers(JSON.parse(savedAdmins));
    } else {
      const defaultAdmins: AuthUser[] = [
        { id: 'adm-1', name: 'Nguyễn Văn Admin', email: 'super@itba.com', role: 'Super Admin', avatar: 'https://ui-avatars.com/api/?name=SA&background=0D8ABC&color=fff' },
        { id: 'adm-2', name: 'Lê Thị Editor', email: 'content@itba.com', role: 'Content Manager', avatar: 'https://ui-avatars.com/api/?name=CE&background=10B981&color=fff' },
        { id: 'adm-3', name: 'Trần Văn Support', email: 'support@itba.com', role: 'Support Staff', avatar: 'https://ui-avatars.com/api/?name=SS&background=6366F1&color=fff' },
      ];
      setAdminUsers(defaultAdmins);
      localStorage.setItem('itba_admin_accounts', JSON.stringify(defaultAdmins));
    }
    
    // Load Audit Logs
    const logs = JSON.parse(localStorage.getItem('itba_audit_logs') || '[]');
    setAuditLogs(logs);
  }, []);

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const adminAccount: AuthUser = {
      id: `adm-${Date.now()}`,
      name: newAdmin.name,
      email: newAdmin.email,
      role: newAdmin.role,
      avatar: `https://ui-avatars.com/api/?name=${newAdmin.name.replace(' ', '+')}&background=random&color=fff`
    };

    const updatedAdmins = [...adminUsers, adminAccount];
    setAdminUsers(updatedAdmins);
    localStorage.setItem('itba_admin_accounts', JSON.stringify(updatedAdmins));
    
    createAuditLog("Thêm tài khoản Admin", `Đã tạo tài khoản cho ${newAdmin.name} (${newAdmin.email}) với vai trò ${newAdmin.role}`);
    
    showToast("Đã thêm tài khoản Admin mới!");
    setIsAddAdminModalOpen(false);
    setNewAdmin({ name: '', email: '', password: '', role: 'Support Staff' });
  };

  const handleDeleteAdmin = (id: string, name: string) => {
    if (id === currentUser?.id) {
      showToast("Bạn không thể xóa chính mình!", "error");
      return;
    }
    if (confirm(`Bạn có chắc chắn muốn xóa tài khoản của ${name}?`)) {
      const updatedAdmins = adminUsers.filter(a => a.id !== id);
      setAdminUsers(updatedAdmins);
      localStorage.setItem('itba_admin_accounts', JSON.stringify(updatedAdmins));
      createAuditLog("Xóa tài khoản Admin", `Đã xóa tài khoản của ${name}`);
      showToast("Đã xóa tài khoản Admin.");
    }
  };

  const handleAnalyzeLogs = async () => {
    if (auditLogs.length === 0) {
      setAnalysis('Chưa có nhật ký hoạt động để phân tích.');
      return;
    }
    
    setLoading(true);
    try {
      const logsString = auditLogs.map(log => 
        `[${log.timestamp}] ${log.adminName}: ${log.action} - ${log.details}`
      ).join('\n');
      
      const res = await analyzeSystemLogs(logsString);
      setAnalysis(res);
    } catch (e) {
      setAnalysis('Phân tích thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const clearLogs = () => {
    if (confirm('Xóa sạch nhật ký hệ thống?')) {
      localStorage.setItem('itba_audit_logs', '[]');
      setAuditLogs([]);
      setAnalysis('');
    }
  };

  const handleTogglePermission = (role: UserRole, module: SystemModule, action: PermissionAction) => {
    setEditableRbac(prev => {
      const newRbac = { ...prev };
      const rolePerms = [...newRbac[role]];
      const moduleIdx = rolePerms.findIndex(p => p.module === module);

      if (moduleIdx > -1) {
        let newActions = [...rolePerms[moduleIdx].actions];
        if (newActions.includes(action)) {
          newActions = newActions.filter(a => a !== action);
        } else {
          newActions.push(action);
        }
        rolePerms[moduleIdx] = { ...rolePerms[moduleIdx], actions: newActions as PermissionAction[] };
      } else {
        rolePerms.push({ module, actions: [action] });
      }

      newRbac[role] = rolePerms;
      return newRbac;
    });
  };

  const saveRbacConfig = () => {
    setSaveStatus('saving');
    setTimeout(() => {
      localStorage.setItem('itba_rbac_config', JSON.stringify(editableRbac));
      refreshPermissions(); 
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }, 800);
  };

  const resetRbacConfig = () => {
    if (confirm('Bạn có chắc chắn muốn khôi phục về cấu hình mặc định?')) {
      setEditableRbac(RBAC_CONFIG);
      localStorage.removeItem('itba_rbac_config');
      refreshPermissions();
    }
  };

  const modules: { id: SystemModule, label: string }[] = [
    { id: 'DASHBOARD', label: 'Dashboard' },
    { id: 'QUESTIONS', label: 'Ngân hàng câu hỏi' },
    { id: 'USERS', label: 'Quản lý người dùng' },
    { id: 'EXAM_CONFIG', label: 'Cấu hình đề thi' },
    { id: 'MARKETING', label: 'Marketing & Tài chính' },
    { id: 'SYSTEM', label: 'Hệ thống' },
  ];

  const actions: { id: PermissionAction, label: string }[] = [
    { id: 'VIEW', label: 'V' },
    { id: 'CREATE', label: 'C' },
    { id: 'EDIT', label: 'E' },
    { id: 'DELETE', label: 'D' },
  ];

  if (currentUser?.role !== 'Super Admin') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
        <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4"><ShieldAlert size={40} /></div>
        <h2 className="text-2xl font-bold text-slate-800">Truy cập bị từ chối</h2>
        <p className="text-slate-500 mt-2">Chỉ Super Admin mới có quyền truy cập trang cấu hình hệ thống.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[200] flex items-center p-4 rounded-xl shadow-2xl border animate-in slide-in-from-right duration-300 ${
          notification.type === 'success' ? 'bg-white border-emerald-100 text-emerald-800' : 'bg-white border-red-100 text-red-800'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={18} className="mr-2 text-emerald-500" /> : <AlertCircle size={18} className="mr-2 text-red-500" />}
          <span className="text-sm font-bold">{notification.message}</span>
        </div>
      )}

      {/* Add Admin Modal */}
      {isAddAdminModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 bg-blue-50/30 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-600 text-white rounded-xl shadow-lg">
                  <UserPlus size={20} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Thêm Admin mới</h3>
              </div>
              <button onClick={() => setIsAddAdminModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleAddAdmin} className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Tên Admin</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    type="text" required placeholder="Nhập họ và tên..."
                    value={newAdmin.name} onChange={e => setNewAdmin({...newAdmin, name: e.target.value})}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    type="email" required placeholder="email@itba.vn..."
                    value={newAdmin.email} onChange={e => setNewAdmin({...newAdmin, email: e.target.value})}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Vai trò hệ thống</label>
                <div className="relative">
                  <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <select 
                    value={newAdmin.role} onChange={e => setNewAdmin({...newAdmin, role: e.target.value as UserRole})}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm font-bold"
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Content Manager">Content Manager</option>
                    <option value="Support Staff">Support Staff</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Mật khẩu ban đầu</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    type="password" required placeholder="••••••••"
                    value={newAdmin.password} onChange={e => setNewAdmin({...newAdmin, password: e.target.value})}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm"
                  />
                </div>
              </div>

              <div className="pt-4 flex space-x-3">
                <button type="button" onClick={() => setIsAddAdminModalOpen(false)} className="flex-1 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-xl border border-slate-200">Hủy</button>
                <button type="submit" className="flex-[2] py-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-xl hover:bg-blue-700 transition-all active:scale-95">Tạo tài khoản</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Admin List Section */}
        <div className="xl:col-span-7 bg-white rounded-2xl border shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 text-white rounded-xl"><ShieldCheck size={20} /></div>
              <h3 className="text-lg font-bold">Quản trị viên</h3>
            </div>
            <button 
              onClick={() => setIsAddAdminModalOpen(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all active:scale-95"
            >
              <UserPlus size={16} className="mr-2" /> Thêm mới
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/30 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <th className="px-6 py-4 border-b">Học viên / Email</th>
                  <th className="px-6 py-4 border-b">Vai trò</th>
                  <th className="px-6 py-4 border-b text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {adminUsers.map((admin) => (
                  <tr key={admin.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 flex items-center space-x-3">
                      <img src={admin.avatar} className="w-10 h-10 rounded-full border border-slate-200" alt={admin.name} />
                      <div>
                        <p className="text-sm font-bold text-slate-800">{admin.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold">{admin.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-black uppercase border ${
                        admin.role === 'Super Admin' ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                        admin.role === 'Content Manager' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}>
                        {admin.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDeleteAdmin(admin.id, admin.name)}
                        className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Logs AI */}
        <div className="xl:col-span-5 bg-white p-6 rounded-2xl border shadow-sm flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-slate-900 text-white rounded-xl shadow-lg"><Terminal size={20} /></div>
              <h3 className="text-lg font-bold">Audit Logs AI</h3>
            </div>
            <div className="flex space-x-2">
               <button onClick={clearLogs} title="Xóa log" className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                <Trash size={16} />
              </button>
              <button 
                onClick={handleAnalyzeLogs} 
                disabled={loading || auditLogs.length === 0} 
                className="text-xs font-bold text-purple-600 bg-purple-50 px-3 py-2 rounded-xl flex items-center hover:bg-purple-100 transition-all disabled:opacity-50"
              >
                <Sparkles size={14} className={`mr-1.5 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'AI Phân tích...' : 'AI Scan'}
              </button>
            </div>
          </div>
          
          <div className="bg-slate-900 rounded-2xl p-4 font-mono text-[10px] overflow-y-auto h-48 mb-4 border border-slate-800 shadow-inner custom-scrollbar">
            {auditLogs.length > 0 ? (
              auditLogs.map(log => (
                <div key={log.id} className="mb-2 last:mb-0 border-b border-slate-800/50 pb-2 animate-in slide-in-from-left duration-300">
                  <span className="text-slate-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{' '}
                  <span className="text-blue-400 font-bold">{log.adminName}</span>:{' '}
                  <span className="text-emerald-400 font-bold uppercase tracking-tighter">{log.action}</span>{' '}
                  <br />
                  <span className="text-slate-300 opacity-80 pl-4 inline-block mt-0.5">↳ {log.details}</span>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                <Clock size={24} className="mb-2" />
                <p>Chưa có nhật ký hoạt động...</p>
              </div>
            )}
          </div>
          
          {analysis && (
            <div className="flex-1 p-4 bg-indigo-50 border border-indigo-100 rounded-2xl text-xs text-indigo-800 leading-relaxed shadow-sm animate-in zoom-in-95">
              <div className="flex items-center font-bold mb-2 text-indigo-900">
                <Sparkles size={14} className="mr-2" /> Kết luận từ AI:
              </div>
              {analysis}
            </div>
          )}
        </div>
      </div>

      {/* Permission Matrix */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-6 border-b bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-100 text-orange-600 rounded-xl"><Settings2 size={20} /></div>
            <div>
              <h3 className="text-lg font-bold">Chỉnh sửa ma trận quyền hạn</h3>
              <p className="text-xs text-slate-500">Tùy chỉnh chi tiết quyền hạn cho từng nhóm người dùng</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={resetRbacConfig}
              className="flex items-center px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all"
            >
              <RotateCcw size={16} className="mr-2" /> Khôi phục
            </button>
            <button 
              onClick={saveRbacConfig}
              disabled={saveStatus !== 'idle'}
              className={`flex items-center px-6 py-2 rounded-xl text-sm font-bold transition-all shadow-md ${
                saveStatus === 'saved' ? 'bg-green-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {saveStatus === 'saving' ? (
                <>Đang lưu...</>
              ) : saveStatus === 'saved' ? (
                <><CheckCircle2 size={16} className="mr-2" /> Đã lưu thành công</>
              ) : (
                <><Save size={16} className="mr-2" /> Lưu thay đổi</>
              )}
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/30 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-6 py-4 border-b">Module Hệ Thống</th>
                {(Object.keys(editableRbac) as UserRole[]).map(role => (
                  <th key={role} className="px-6 py-4 border-b text-center">{role}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {modules.map((mod) => (
                <tr key={mod.id} className="hover:bg-slate-50/50 group">
                  <td className="px-6 py-4 font-bold text-slate-700 text-sm whitespace-nowrap">{mod.label}</td>
                  {(Object.keys(editableRbac) as UserRole[]).map(role => {
                    const roleModuleConfig = editableRbac[role].find(p => p.module === mod.id);
                    const isFullAccess = roleModuleConfig?.actions.includes('FULL_ACCESS');
                    
                    return (
                      <td key={role} className="px-6 py-4">
                        <div className="flex flex-wrap justify-center gap-2">
                          {isFullAccess ? (
                            <div className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-[10px] font-bold uppercase border border-green-200">
                              Full Access
                            </div>
                          ) : (
                            actions.map(action => {
                              const isActive = roleModuleConfig?.actions.includes(action.id);
                              return (
                                <button
                                  key={action.id}
                                  onClick={() => handleTogglePermission(role, mod.id, action.id)}
                                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold transition-all border ${
                                    isActive 
                                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                                      : 'bg-slate-50 text-slate-400 border-slate-200 hover:border-blue-300 hover:text-blue-500'
                                  }`}
                                >
                                  {action.label}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SystemAdmin;
