
import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  CreditCard, 
  ShieldAlert, 
  Bell, 
  LogOut,
  Menu,
  Target,
  Settings,
  ChevronDown
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { SystemModule } from '../types';

interface LayoutProps {
  children: React.ReactNode;
}

interface MenuItem {
  name: string;
  icon: React.ElementType;
  path: string;
  module: SystemModule;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isUserMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, hasPermission } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems: MenuItem[] = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/', module: 'DASHBOARD' },
    { name: 'Ngân hàng câu hỏi', icon: BookOpen, path: '/questions', module: 'QUESTIONS' },
    { name: 'Người dùng', icon: Users, path: '/users', module: 'USERS' },
    { name: 'Cấu hình đề thi', icon: Target, path: '/exam-config', module: 'EXAM_CONFIG' },
    { name: 'Marketing & Tài chính', icon: CreditCard, path: '/marketing', module: 'MARKETING' },
    { name: 'Hệ thống', icon: ShieldAlert, path: '/system', module: 'SYSTEM' },
  ];

  const filteredMenuItems = menuItems.filter(item => hasPermission(item.module, 'VIEW'));

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className={`bg-slate-900 text-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} flex flex-col`}>
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && <span className="text-xl font-bold text-blue-400">ITBA Admin</span>}
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-slate-800 rounded transition-colors">
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 mt-4 overflow-y-auto">
          {filteredMenuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center p-4 hover:bg-slate-800 transition-all ${
                location.pathname === item.path ? 'bg-blue-600 border-r-4 border-white' : ''
              }`}
            >
              <item.icon size={20} className={isSidebarOpen ? 'mr-4' : 'mx-auto'} />
              {isSidebarOpen && <span className="text-sm font-medium">{item.name}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="flex items-center w-full p-2 hover:bg-red-500/10 rounded text-red-400 transition-colors"
          >
            <LogOut size={20} className={isSidebarOpen ? 'mr-4' : 'mx-auto'} />
            {isSidebarOpen && <span className="text-sm font-medium">Đăng xuất</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 z-20">
          <h2 className="text-xl font-semibold text-slate-800">
            {menuItems.find(i => i.path === location.pathname)?.name || 'Trang quản trị'}
          </h2>
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="relative">
              <button 
                onClick={() => setUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-3 border-l pl-4 hover:bg-slate-50 p-1 rounded-lg transition-colors"
              >
                <img src={user?.avatar} className="w-8 h-8 rounded-full border border-slate-200 object-cover" alt="Avatar" />
                <div className="text-sm text-left hidden sm:block">
                  <p className="font-bold text-slate-800 leading-none">{user?.name}</p>
                  <p className="text-blue-600 text-[10px] font-bold uppercase tracking-wider mt-1">{user?.role}</p>
                </div>
                <ChevronDown size={14} className={`text-slate-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isUserMenuOpen && (
                <>
                  <div className="fixed inset-0" onClick={() => setUserMenuOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl py-2 animate-in fade-in zoom-in-95 duration-200">
                    <Link 
                      to="/profile" 
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <Settings size={16} className="mr-2" /> Cài đặt tài khoản
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={16} className="mr-2" /> Đăng xuất
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
