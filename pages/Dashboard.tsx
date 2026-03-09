
import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { Users, DollarSign, Activity, UserCheck, ShieldAlert, Smartphone, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const data = [
  { name: 'Th2', revenue: 4000, users: 240, ccu: 150 },
  { name: 'Th3', revenue: 3000, users: 198, ccu: 180 },
  { name: 'Th4', revenue: 2000, users: 980, ccu: 220 },
  { name: 'Th5', revenue: 2780, users: 390, ccu: 250 },
  { name: 'Th6', revenue: 1890, users: 480, ccu: 200 },
  { name: 'Th7', revenue: 2390, users: 380, ccu: 210 },
  { name: 'CN', revenue: 3490, users: 430, ccu: 190 },
];

const StatCard = ({ title, value, subValue, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between">
    <div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
      <h3 className="text-3xl font-bold mt-2 text-slate-800 tracking-tight">{value}</h3>
      <p className={`text-xs mt-2 font-medium flex items-center ${subValue.startsWith('+') ? 'text-emerald-500' : 'text-rose-500'}`}>
        <span className="mr-1">{subValue}</span>
        <span className="text-slate-400 font-normal">vs tuần trước</span>
      </p>
    </div>
    <div className={`p-3.5 rounded-2xl ${color} text-white shadow-lg shadow-current/20`}>
      <Icon size={22} />
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-8 pb-10">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Trực tuyến (CCU)" value="256" subValue="+12%" icon={Activity} color="bg-blue-600" />
        <StatCard title="Doanh thu tháng" value="$12,840" subValue="+8%" icon={DollarSign} color="bg-emerald-600" />
        <StatCard title="Người dùng mới" value="1,248" subValue="+24%" icon={UserCheck} color="bg-indigo-600" />
        <StatCard title="Cảnh báo chia sẻ" value="14" subValue="+2%" icon={ShieldAlert} color="bg-rose-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-800">Doanh thu & CCU thực tế</h3>
            <div className="flex space-x-2">
              <span className="flex items-center text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">Revenue</span>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={4} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* System & Device Alerts */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Cảnh báo bảo mật</h3>
              <ShieldAlert size={18} className="text-rose-500" />
            </div>
            
            <div className="space-y-4">
              {[
                { name: 'Nguyễn Văn A', reason: 'Dùng 3 thiết bị đồng thời', time: '5 phút trước' },
                { name: 'Lê Văn C', reason: 'Đăng nhập từ IP lạ (China)', time: '1 giờ trước' },
                { name: 'Trần Thị B', reason: 'Gói Premium hết hạn', time: '3 giờ trước' }
              ].map((alert, i) => (
                <div key={i} className="flex items-start space-x-3 p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                  <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 shrink-0">
                    <ShieldAlert size={14} />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-xs font-bold text-slate-800 truncate">{alert.name}</p>
                    <p className="text-[10px] text-slate-500 font-medium">{alert.reason}</p>
                    <p className="text-[9px] text-slate-400 mt-1 uppercase font-bold tracking-tighter">{alert.time}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <Link to="/users" className="mt-6 flex items-center justify-center w-full py-2.5 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-100 transition-all group">
              Xem tất cả <ArrowRight size={14} className="ml-1.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl text-white shadow-xl shadow-blue-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-white/20 rounded-xl"><Smartphone size={20} /></div>
              <h3 className="text-sm font-bold uppercase tracking-widest">Tải thiết bị</h3>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase mb-1.5 opacity-80">
                  <span>Mobile Users</span>
                  <span>65%</span>
                </div>
                <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-white w-[65%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase mb-1.5 opacity-80">
                  <span>Desktop Users</span>
                  <span>35%</span>
                </div>
                <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-white w-[35%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
