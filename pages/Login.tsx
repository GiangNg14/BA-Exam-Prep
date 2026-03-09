
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, ShieldCheck, ArrowRight, Smartphone, ArrowLeft, RefreshCw } from 'lucide-react';
import { UserRole } from '../types';

const Login: React.FC = () => {
  const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Super Admin');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    
    // Giả lập gửi mã OTP
    setTimeout(() => {
      setIsSubmitting(false);
      setStep('2fa');
    }, 800);
  };

  const handleVerify2FA = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (twoFactorCode === '123456') { // Mã mặc định để test
      login(email, role);
      navigate('/');
    } else {
      setError('Mã xác thực không chính xác. Vui lòng thử lại.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans">
      <div className="max-w-md w-full bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden transition-all duration-500">
        <div className="p-10">
          
          {step === 'credentials' ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-200">
                  <ShieldCheck size={40} className="text-white" />
                </div>
              </div>
              <h2 className="text-3xl font-black text-center text-slate-800 mb-2 tracking-tight">ITBA Admin</h2>
              <p className="text-center text-slate-400 mb-10 text-sm font-medium uppercase tracking-widest">Hệ thống quản trị tập trung</p>
              
              <form onSubmit={handleNextStep} className="space-y-6">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Email quản trị</label>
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

                <div>
                  <div className="flex justify-between items-center mb-2 ml-1">
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">Mật khẩu</label>
                    <Link to="/forgot-password" size={18} className="text-[11px] font-bold text-blue-600 hover:underline">Quên mật khẩu?</Link>
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
                    <input 
                      type="password" 
                      required
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm font-medium"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Phân quyền đăng nhập</label>
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm font-bold text-slate-700 appearance-none cursor-pointer"
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Content Manager">Content Manager</option>
                    <option value="Support Staff">Support Staff</option>
                  </select>
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-200 flex items-center justify-center transition-all group active:scale-95 disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <RefreshCw className="animate-spin mr-2" size={20} />
                  ) : (
                    <>
                      Tiếp tục đăng nhập
                      <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="animate-in fade-in zoom-in-95 duration-500">
              <button 
                onClick={() => setStep('credentials')}
                className="inline-flex items-center text-xs font-bold text-slate-400 hover:text-blue-600 mb-8 transition-colors group"
              >
                <ArrowLeft size={14} className="mr-1 group-hover:-translate-x-1 transition-transform" /> Quay lại
              </button>
              
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-200">
                  <Smartphone size={40} className="text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-black text-center text-slate-800 mb-2 tracking-tight">Xác thực 2FA</h2>
              <p className="text-center text-slate-500 mb-8 text-sm px-4">
                Vui lòng nhập mã OTP 6 số đã được gửi đến thiết bị của bạn (Code test: <span className="font-bold text-blue-600">123456</span>)
              </p>
              
              <form onSubmit={handleVerify2FA} className="space-y-6">
                <div>
                  <input 
                    type="text" 
                    maxLength={6}
                    autoFocus
                    required
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-center text-3xl font-bold tracking-[0.5em] py-5 bg-slate-50 border-2 border-slate-200 rounded-3xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all placeholder:text-slate-200"
                    placeholder="000000"
                  />
                  {error && (
                    <p className="text-center text-rose-500 text-xs font-bold mt-3 animate-bounce">{error}</p>
                  )}
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-emerald-100 flex items-center justify-center transition-all active:scale-95"
                >
                  Xác nhận & Vào hệ thống
                </button>
                
                <p className="text-center">
                  <button type="button" className="text-xs font-bold text-blue-600 hover:underline">Gửi lại mã xác nhận</button>
                </p>
              </form>
            </div>
          )}

          <p className="text-center text-xs text-slate-400 mt-12 font-medium">
            Phần mềm quản trị nội bộ dành riêng cho đội ngũ ITBA.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
