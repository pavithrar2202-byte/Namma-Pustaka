import Layout from "../components/Layout";
import { useAuth } from "../contexts/AuthContext";
import { motion } from "motion/react";
import { Settings, LogOut, Award, Flame, BookOpen, Clock, Heart, Shield } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "../lib/utils";

export default function Profile() {
  const { profile, user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      logout();
      window.location.href = '/role-selection';
      toast.success("Session reset successfully");
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  const ACHIEVEMENTS = [
    { title: "First Borrow", icon: "📚", unlocked: true },
    { title: "7-Day Streak", icon: "🔥", unlocked: true },
    { title: "Review Master", icon: "⭐", unlocked: false },
    { title: "Top Reader", icon: "👑", unlocked: false },
  ];

  return (
    <Layout>
      <header className="mb-12 flex items-center justify-between">
        <h1 className="text-4xl italic">Your Sanctuary</h1>
        <div className="flex gap-2">
          <button className="p-3 bg-white rounded-xl shadow-sm border border-gray-100 card-hover text-gray-500">
            <Settings size={20} />
          </button>
          <button 
            onClick={handleLogout}
            className="p-3 bg-red-100 rounded-xl shadow-sm border border-red-50 card-hover text-red-600"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* User Badge */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-brand-primary/5 border border-gray-100 flex flex-col items-center text-center relative overflow-hidden">
             {/* Decor */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/5 rounded-full -mr-16 -mt-16" />
             
             <div className="relative mb-6">
                <img 
                  src={profile?.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.uid}`} 
                  className="w-32 h-32 rounded-full border-8 border-paper shadow-inner"
                  alt="Avatar"
                />
                <div className="absolute bottom-0 right-0 p-2 bg-brand-accent text-white rounded-full border-4 border-white">
                  <Award size={16} />
                </div>
             </div>

             <h2 className="text-3xl italic mb-1">{profile?.name}</h2>
             <p className="text-gray-400 font-medium mb-6">{profile?.email}</p>

             <div className="w-full flex items-center justify-around border-t border-gray-50 pt-8 mt-2">
                <div className="text-center">
                   <p className="text-2xl font-serif italic mb-0.5">{profile?.points || 0}</p>
                   <p className="text-[10px] uppercase tracking-tighter text-gray-400 font-bold">Total Points</p>
                </div>
                <div className="h-8 w-px bg-gray-100" />
                <div className="text-center">
                   <p className="text-2xl font-serif italic mb-0.5">{profile?.readingStreak || 0}</p>
                   <p className="text-[10px] uppercase tracking-tighter text-gray-400 font-bold">Day Streak</p>
                </div>
             </div>
          </div>

          {profile?.role === "teacher" && (
            <div className="p-6 bg-brand-primary text-white rounded-3xl flex items-center gap-4">
               <div className="p-3 bg-white/10 rounded-2xl">
                  <Shield size={24} className="text-brand-accent" />
               </div>
               <div>
                  <h4 className="font-bold text-sm">Librarian Account</h4>
                  <p className="text-xs text-gray-400">Full administrative access enabled</p>
               </div>
            </div>
          )}
        </div>

        {/* Details & History */}
        <div className="lg:col-span-2 space-y-12">
           <section>
              <h3 className="text-2xl italic mb-6">Achievements</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                 {ACHIEVEMENTS.map((acc, index) => (
                    <div key={index} className={cn(
                      "bg-white p-6 rounded-3xl border border-gray-100 flex flex-col items-center gap-3 transition-opacity",
                      !acc.unlocked && "opacity-40 grayscale"
                    )}>
                       <span className="text-3xl">{acc.icon}</span>
                       <span className="text-[10px] font-bold text-center uppercase tracking-tight">{acc.title}</span>
                    </div>
                 ))}
              </div>
           </section>

           <section>
              <h3 className="text-2xl italic mb-6">Recently Read</h3>
              <div className="space-y-4">
                 {[1, 2].map((item) => (
                    <div key={item} className="bg-white p-5 rounded-3xl border border-gray-50 flex items-center gap-6 group hover:shadow-lg transition-all cursor-pointer">
                       <div className="w-16 h-20 bg-gray-200 rounded-xl overflow-hidden shrink-0">
                          <img src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=200" className="w-full h-full object-cover" />
                       </div>
                       <div className="flex-1 min-w-0">
                          <h4 className="font-bold mb-1 group-hover:text-brand-accent transition-colors">Sample Book {item}</h4>
                          <p className="text-xs text-gray-400 italic font-serif">by Author Name</p>
                       </div>
                       <div className="hidden sm:flex flex-col items-end gap-1">
                          <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                             <Clock size={12} /> Returned
                          </div>
                          <p className="text-[10px] text-gray-300 font-medium">May 10, 2026</p>
                       </div>
                    </div>
                 ))}
              </div>
              <button className="w-full mt-8 py-4 text-sm font-bold text-brand-secondary border-2 border-dashed border-gray-100 rounded-2xl hover:border-brand-accent hover:text-brand-accent transition-all">
                 Browse My Full History
              </button>
           </section>
        </div>
      </div>
    </Layout>
  );
}
