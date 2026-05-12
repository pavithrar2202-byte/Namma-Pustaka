import React from "react";
import { motion } from "motion/react";
import { UserRole } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { GraduationCap, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function RoleSelection() {
  const { setRole } = useAuth();
  const navigate = useNavigate();

  const handleSelect = async (role: UserRole) => {
    await setRole(role);
    navigate("/");
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-paper p-6 overflow-hidden relative">
      <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] bg-brand-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-3xl" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="z-10 text-center w-full max-w-lg"
      >
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Identify Yourself</h2>
        <p className="text-slate-500 mb-10">Choose your role to get started with Namma-Pustaka.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelect("teacher")}
            className="flex flex-col items-center gap-4 bg-white p-8 rounded-3xl shadow-xl border border-slate-100 group transition-all"
          >
            <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-all">
              <ShieldCheck size={32} />
            </div>
            <div>
              <h3 className="font-bold text-xl text-slate-800">Teacher</h3>
              <p className="text-slate-400 text-xs mt-1 uppercase tracking-widest font-bold">Manage Library</p>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelect("student")}
            className="flex flex-col items-center gap-4 bg-white p-8 rounded-3xl shadow-xl border border-slate-100 group transition-all"
          >
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all">
              <GraduationCap size={32} />
            </div>
            <div>
              <h3 className="font-bold text-xl text-slate-800">Student</h3>
              <p className="text-slate-400 text-xs mt-1 uppercase tracking-widest font-bold">Borrow & Read</p>
            </div>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
