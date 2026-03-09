
import React, { useState, useEffect } from 'react';
import { User, Device, AuditLog } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { 
  Search, 
  Filter, 
  Mail, 
  X, 
  CheckCircle2, 
  AlertCircle,
  CreditCard,
  UserX,
  UserCheck,
  Smartphone,
  Monitor,
  LogOut,
  MapPin,
  Clock,
  ShieldAlert,
  ChevronRight,
  MessageSquare,
  User as UserIcon,
  Lock,
  Save,
  RefreshCw,
  Edit3
} from 'lucide-react';

const UserManager: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState<User[]>([
    { 
      id: 'U1', name: 'Nguyễn Văn A', email: 'vana@example.com', target: 'CBAP', subscription: 'Premium', status: 'Active', joinDate: '2023-10-01',
      devices: [
        { id: 'd1', name: 'iPhone 15 Pro', type: 'Mobile', browser: 'Safari', ipAddress: '14.232.1.45', location: 'Hà Nội', lastActive: 'Vừa xong', isOnline: true },
        { id: 'd2', name: 'MacBook Air M2', type: 'Desktop', browser: 'Chrome', ipAddress: '14.232.1.45', location: 'Hà Nội', lastActive: '1 giờ trước', isOnline: true },
      ]
    },
    { 
      id: 'U2', name: 'Trần Thị B', email: 'thib@example.com', target: 'CCBA', subscription: 'Free', status: 'Active', joinDate: '2023-11-15',
      devices: [
        { id: 'd4', name: 'Samsung S23', type: 'Mobile', browser: 'Chrome', ipAddress: '27.72.1.12', location: 'Đà Nẵng', lastActive: 'Vừa xong', isOnline: true },
      ]
    }
  ]);

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  // Edit State for Selected User
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    newPassword: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  // State cho Modal nhập lý do đổi gói
  const [isReasonModalOpen, setIsReasonModalOpen] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState<{userId: string, newSubscription: 'Free' | 'Premium'} | null>(null);
  const [updateReason, setUpdateReason] = useState('');

  const selectedUser = users.find(u => u.id === selectedUserId);

  // Sync edit form data when selected user changes
  useEffect(() => {
    if (selectedUser) {
      setEditFormData({
        name: selectedUser.name,
        email: selectedUser.email,
        newPassword: ''
      });
    }
  }, [selectedUserId, users]);

  const createAuditLog = (action: string, details: string) => {
    const logs: AuditLog[] = JSON.parse(localStorage.getItem('itba_audit_logs') || '[]');
    const newLog: AuditLog = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString(),
      adminName: currentAdmin?.name || 'Hệ thống',
      action,
      details,
      type: 'info'
    };
    localStorage.setItem('itba_audit_logs', JSON.stringify([newLog, ...logs].slice(0, 100)));
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleUpdateUserInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;
    
    setIsSaving(true);
    
    // Simulate API call
    setTimeout(() => {
      const changes = [];
      if (editFormData.name !== selectedUser?.name) changes.push(`Tên: ${selectedUser?.name} -> ${editFormData.name}`);
      if (editFormData.email !== selectedUser?.email) changes.push(`Email: ${selectedUser?.email} -> ${editFormData.email}`);
      if (editFormData.newPassword) changes.push(`Đã reset mật khẩu mới`);

      setUsers(prev => prev.map(u => u.id === selectedUserId ? { 
        ...u, 
        name: editFormData.name, 
        email: editFormData.email 
      } : u));

      createAuditLog(
        "Cập nhật tài khoản học viên", 
        `Admin ${currentAdmin?.name} đã chỉnh sửa user ${selectedUserId}. ${changes.join(', ')}`
      );

      setIsSaving(false);
      showToast("Đã cập nhật thông tin học viên thành công!");
    }, 1000);
  };

  const handleSubscriptionChangeInitiate = (userId: string, newSubscription: 'Free' | 'Premium') => {
    const user = users.find(u => u.id === userId);
    if (user && user.subscription !== newSubscription) {
      setPendingUpdate({ userId, newSubscription });
      setUpdateReason('');
      setIsReasonModalOpen(true);
    }
  };

  const handleConfirmSubscriptionUpdate = () => {
    if (!pendingUpdate || !updateReason.trim()) return;

    const userToUpdate = users.find(u => u.id === pendingUpdate.userId);
    if (userToUpdate) {
      setUsers(prev => prev.map(u => u.id === pendingUpdate.userId ? { ...u, subscription: pendingUpdate.newSubscription } : u));
      
      createAuditLog(
        "Cập nhật gói học", 
        `Kích hoạt bởi Admin ${currentAdmin?.name}. Chuyển gói cho ${userToUpdate.name} từ ${userToUpdate.subscription} sang ${pendingUpdate.newSubscription}. Lý do: ${updateReason}`
      );

      showToast(`Đã cập nhật gói ${pendingUpdate.newSubscription} cho ${userToUpdate.name}`);
    }

    setIsReasonModalOpen(false);
    setPendingUpdate(null);
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    showToast("Cập nhật trạng thái thành công!");
  };

  const toggleStatus = (user: User) => {
    const newStatus = user.status === 'Active' ? 'Banned' : 'Active';
    createAuditLog(
      newStatus === 'Banned' ? "Khóa tài khoản" : "Mở khóa tài khoản", 
      `Admin ${currentAdmin?.name} đã thay đổi trạng thái của ${user.name} thành ${newStatus}`
    );
    updateUser(user.id, { status: newStatus });
  };

  const revokeDevice = (userId: string, deviceId: string) => {
    if (confirm('Buộc thiết bị này đăng xuất?')) {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, devices: u.devices.filter(d => d.id !== deviceId) } : u));
      showToast("Đã thu hồi quyền truy cập thiết bị.");
    }
  };

  return (
    <div className="relative space-y-6 animate-in fade-in duration-500">
      {/* Notifications */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[120] flex items-center p-4 rounded-xl shadow-2xl border animate-in slide-in-from-right duration-300 ${
          notification.type === 'success' ? 'bg-white border-emerald-100 text-emerald-800' : 'bg-white border-red-100 text-red-800'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={18} className="mr-2 text-emerald-500" /> : <AlertCircle size={18} className="mr-2 text-red-500" />}
          <span className="text-sm font-bold">{notification.message}</span>
        </div>
      )}

      {/* Modal Nhập lý do chuyển gói */}
      {isReasonModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 bg-blue-50/30 flex items-center space-x-3">
              <div className="p-2 bg-blue-600 text-white rounded-xl shadow-lg">
                <ShieldAlert size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Xác nhận chuyển gói</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Yêu cầu nhật ký hệ thống</p>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm">
                <p className="text-slate-500 mb-1">Cập nhật cho:</p>
                <p className="font-bold text-slate-800">{users.find(u => u.id === pendingUpdate?.userId)?.name}</p>
                <div className="flex items-center mt-2 space-x-2 text-[10px] font-bold">
                   <span className="px-2 py-0.5 bg-white border rounded text-slate-400 line-through">
                    {users.find(u => u.id === pendingUpdate?.userId)?.subscription}
                   </span>
                   <ChevronRight size={14} className="text-slate-300" />
                   <span className="px-2 py-0.5 bg-blue-600 text-white rounded">
                    {pendingUpdate?.newSubscription}
                   </span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 flex items-center">
                  <MessageSquare size={12} className="mr-1" /> Lý do kích hoạt <span className="text-red-500 ml-1">*</span>
                </label>
                <textarea 
                  autoFocus
                  required
                  value={updateReason}
                  onChange={e => setUpdateReason(e.target.value)}
                  placeholder="Ví dụ: Khách đã thanh toán qua Techcombank, đối soát mã GD #12345..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all min-h-[100px] resize-none"
                />
              </div>
            </div>

            <div className="p-6 bg-slate-50/50 border-t flex space-x-3">
              <button 
                onClick={() => { setIsReasonModalOpen(false); setPendingUpdate(null); }}
                className="flex-1 py-3 text-sm font-bold text-slate-500 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-200"
              >
                Hủy
              </button>
              <button 
                disabled={!updateReason.trim()}
                onClick={handleConfirmSubscriptionUpdate}
                className="flex-[1.5] py-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center active:scale-95"
              >
                <CheckCircle2 size={18} className="mr-2" /> Xác nhận & Ghi Log
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex space-x-4 flex-1">
          <div className="flex items-center bg-white border border-slate-200 rounded-xl px-4 py-2.5 w-full max-w-md focus-within:ring-2 ring-blue-500/10 transition-all shadow-sm">
            <Search size={18} className="text-slate-400 mr-2" />
            <input type="text" placeholder="Tìm người dùng..." className="outline-none text-sm w-full bg-transparent" />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Người dùng</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gói & Mục tiêu</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Trạng thái</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr 
                  key={user.id} 
                  className={`hover:bg-blue-50/30 transition-colors cursor-pointer ${selectedUserId === user.id ? 'bg-blue-50/50' : ''}`}
                  onClick={() => setSelectedUserId(user.id)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center font-bold text-blue-600 mr-3 border border-blue-100 uppercase">{user.name.charAt(0)}</div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{user.name}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase border ${
                      user.subscription === 'Premium' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}>
                      {user.subscription}
                    </span>
                    <p className="text-[11px] font-bold text-slate-700 mt-1">{user.target}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full uppercase ${
                      user.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-400 hover:text-blue-600 rounded-lg"><ChevronRight size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over panel */}
      {selectedUser && (
        <div className="fixed inset-0 z-[100] overflow-hidden">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedUserId(null)}></div>
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md h-full bg-white shadow-2xl animate-in slide-in-from-right duration-300 overflow-y-auto flex flex-col">
              <div className="p-6 flex items-center justify-between border-b sticky top-0 bg-white z-10">
                <div className="flex items-center space-x-3">
                  <Edit3 size={20} className="text-blue-600" />
                  <h2 className="text-lg font-bold text-slate-800">Quản lý học viên</h2>
                </div>
                <button onClick={() => setSelectedUserId(null)} className="p-2 text-slate-400 hover:text-slate-600 rounded-xl transition-all border border-slate-100 shadow-sm"><X size={24} /></button>
              </div>

              <div className="flex-1 p-6 space-y-8 pb-32">
                <div className="flex flex-col items-center pb-6 border-b">
                  <div className="w-20 h-20 rounded-3xl bg-blue-600 shadow-xl flex items-center justify-center text-3xl font-bold text-white mb-4 uppercase">{selectedUser.name.charAt(0)}</div>
                  <h3 className="text-xl font-bold text-slate-800">{selectedUser.name}</h3>
                  <p className="text-sm text-slate-500">{selectedUser.email}</p>
                </div>

                {/* Edit Form */}
                <form onSubmit={handleUpdateUserInfo} className="space-y-6">
                  <div className="space-y-4 bg-slate-50 p-5 rounded-3xl border border-slate-100">
                    <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center">
                      <UserIcon size={14} className="mr-2" /> Thông tin tài khoản
                    </h4>
                    
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Họ và tên</label>
                      <input 
                        type="text"
                        value={editFormData.name}
                        onChange={e => setEditFormData({...editFormData, name: e.target.value})}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Email học viên</label>
                      <input 
                        type="email"
                        value={editFormData.email}
                        onChange={e => setEditFormData({...editFormData, email: e.target.value})}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-rose-500 uppercase ml-1 flex items-center">
                        <Lock size={12} className="mr-1" /> Reset mật khẩu học viên
                      </label>
                      <input 
                        type="password"
                        placeholder="Để trống nếu không muốn đổi"
                        value={editFormData.newPassword}
                        onChange={e => setEditFormData({...editFormData, newPassword: e.target.value})}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-300 transition-all placeholder:text-[11px]"
                      />
                    </div>
                  </div>

                  {/* Subscription Settings */}
                  <div className="bg-blue-50/50 p-5 rounded-3xl border border-blue-100 space-y-4">
                    <h4 className="text-[11px] font-bold text-blue-600 uppercase tracking-widest flex items-center"><CreditCard size={14} className="mr-2" /> Cấu hình gói học</h4>
                    <select 
                      value={selectedUser.subscription}
                      onChange={(e) => handleSubscriptionChangeInitiate(selectedUser.id, e.target.value as any)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-500/10"
                    >
                      <option value="Free">Gói FREE</option>
                      <option value="Premium">Gói PREMIUM</option>
                    </select>
                  </div>

                  {/* Device Management */}
                  <div className="space-y-4">
                    <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><Smartphone size={14} className="mr-2" /> Thiết bị đăng nhập ({selectedUser.devices.length})</h4>
                    <div className="space-y-3">
                      {selectedUser.devices.map((device) => (
                        <div key={device.id} className="p-4 rounded-2xl border bg-slate-50/50 border-slate-100">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-3">
                              <div className="p-2 bg-white rounded-xl border text-slate-400">
                                {device.type === 'Mobile' ? <Smartphone size={20} /> : <Monitor size={20} />}
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-800">{device.name}</p>
                                <p className="text-[11px] text-slate-500">{device.ipAddress} • {device.location}</p>
                              </div>
                            </div>
                            <button 
                              type="button"
                              onClick={() => revokeDevice(selectedUser.id, device.id)} 
                              className="p-2 text-slate-300 hover:text-red-600 transition-all"
                            >
                              <LogOut size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="pt-4 space-y-3">
                    <button 
                      type="button"
                      className="w-full flex items-center justify-center px-4 py-4 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all text-sm font-bold"
                    >
                      <Mail size={16} className="mr-2" /> Gửi mail thông báo
                    </button>
                    <button 
                      type="button"
                      onClick={() => toggleStatus(selectedUser)}
                      className={`w-full flex items-center justify-center px-4 py-4 border-2 rounded-2xl transition-all text-sm font-bold ${
                        selectedUser.status === 'Active' ? 'border-rose-100 text-rose-600 hover:bg-rose-50' : 'border-emerald-100 text-emerald-600 hover:bg-emerald-50'
                      }`}
                    >
                      {selectedUser.status === 'Active' ? <UserX size={16} className="mr-2" /> : <UserCheck size={16} className="mr-2" />}
                      {selectedUser.status === 'Active' ? 'Khóa vĩnh viễn học viên' : 'Kích hoạt lại tài khoản'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Sticky Save Button */}
              <div className="sticky bottom-0 p-6 bg-white border-t border-slate-100 z-10 flex gap-3">
                <button 
                  onClick={() => handleUpdateUserInfo({ preventDefault: () => {} } as any)}
                  disabled={isSaving}
                  className="flex-1 bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center active:scale-95 disabled:opacity-50"
                >
                  {isSaving ? <RefreshCw className="animate-spin mr-2" /> : <Save size={18} className="mr-2" />}
                  Lưu thay đổi học viên
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManager;
