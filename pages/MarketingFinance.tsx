
import React, { useState, useEffect } from 'react';
import { 
  Ticket, 
  Send, 
  History, 
  CheckCircle, 
  Clock, 
  XCircle, 
  Edit2, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Hash,
  ArrowRight,
  Info,
  Plus,
  Trash2,
  X,
  Tag,
  Save,
  Percent,
  CircleDollarSign,
  Users,
  Zap,
  UserMinus,
  Bell,
  Calendar,
  Timer,
  RefreshCw,
  AlertTriangle,
  Crown,
  UserPlus2,
  Lock,
  Layers,
  Check
} from 'lucide-react';
import { Transaction, AuditLog, Coupon, CouponSegment } from '../types';
import { useAuth } from '../contexts/AuthContext';

type NotificationSegment = 'ALL' | 'FREE_ONLY' | 'INACTIVE_7D';
type ScheduleType = 'IMMEDIATE' | 'SCHEDULED';

const MarketingFinance: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  
  // Transactions State
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: 'TRX-001', userId: 'U1', userName: 'Nguyễn Văn A', amount: 49.99, status: 'Completed', date: '2023-12-01 14:30' },
    { id: 'TRX-002', userId: 'U2', userName: 'Trần Thị B', amount: 19.99, status: 'Pending', date: '2023-12-02 09:15' },
    { id: 'TRX-003', userId: 'U4', userName: 'Phạm Minh D', amount: 49.99, status: 'Failed', date: '2023-12-02 11:20' },
  ]);

  // Coupons State
  const [coupons, setCoupons] = useState<Coupon[]>([
    { 
      id: 'C1', code: 'BLACKFRIDAY', discount: 20, type: 'percentage', description: 'Giảm giá 20% cho mùa Black Friday', 
      status: 'active', expiryDate: '2025-12-31', startDate: '2024-11-20', maxDiscountAmount: 100,
      totalUsageLimit: 1000, currentUsageCount: 450, limitPerUser: 1, customerSegment: 'ALL'
    },
    { 
      id: 'C2', code: 'ITBAWELCOME', discount: 10, type: 'fixed', description: 'Tặng $10 cho học viên mới', 
      status: 'active', expiryDate: '2025-06-30', startDate: '2024-01-01',
      totalUsageLimit: 500, currentUsageCount: 500, limitPerUser: 1, customerSegment: 'NEW_USER'
    }
  ]);

  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  // Push Notification State - UPGRADED TO MULTI-SELECT
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifSegments, setNotifSegments] = useState<NotificationSegment[]>(['ALL']);
  const [notifScheduleType, setNotifScheduleType] = useState<ScheduleType>('IMMEDIATE');
  const [notifScheduleTime, setNotifScheduleTime] = useState('');
  const [isSendingNotif, setIsSendingNotif] = useState(false);

  // Coupon Modal State
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [couponFormData, setCouponFormData] = useState<Partial<Coupon>>({
    code: '',
    discount: 0,
    type: 'percentage',
    description: '',
    status: 'active',
    expiryDate: '',
    startDate: '',
    maxDiscountAmount: 0,
    totalUsageLimit: 100,
    currentUsageCount: 0,
    limitPerUser: 1,
    customerSegment: 'ALL'
  });

  const isSuperAdmin = currentAdmin?.role === 'Super Admin';

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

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

  // --- Push Notification Handlers ---
  const toggleSegment = (seg: NotificationSegment) => {
    setNotifSegments(prev => {
      // If choosing ALL, clear everything else
      if (seg === 'ALL') return ['ALL'];

      // If choosing a specific segment, remove ALL
      let next = prev.filter(s => s !== 'ALL');
      
      if (next.includes(seg)) {
        next = next.filter(s => s !== seg);
        // If empty, default back to ALL
        return next.length === 0 ? ['ALL'] : next;
      } else {
        return [...next, seg];
      }
    });
  };

  const handleSendNotification = () => {
    if (!notifTitle.trim() || !notifBody.trim()) {
      showToast("Vui lòng nhập đầy đủ tiêu đề và nội dung", "error");
      return;
    }

    if (notifSegments.length === 0) {
      showToast("Vui lòng chọn ít nhất một đối tượng nhận", "error");
      return;
    }

    if (notifScheduleType === 'SCHEDULED' && !notifScheduleTime) {
      showToast("Vui lòng chọn thời gian hẹn giờ", "error");
      return;
    }

    setIsSendingNotif(true);
    
    // Simulate Sending or Scheduling
    setTimeout(() => {
      const segmentNames: Record<NotificationSegment, string> = {
        'ALL': 'Tất cả người dùng',
        'FREE_ONLY': 'Chỉ người dùng gói Free',
        'INACTIVE_7D': 'Retention (7 ngày offline)'
      };

      const selectedNames = notifSegments.map(s => segmentNames[s]).join(', ');

      const logMsg = notifScheduleType === 'IMMEDIATE' 
        ? `Admin ${currentAdmin?.name} đã gửi thông báo: "${notifTitle}" tới các phân khúc: ${selectedNames}`
        : `Admin ${currentAdmin?.name} đã hẹn giờ thông báo: "${notifTitle}" vào lúc ${notifScheduleTime} tới các phân khúc: ${selectedNames}`;

      createAuditLog("Gửi thông báo đẩy", logMsg);

      showToast(notifScheduleType === 'IMMEDIATE' ? `Đã gửi thông báo tới: ${selectedNames}!` : `Đã đặt lịch gửi thông báo vào ${notifScheduleTime}`);
      
      setNotifTitle('');
      setNotifBody('');
      setNotifScheduleTime('');
      setNotifSegments(['ALL']);
      setIsSendingNotif(false);
    }, 1500);
  };

  // --- Coupon CRUD Handlers ---
  const handleOpenCouponModal = (coupon?: Coupon) => {
    if (coupon) {
      setEditingCoupon(coupon);
      setCouponFormData({ ...coupon });
    } else {
      setEditingCoupon(null);
      const today = new Date().toISOString().split('T')[0];
      setCouponFormData({
        code: '',
        discount: 0,
        type: 'percentage',
        description: '',
        status: 'active',
        startDate: today,
        expiryDate: today,
        maxDiscountAmount: 0,
        totalUsageLimit: 100,
        currentUsageCount: 0,
        limitPerUser: 1,
        customerSegment: 'ALL'
      });
    }
    setIsCouponModalOpen(true);
  };

  const handleSaveCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponFormData.code || couponFormData.discount === undefined) return;

    if (editingCoupon) {
      setCoupons(prev => prev.map(c => c.id === editingCoupon.id ? (couponFormData as Coupon) : c));
      createAuditLog("Cập nhật mã giảm giá", `Admin ${currentAdmin?.name} đã cập nhật mã ${couponFormData.code}. Phân khúc: ${couponFormData.customerSegment}`);
      showToast("Đã cập nhật mã giảm giá thành công!");
    } else {
      const newCoupon: Coupon = {
        id: `C-${Math.floor(Math.random() * 10000)}`,
        ...(couponFormData as Omit<Coupon, 'id'>)
      } as Coupon;
      setCoupons(prev => [newCoupon, ...prev]);
      createAuditLog("Tạo mã giảm giá mới", `Admin ${currentAdmin?.name} đã tạo mã ${newCoupon.code}. Tổng SL: ${newCoupon.totalUsageLimit}`);
      showToast("Đã thêm mã giảm giá mới!");
    }
    setIsCouponModalOpen(false);
  };

  const handleDeleteCoupon = (id: string, code: string) => {
    if (confirm(`Bạn có chắc chắn muốn xóa mã giảm giá ${code}?`)) {
      setCoupons(prev => prev.filter(c => c.id !== id));
      createAuditLog("Xóa mã giảm giá", `Admin ${currentAdmin?.name} đã xóa mã ${code}`);
      showToast("Đã xóa mã giảm giá.");
    }
  };

  const isNearExpiry = (dateStr?: string) => {
    if (!dateStr) return false;
    const expiry = new Date(dateStr);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 3;
  };

  const getSegmentIcon = (segment?: CouponSegment) => {
    switch (segment) {
      case 'NEW_USER': return <UserPlus2 size={12} className="mr-1" />;
      case 'VIP': return <Crown size={12} className="mr-1" />;
      default: return <Users size={12} className="mr-1" />;
    }
  };

  const getSegmentLabel = (segment?: CouponSegment) => {
    switch (segment) {
      case 'NEW_USER': return 'Khách mới';
      case 'VIP': return 'Học viên VIP';
      default: return 'Tất cả học viên';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      {/* Notification Toast */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[200] flex items-center p-4 rounded-xl shadow-2xl border animate-in slide-in-from-right duration-300 ${
          notification.type === 'success' ? 'bg-white border-emerald-100 text-emerald-800' : 'bg-white border-red-100 text-red-800'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={18} className="mr-2 text-emerald-500" /> : <AlertCircle size={18} className="mr-2 text-red-500" />}
          <span className="text-sm font-bold">{notification.message}</span>
        </div>
      )}

      {/* ADVANCED COUPON MODAL */}
      {isCouponModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl my-8 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 bg-blue-50/30 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-600 text-white rounded-xl shadow-lg">
                  <Tag size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">{editingCoupon ? 'Cập nhật mã giảm giá' : 'Tạo chiến dịch mã mới'}</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Thiết lập điều kiện và giới hạn</p>
                </div>
              </div>
              <button onClick={() => setIsCouponModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-all"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSaveCoupon} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Mã giảm giá (Code)</label>
                  <input 
                    type="text" 
                    required
                    placeholder="VÍ DỤ: ITBA20"
                    value={couponFormData.code}
                    onChange={e => setCouponFormData({ ...couponFormData, code: e.target.value.toUpperCase() })}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-black tracking-widest outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Đối tượng áp dụng</label>
                  <select 
                    value={couponFormData.customerSegment}
                    onChange={e => setCouponFormData({ ...couponFormData, customerSegment: e.target.value as CouponSegment })}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  >
                    <option value="ALL">Tất cả khách hàng (Public)</option>
                    <option value="NEW_USER">Chỉ khách hàng mới (New User)</option>
                    <option value="VIP">Học viên VIP / Thân thiết</option>
                  </select>
                </div>
              </div>

              <div className="p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100 space-y-6">
                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center">
                   <Percent size={14} className="mr-2" /> Quy tắc giảm giá
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Loại hình</label>
                    <select 
                      value={couponFormData.type}
                      onChange={e => setCouponFormData({ ...couponFormData, type: e.target.value as any })}
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none"
                    >
                      <option value="percentage">Phần trăm (%)</option>
                      <option value="fixed">Số tiền cố định ($)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Giá trị giảm</label>
                    <input 
                      type="number" 
                      required
                      min="0"
                      value={couponFormData.discount}
                      onChange={e => setCouponFormData({ ...couponFormData, discount: parseFloat(e.target.value) })}
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Giảm tối đa (Cap)</label>
                    <div className="relative">
                      <CircleDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                      <input 
                        type="number" 
                        placeholder="0 = Không giới hạn"
                        value={couponFormData.maxDiscountAmount}
                        onChange={e => setCouponFormData({ ...couponFormData, maxDiscountAmount: parseFloat(e.target.value) })}
                        className="w-full p-3.5 pl-10 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-emerald-50/30 rounded-[2rem] border border-emerald-100 space-y-6">
                <h4 className="text-[11px] font-black text-emerald-600 uppercase tracking-wider flex items-center">
                   <Lock size={14} className="mr-2" /> Giới hạn lượt sử dụng
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-emerald-700/60 uppercase tracking-widest ml-1">Tổng số mã phát hành</label>
                    <input 
                      type="number" 
                      required
                      min="1"
                      placeholder="Ví dụ: 1000"
                      value={couponFormData.totalUsageLimit}
                      onChange={e => setCouponFormData({ ...couponFormData, totalUsageLimit: parseInt(e.target.value) })}
                      className="w-full p-3.5 bg-white border border-emerald-100 rounded-xl text-sm font-bold outline-none focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-emerald-700/60 uppercase tracking-widest ml-1">Lượt dùng / người dùng</label>
                    <input 
                      type="number" 
                      required
                      min="1"
                      value={couponFormData.limitPerUser}
                      onChange={e => setCouponFormData({ ...couponFormData, limitPerUser: parseInt(e.target.value) })}
                      className="w-full p-3.5 bg-white border border-emerald-100 rounded-xl text-sm font-bold outline-none focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100 space-y-6">
                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center">
                   <Calendar size={14} className="mr-2" /> Thời gian hiệu lực
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Ngày bắt đầu</label>
                    <input 
                      type="date" 
                      required
                      value={couponFormData.startDate}
                      onChange={e => setCouponFormData({ ...couponFormData, startDate: e.target.value })}
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Ngày kết thúc</label>
                    <input 
                      type="date" 
                      required
                      value={couponFormData.expiryDate}
                      onChange={e => setCouponFormData({ ...couponFormData, expiryDate: e.target.value })}
                      className="w-full p-3.5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Mô tả chiến dịch</label>
                <textarea 
                  value={couponFormData.description}
                  onChange={e => setCouponFormData({ ...couponFormData, description: e.target.value })}
                  placeholder="Ghi chú nội bộ cho chiến dịch này..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all h-24 resize-none"
                />
              </div>

              <div className="pt-4 flex space-x-4 sticky bottom-0 bg-white/95 backdrop-blur-sm pb-4">
                <button type="button" onClick={() => setIsCouponModalOpen(false)} className="flex-1 py-4 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-all border border-slate-200">Đóng</button>
                <button type="submit" className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold text-sm shadow-xl shadow-blue-100 hover:bg-blue-700 flex items-center justify-center active:scale-95 transition-all">
                  <Save size={18} className="mr-2" /> {editingCoupon ? 'Lưu cập nhật' : 'Tạo chiến dịch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main UI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Coupon Section */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-pink-100 text-pink-600 rounded-2xl shadow-inner"><Ticket size={24} /></div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Mã giảm giá</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Danh sách chiến dịch Marketing</p>
              </div>
            </div>
            <button 
              onClick={() => handleOpenCouponModal()}
              className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-black hover:bg-blue-600 hover:text-white transition-all active:scale-95 shadow-sm"
            >
              <Plus size={14} className="mr-1.5" /> Tạo mã
            </button>
          </div>
          
          <div className="flex-1 space-y-4 overflow-y-auto max-h-[600px] pr-2 custom-scrollbar">
            {coupons.map(coupon => {
              const usagePercent = coupon.totalUsageLimit ? (coupon.currentUsageCount / coupon.totalUsageLimit) * 100 : 0;
              const isOutOfStock = coupon.totalUsageLimit && coupon.currentUsageCount >= coupon.totalUsageLimit;

              return (
                <div key={coupon.id} className="group p-5 border border-slate-100 rounded-3xl bg-slate-50/30 hover:bg-white hover:shadow-xl hover:shadow-slate-200/40 transition-all relative overflow-hidden">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black shadow-inner shrink-0 ${
                        isOutOfStock ? 'bg-slate-200 text-slate-400' : (coupon.status === 'active' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400')
                      }`}>
                        {coupon.type === 'percentage' ? '%' : '$'}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center flex-wrap gap-2">
                          <code className="text-sm font-black text-slate-800 tracking-wider bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-sm">
                            {coupon.code}
                          </code>
                          <span className={`flex items-center text-[8px] font-black px-2 py-0.5 rounded uppercase ${
                            coupon.customerSegment === 'VIP' ? 'bg-amber-100 text-amber-600' : 
                            coupon.customerSegment === 'NEW_USER' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {getSegmentIcon(coupon.customerSegment)} {getSegmentLabel(coupon.customerSegment)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium leading-tight max-w-[240px]">{coupon.description}</p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                          <p className="text-[10px] font-black text-blue-600 uppercase">
                            GIẢM {coupon.discount}{coupon.type === 'percentage' ? '%' : ' USD'}
                            {coupon.maxDiscountAmount ? ` (TỐI ĐA $${coupon.maxDiscountAmount})` : ''}
                          </p>
                          <p className="text-[9px] font-bold text-slate-400 flex items-center">
                            <Clock size={10} className="mr-1" /> {coupon.expiryDate}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col space-y-1">
                      <button onClick={() => handleOpenCouponModal(coupon)} className="p-2 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Edit2 size={16} /></button>
                      <button onClick={() => handleDeleteCoupon(coupon.id, coupon.code)} className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100/50">
                    <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase mb-1.5">
                      <span>Đã dùng: {coupon.currentUsageCount} / {coupon.totalUsageLimit} lượt</span>
                      <span>{Math.round(usagePercent)}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-1000 ${usagePercent > 90 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(usagePercent, 100)}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Push Notification Section with Multi-select Segments */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-2xl shadow-inner"><Bell size={24} /></div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">Thông báo đẩy</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Gửi hoặc Hẹn giờ thông báo</p>
            </div>
          </div>
          
          <div className="space-y-6 flex-1 flex flex-col">
            {/* Segment Selector - MULTI SELECT UPGRADE */}
            <div className="space-y-3">
              <div className="flex items-center justify-between ml-1">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Đối tượng nhận (Multi-select)
                </label>
                <span className="text-[9px] font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-lg">
                  Đã chọn: {notifSegments.length}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(['ALL', 'FREE_ONLY', 'INACTIVE_7D'] as NotificationSegment[]).map(seg => {
                  const isSelected = notifSegments.includes(seg);
                  return (
                    <button
                      key={seg}
                      onClick={() => toggleSegment(seg)}
                      className={`relative p-3 rounded-2xl border-2 transition-all flex flex-col items-center text-center space-y-1 ${
                        isSelected 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-lg shadow-indigo-100' 
                        : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-indigo-200'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center shadow-md animate-in zoom-in duration-200">
                          <Check size={10} className="text-white" />
                        </div>
                      )}
                      <div className={`p-1.5 rounded-lg mb-1 ${isSelected ? 'bg-indigo-600 text-white' : 'bg-white text-slate-400'}`}>
                        {seg === 'ALL' ? <Users size={16} /> : seg === 'FREE_ONLY' ? <Zap size={16} /> : <UserMinus size={16} />}
                      </div>
                      <span className="text-[10px] font-bold leading-tight">
                        {seg === 'ALL' ? 'Tất cả' : seg === 'FREE_ONLY' ? 'User Free' : 'Retention'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Schedule Options */}
            <div className="space-y-3">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                Thời gian gửi
              </label>
              <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
                <button 
                  onClick={() => setNotifScheduleType('IMMEDIATE')}
                  className={`flex-1 flex items-center justify-center py-2 text-[10px] font-bold rounded-xl transition-all ${
                    notifScheduleType === 'IMMEDIATE' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Send size={14} className="mr-1.5" /> Gửi tức thì
                </button>
                <button 
                  onClick={() => setNotifScheduleType('SCHEDULED')}
                  className={`flex-1 flex items-center justify-center py-2 text-[10px] font-bold rounded-xl transition-all ${
                    notifScheduleType === 'SCHEDULED' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Timer size={14} className="mr-1.5" /> Hẹn giờ gửi
                </button>
              </div>

              {notifScheduleType === 'SCHEDULED' && (
                <div className="animate-in slide-in-from-top-2 duration-300">
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                      type="datetime-local" 
                      value={notifScheduleTime}
                      onChange={e => setNotifScheduleTime(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4 flex-1 flex flex-col">
              <input 
                type="text" 
                value={notifTitle}
                onChange={e => setNotifTitle(e.target.value)}
                placeholder="Tiêu đề thông báo..." 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all" 
              />
              <textarea 
                value={notifBody}
                onChange={e => setNotifBody(e.target.value)}
                placeholder="Nội dung chi tiết..." 
                className="w-full flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all resize-none min-h-[100px]"
              ></textarea>

              <button 
                onClick={handleSendNotification}
                disabled={isSendingNotif}
                className="w-full px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-sm shadow-xl shadow-indigo-100 flex items-center justify-center hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50"
              >
                {isSendingNotif ? (
                  <RefreshCw className="animate-spin mr-2" size={18} />
                ) : (
                  <>
                    {notifScheduleType === 'IMMEDIATE' ? 'Gửi thông báo ngay' : 'Đặt lịch gửi thông báo'}
                    <ArrowRight size={18} className="ml-2" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Table */}
      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-2xl shadow-inner"><History size={24} /></div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">Lịch sử giao dịch</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Đối soát trạng thái từ học viên</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/30 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="py-5 px-8 border-b">Mã GD</th>
                <th className="py-5 px-8 border-b">Khách hàng</th>
                <th className="py-5 px-8 border-b">Số tiền</th>
                <th className="py-5 px-8 border-b text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {transactions.map(tx => (
                <tr key={tx.id} className="hover:bg-blue-50/20 transition-colors group">
                  <td className="py-5 px-8 font-mono text-[11px] font-bold text-slate-500">{tx.id}</td>
                  <td className="py-5 px-8">
                    <p className="font-bold text-slate-800 leading-none">{tx.userName}</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-1">UID: {tx.userId}</p>
                  </td>
                  <td className="py-5 px-8 font-black text-blue-600">${tx.amount}</td>
                  <td className="py-5 px-8 text-center">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                      tx.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                      tx.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-rose-50 text-rose-700 border-rose-100'
                    }`}>
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MarketingFinance;
