
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ShieldCheck, Lock, ArrowLeft, Key, CheckCircle2, RefreshCw, Eye, EyeOff } from 'lucide-react';

type ForgotStep = 'email' | 'otp' | 'reset' | 'success';

const ForgotPassword: React.FC = () => {
  const [step, setStep] = useState<ForgotStep>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Giả lập gửi mail
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
    }, 1000);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp === '123456') {
      setStep('reset');
      setError(null);
    } else {
      setError('Mã xác thực không đúng. Vui lòng thử lại.');
    }
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setLoading(true);
    // Giả lập lưu mật khẩu mới
    setTimeout(() => {
      setLoading(false);
      setStep('success');
    }, 1200);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden transition-all duration-500">
        <div className="p-10">
          
          {step !== 'success' && (
            <button 
              onClick={() => step === 'email' ? navigate('/login') : setStep(step === 'otp' ? 'email' : 'otp')}
              className="inline-flex items-center text-xs font-bold text-slate-400 hover:text-blue-600 mb-8 transition-colors group"
            >
              <ArrowLeft size={14} className="mr-1 group-hover:-translate-x-1 transition-transform" /> Quay lại
            </button>
          )}

          {/* Step 1: Nhập Email */}
          {step === 'email' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center shadow-inner">
                  <Key size={36} />
                </div>
              </div>
              <h2 className="text-2xl font-black text-center text-slate-800 mb-2 tracking-tight">Quên mật khẩu?</h2>
              <p className="text-center text-slate-500 mb-8 text-sm px-4 leading-relaxed">
                Nhập email quản trị của bạn để nhận mã xác thực đặt lại mật khẩu.
              </p>
              
              <form onSubmit={handleSendOtp} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email khôi phục</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm font-medium"
                      placeholder="admin@itba.edu.vn"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-100 flex items-center justify-center transition-all active:scale-95 disabled:opacity-70"
                >
                  {loading ? <RefreshCw className="animate-spin" /> : 'Gửi mã xác thực'}
                </button>
              </form>
            </div>
          )}

          {/* Step 2: Nhập OTP */}
          {step === 'otp' && (
            <div className="animate-in fade-in zoom-in-95 duration-500 text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center shadow-inner">
                  <ShieldCheck size={36} />
                </div>
              </div>
              <h2 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">Kiểm tra Email</h2>
              <p className="text-slate-500 mb-8 text-sm px-2">
                Chúng tôi đã gửi mã 2FA đến <span className="font-bold text-slate-800">{email}</span>. Mã test: <span className="text-blue-600 font-bold">123456</span>
              </p>
              
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <input 
                  type="text" 
                  maxLength={6}
                  autoFocus
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center text-3xl font-bold tracking-[0.5em] py-5 bg-slate-50 border-2 border-slate-200 rounded-3xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-mono"
                  placeholder="000000"
                />
                {error && <p className="text-rose-500 text-xs font-bold animate-bounce">{error}</p>}
                
                <button 
                  type="submit" 
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-emerald-100 transition-all active:scale-95"
                >
                  Xác thực mã
                </button>
              </form>
            </div>
          )}

          {/* Step 3: Đặt lại mật khẩu */}
          {step === 'reset' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <h2 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">Mật khẩu mới</h2>
              <p className="text-slate-500 mb-8 text-sm leading-relaxed">
                Tạo một mật khẩu mạnh để bảo vệ tài khoản quản trị của bạn.
              </p>
              
              <form onSubmit={handleResetPassword} className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Mật khẩu mới</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
                    <input 
                      type={showPass ? "text" : "password"}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm font-medium"
                      placeholder="Tối thiểu 8 ký tự"
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600"
                    >
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Xác nhận mật khẩu</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
                    <input 
                      type={showPass ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm font-medium"
                      placeholder="Nhập lại mật khẩu mới"
                    />
                  </div>
                </div>

                {error && <p className="text-rose-500 text-xs font-bold text-center">{error}</p>}

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-100 flex items-center justify-center transition-all active:scale-95 disabled:opacity-70"
                >
                  {loading ? <RefreshCw className="animate-spin" /> : 'Lưu mật khẩu & Đăng nhập'}
                </button>
              </form>
            </div>
          )}

          {/* Step 4: Thành công */}
          {step === 'success' && (
            <div className="animate-in fade-in zoom-in-95 duration-500 text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shadow-lg">
                  <CheckCircle2 size={48} />
                </div>
              </div>
              <h2 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">Thành công!</h2>
              <p className="text-slate-500 mb-10 text-sm">
                Mật khẩu của bạn đã được cập nhật. Bạn có thể đăng nhập vào hệ thống ngay bây giờ.
              </p>
              
              <Link 
                to="/login"
                className="block w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-2xl shadow-xl transition-all active:scale-95"
              >
                Về trang Đăng nhập
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
