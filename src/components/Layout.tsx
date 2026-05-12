import Navigation from "./layout/Navigation";
import { motion, AnimatePresence } from "motion/react";
import { useLocation } from "react-router-dom";
import { Search, Globe, User, LogOut, Moon, Sun, Library } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import React, { useState } from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { profile, logout } = useAuth();
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  return (
    <div className={`min-h-screen w-full flex flex-col transition-colors duration-700 overflow-hidden ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Top Navigation Bar */}
      <nav className={`h-20 sticky top-0 shrink-0 z-50 backdrop-blur-2xl border-b transition-all duration-500 ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white/60 border-slate-200'}`}>
        <div className="max-w-[1600px] mx-auto h-full px-6 md:px-12 flex items-center justify-between">
          <div className="flex items-center gap-12">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-primary rounded-[0.9rem] flex items-center justify-center text-white shadow-xl shadow-brand-primary/20 hover:scale-110 active:scale-95 transition-all cursor-pointer">
                <Library size={24} />
              </div>
              <div className="hidden sm:flex flex-col">
                <h1 className={`font-serif italic text-xl leading-none transition-colors duration-500 ${isDark ? 'text-white' : 'text-slate-900'}`}>Namma Pustaka</h1>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mt-1">Library Intelligence</span>
              </div>
            </div>
            
            <div className="hidden lg:flex items-center relative group">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-primary transition-colors" size={18} />
               <input 
                 type="text" 
                 placeholder="Locate titles, authors, or IDs..." 
                 className={`w-[400px] h-12 pl-12 pr-6 rounded-[1rem] text-sm font-medium transition-all outline-none border focus:ring-4 ring-brand-primary/10 ${
                   isDark 
                    ? 'bg-slate-800/40 border-slate-700 text-slate-100 placeholder:text-slate-500 hover:bg-slate-800/60 focus:bg-slate-800' 
                    : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-primary'
                 }`}
               />
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Lang Utility */}
            <div className={`hidden sm:flex items-center p-1.5 rounded-2xl border transition-all duration-500 ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
               <button className={`px-3 py-1.5 rounded-[0.7rem] text-[10px] font-black uppercase tracking-widest transition-all ${isDark ? 'bg-slate-900 text-slate-400' : 'bg-white text-brand-primary shadow-sm'}`}>EN</button>
               <button className={`px-3 py-1.5 rounded-[0.7rem] text-[10px] font-black uppercase tracking-widest transition-all ${isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}>KN</button>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={toggleTheme}
                className={`w-12 h-12 rounded-[1rem] border flex items-center justify-center transition-all duration-500 active:scale-95 shadow-sm group ${
                  isDark 
                    ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-orange-400' 
                    : 'bg-white border-slate-200 text-slate-400 hover:text-brand-primary'
                }`}
                title="Toggle Theme"
              >
                {isDark ? <Sun size={20} className="group-hover:rotate-45 transition-transform" /> : <Moon size={20} />}
              </button>

              <div className="flex items-center gap-4 pl-6 border-l border-slate-200 dark:border-slate-800 ml-2 group relative">
                <div className="hidden md:flex flex-col items-end">
                   <p className={`text-sm font-bold leading-none ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>{profile?.name}</p>
                   <p className="text-[10px] font-black uppercase tracking-widest text-brand-primary mt-1">{profile?.role}</p>
                </div>
                <div className="w-12 h-12 rounded-[1rem] bg-slate-200 overflow-hidden border-2 border-white dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-none hover:scale-105 active:scale-95 transition-all">
                  <img src={profile?.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.uid}`} className="w-full h-full object-cover" alt="" />
                </div>

                {/* Logout Dropdown */}
                <div className="absolute right-0 top-full pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-[60]">
                  <div className={`p-2 rounded-2xl border shadow-2xl min-w-[160px] ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                    <button
                      onClick={() => {
                        logout();
                        window.location.href = '/role-selection';
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors text-slate-500 group/item"
                    >
                      <LogOut size={18} className="group-hover/item:rotate-12 transition-transform" />
                      <span className="text-sm font-bold">Logout Session</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        <Navigation />
        
        <main className="flex-1 overflow-auto p-6 md:p-12 no-scrollbar relative">
           <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-primary/5 blur-[150px] -z-10 rounded-full" />
           <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-brand-accent/5 blur-[100px] -z-10 rounded-full" />
           
           <div className="max-w-7xl mx-auto pb-24 md:pb-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Persistent Status Bar */}
      <footer className={`h-12 border-t px-12 items-center justify-between hidden md:flex transition-colors duration-500 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-lg shadow-emerald-500/50" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">System Nominal</span>
           </div>
           <div className="w-px h-4 bg-slate-100 dark:bg-slate-800" />
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Region: KA-01 Bangalore</span>
        </div>
        <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
           <a href="#" className="hover:text-brand-primary transition-colors">Privacy</a>
           <a href="#" className="hover:text-brand-primary transition-colors">Safety</a>
           <a href="#" className="hover:text-brand-primary transition-colors">v2.4.0</a>
        </div>
      </footer>
    </div>
  );
}
