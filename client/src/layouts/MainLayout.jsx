import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Menu, X, Sun, Moon, LogOut, LayoutDashboard, Printer } from 'lucide-react';

// Premium Inline SVG Logo Component for PrintArcus
export const Logo = ({ className = "h-8" }) => (
  <div className="flex items-center gap-2 select-none">
    <svg className={className} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Drafting Compass Concept */}
      <circle cx="60" cy="60" r="54" stroke="currentColor" strokeWidth="2.5" strokeDasharray="6 4" className="text-primary-300 dark:text-slate-700" />
      <circle cx="60" cy="24" r="5" fill="currentColor" className="text-accent" />
      {/* Legs of compass forming A shape */}
      <path d="M60 24L30 96M60 24L90 96" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="text-primary-500 dark:text-primary-300" />
      {/* Compass adjuster bar */}
      <path d="M42 66H78" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-accent" />
      <circle cx="60" cy="66" r="3" fill="currentColor" className="text-accent" />
      {/* Arc curve forming base */}
      <path d="M26 90C45 106 75 106 94 90" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-accent" />
    </svg>
    <span className="font-poppins font-extrabold text-xl tracking-tight text-primary-500 dark:text-white flex items-center">
      PRINT<span className="text-accent">ARCUS</span>
    </span>
  </div>
);

const MainLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (anchorId) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/' + anchorId);
    } else {
      const element = document.getElementById(anchorId.replace('#', ''));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300 bg-[#F8FAFC] dark:bg-slate-950">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <Logo className="h-9 w-9" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 font-medium text-sm text-slate-600 dark:text-slate-300">
            <Link to="/services" className="hover:text-primary transition-colors">Services</Link>
            <button onClick={() => handleNavClick('#pricing')} className="hover:text-primary transition-colors">Pricing</button>
            <button onClick={() => handleNavClick('#how-it-works')} className="hover:text-primary transition-colors">How It Works</button>
            <button onClick={() => handleNavClick('#stats')} className="hover:text-primary transition-colors">Why Us</button>
            <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
          </nav>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={toggleDarkMode}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle Dark Mode"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user ? (
              <div className="flex items-center gap-3">
                <Link 
                  to={user.role === 'admin' ? '/admin' : '/dashboard'} 
                  className="btn-primary flex items-center gap-2 py-2 text-xs"
                >
                  <LayoutDashboard size={14} />
                  Dashboard
                </Link>
                <button 
                  onClick={logout}
                  className="p-2 text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-primary transition-colors">
                  Login
                </Link>
                <Link to="/register" className="btn-primary text-xs py-2">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="md:hidden flex items-center gap-3">
            <button 
              onClick={toggleDarkMode}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 dark:text-slate-300 rounded-xl"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-2 pb-6 flex flex-col gap-4 shadow-lg animate-in slide-in-from-top duration-200">
            <Link to="/services" onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-700 dark:text-slate-200 font-medium">Services</Link>
            <button onClick={() => handleNavClick('#pricing')} className="text-left py-2 text-slate-700 dark:text-slate-200 font-medium">Pricing</button>
            <button onClick={() => handleNavClick('#how-it-works')} className="text-left py-2 text-slate-700 dark:text-slate-200 font-medium">How It Works</button>
            <button onClick={() => handleNavClick('#stats')} className="text-left py-2 text-slate-700 dark:text-slate-200 font-medium">Why Us</button>
            <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-700 dark:text-slate-200 font-medium">Contact</Link>
            
            <hr className="border-slate-100 dark:border-slate-800" />
            
            {user ? (
              <div className="flex flex-col gap-3">
                <Link 
                  to={user.role === 'admin' ? '/admin' : '/dashboard'} 
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary text-center"
                >
                  Dashboard
                </Link>
                <button 
                  onClick={() => { setMobileMenuOpen(false); logout(); }}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-200 text-red-500 font-medium dark:border-red-950/30"
                >
                  <LogOut size={16} />
                  Log Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-center py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-200 font-medium">
                  Login
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="btn-primary text-center">
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="md:col-span-2">
            <Logo className="h-9 w-9 text-white" />
            <p className="mt-4 text-sm max-w-sm">
              PrintArcus is a premium cloud-based printing solutions provider offering industrial-grade design and custom print processing for startups, SMBs, and enterprise businesses.
            </p>
            <p className="mt-2 text-xs text-accent">
              From Concept to Creation • Customized Printing Solutions
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-4">Print Services</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/services" className="hover:text-white transition-colors">Business Stationery</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Marketing Collateral</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Customized Gifts</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Apparel & Merch</Link></li>
            </ul>
          </div>

          {/* Company Details */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-4">Contact Info</h3>
            <ul className="space-y-2 text-sm">
              <li className="text-slate-300">Srungavarapukota, Vizianagaram</li>
              <li>Andhra Pradesh, India - 535145</li>
              <li>Phone: +91 9014247180</li>
              <li>Email: printarcus@gmail.com</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between text-xs">
          <span>&copy; {new Date().getFullYear()} PrintArcus. All rights reserved.</span>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <a href="#" className="hover:text-white">Terms of Service</a>
            <a href="#" className="hover:text-white">Sitemap</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
