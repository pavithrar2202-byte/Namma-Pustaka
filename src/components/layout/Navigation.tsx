import { motion } from "motion/react";
import { Link, useLocation } from "react-router-dom";
import { Home, Search, QrCode, User, BarChart3, BookOpen, LogOut, ShieldCheck, Award } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { cn } from "../../lib/utils";

export default function Navigation() {
  const { profile, logout } = useAuth();
  const location = useLocation();

  const isTeacher = profile?.role === "teacher";

  const studentLinks = [
    { name: "Home", icon: Home, path: "/student-dashboard" },
    { name: "Library", icon: Search, path: "/books" },
    { name: "Scan", icon: QrCode, path: "/scan" },
    { name: "Profile", icon: Award, path: "/profile" },
  ];

  const teacherLinks = [
    { name: "Panel", icon: BarChart3, path: "/teacher-dashboard" },
    { name: "Books", icon: BookOpen, path: "/books" },
    { name: "Scan", icon: QrCode, path: "/scan" },
    { name: "Registry", icon: User, path: "/students" },
  ];

  const links = isTeacher ? teacherLinks : studentLinks;

  return (
    <>
      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border-t border-slate-100 dark:border-slate-800 px-2 flex items-center justify-around md:hidden z-50">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          const Icon = link.icon;
          return (
            <Link 
              key={link.name} 
              to={link.path}
              className={cn(
                "flex-1 flex flex-col items-center justify-center gap-1 transition-all duration-300 min-w-0",
                isActive ? "text-brand-primary scale-105" : "text-slate-400 grayscale hover:grayscale-0"
              )}
            >
              <div className={cn(
                 "p-2 rounded-xl transition-all",
                 isActive ? "bg-brand-primary/10" : ""
              )}>
                 <Icon size={20} strokeWidth={isActive ? 3 : 2} />
              </div>
              <span className="text-[9px] font-black uppercase tracking-tight truncate w-full text-center px-1">
                {link.name}
              </span>
            </Link>
          );
        })}
        <button
          onClick={() => {
            logout();
            window.location.href = '/role-selection';
          }}
          className="flex-1 flex flex-col items-center justify-center gap-1 transition-all duration-300 min-w-0 text-red-400 grayscale hover:grayscale-0"
        >
          <div className="p-2 rounded-xl transition-all">
            <LogOut size={20} />
          </div>
          <span className="text-[9px] font-black uppercase tracking-tight truncate w-full text-center px-1">
            Logout
          </span>
        </button>
      </nav>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 transition-colors duration-500 relative z-40">
        <div className="flex-1 px-6 py-8 space-y-10">
           {/* Section Label */}
           <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-300 dark:text-slate-600 mb-6 px-4">Management</p>
              <div className="space-y-2">
                 {links.map((link) => {
                   const isActive = location.pathname === link.path;
                   const Icon = link.icon;
                   return (
                     <Link 
                       key={link.name} 
                       to={link.path}
                       className={cn(
                         "group flex items-center gap-4 px-5 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300",
                         isActive 
                           ? "bg-brand-primary text-white shadow-xl shadow-brand-primary/20" 
                           : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
                       )}
                     >
                       <Icon size={20} className={cn("transition-transform group-hover:scale-110", isActive ? "" : "text-slate-400 dark:text-slate-600 group-hover:text-brand-primary")} />
                       {link.name}
                       {isActive && (
                          <motion.div layoutId="nav-indicator" className="ml-auto w-1.5 h-1.5 bg-white rounded-full shadow-sm" />
                       )}
                     </Link>
                   );
                 })}
              </div>
           </div>

           {/* Organization Badge */}
           <div className="bg-slate-50 dark:bg-slate-800/40 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 relative overflow-hidden group">
              <div className="relative z-10">
                 <div className="flex items-center gap-2 mb-3">
                    <ShieldCheck size={14} className="text-brand-primary" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Affiliated</p>
                 </div>
                 <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Govt. School #102</p>
                 <p className="text-[10px] text-slate-400 mt-1">Archive ID: KA-402-B</p>
                 
                 <div className="mt-4 flex -space-x-2">
                    {[1,2,3].map(i => (
                       <div key={i} className="w-6 h-6 rounded-lg border-2 border-white dark:border-slate-800 bg-slate-200 overflow-hidden">
                          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=school${i}`} alt="" />
                       </div>
                    ))}
                    <div className="w-6 h-6 rounded-lg border-2 border-white dark:border-slate-800 bg-brand-primary text-white text-[8px] font-bold flex items-center justify-center">
                       +12
                    </div>
                 </div>
              </div>
              <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-brand-primary/5 rounded-full blur-xl group-hover:scale-125 transition-transform" />
           </div>
        </div>

        {/* Footer Meta */}
        <div className="p-8 border-t border-slate-100 dark:border-slate-800 space-y-6">
           <button
             onClick={() => {
               logout();
               window.location.href = '/role-selection';
             }}
             className="w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all duration-300 group"
           >
              <LogOut size={20} className="transition-transform group-hover:-translate-x-1" />
              Sign Out
           </button>

           <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-slate-300 dark:text-slate-600">
                 <span>Latency</span>
                 <span className="text-emerald-500">2ms</span>
              </div>
              <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                 <div className="h-full bg-emerald-500 w-full" />
              </div>
           </div>
        </div>
      </aside>
    </>
  );
}
