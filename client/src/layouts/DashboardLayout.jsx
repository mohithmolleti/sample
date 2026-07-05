import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Logo } from './MainLayout';
import api from '../services/api';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Settings,
  User,
  Bell,
  LogOut,
  Menu,
  X,
  FileText,
  Clock,
  Moon,
  Sun,
  PlusCircle,
  HelpCircle
} from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Fetch user notifications
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/dashboard/notifications');
        setNotifications(res.data);
        setUnreadCount(res.data.filter(n => !n.read).length);
      } catch (err) {
        console.error('Failed to load notifications:', err);
      }
    };
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // refresh every 30s
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/dashboard/notifications/${id}/read`);
      setNotifications(prev => 
        prev.map(n => n._id === id ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return null;

  const isAdmin = user.role === 'admin';

  // Navigation configurations
  const adminNavItems = [
    { name: 'Analytics Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Order Processing', path: '/admin/orders', icon: Package },
    { name: 'Client Database', path: '/admin/customers', icon: Users },
    { name: 'Product Catalog', path: '/admin/products', icon: ShoppingBag },
    { name: 'Quote Enquiries', path: '/admin/quotes', icon: FileText },
    { name: 'My Profile', path: '/admin/profile', icon: User },
  ];

  const customerNavItems = [
    { name: 'Overview Portal', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Place Print Order', path: '/dashboard/order/new', icon: PlusCircle },
    { name: 'Purchase History', path: '/dashboard/orders', icon: Package },
    { name: 'Quote Requests', path: '/dashboard/quotes', icon: FileText },
    { name: 'My Profile', path: '/dashboard/profile', icon: User },
  ];

  const navItems = isAdmin ? adminNavItems : customerNavItems;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Sidebar for Desktop */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-transform duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <Logo className="h-8 w-8" />
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X size={20} />
          </button>
        </div>

        {/* User Card */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40">
            <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/40 text-primary flex items-center justify-center font-bold text-lg select-none">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-semibold text-sm truncate dark:text-white">{user.name}</h4>
              <span className="text-xs text-slate-500 capitalize">{user.role} Account</span>
            </div>
          </div>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-slate-600 hover:text-primary dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Bottom actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl font-medium text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all duration-200"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main container */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        
        {/* Top Header bar */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              <Menu size={20} />
            </button>
            <h2 className="font-bold text-lg text-slate-800 dark:text-white hidden sm:block">
              {isAdmin ? 'PrintArcus Executive Suite' : 'Customer Workspace'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Dark Mode toggle */}
            <button 
              onClick={toggleDarkMode}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notification alert dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 relative transition-colors"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 max-h-[400px] overflow-y-auto rounded-2xl shadow-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <span className="font-bold text-sm dark:text-white">Recent Activities</span>
                    {unreadCount > 0 && <span className="text-xs text-slate-500 dark:text-slate-400">{unreadCount} unread</span>}
                  </div>
                  
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                      No notifications or activity logs yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-700">
                      {notifications.map((notif) => (
                        <div 
                          key={notif._id} 
                          onClick={() => handleMarkAsRead(notif._id)}
                          className={`p-3 text-xs cursor-pointer transition-colors ${!notif.read ? 'bg-primary-100/30 dark:bg-primary-900/10' : 'hover:bg-slate-50 dark:hover:bg-slate-700/40'}`}
                        >
                          <div className="flex justify-between items-start gap-2 mb-1">
                            <span className="font-bold text-slate-800 dark:text-white">{notif.title}</span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                              {new Date(notif.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{notif.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile trigger */}
            <div 
              onClick={() => navigate(isAdmin ? '/admin/profile' : '/dashboard/profile')}
              className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-sm cursor-pointer select-none hover:opacity-90 transition-opacity"
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Dashboard Main Workspace */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
