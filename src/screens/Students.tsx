import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { collection, query, getDocs, orderBy, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { UserProfile } from "../types";
import { Search, User, Award, BookOpen, Flame, ChevronRight, Filter } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

export default function Students() {
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchStudents() {
      try {
        const q = query(collection(db, "users"), where("role", "==", "student"));
        const snapshot = await getDocs(q);
        setStudents(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as unknown as UserProfile)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout>
      <header className="mb-12">
        <h1 className="text-4xl italic mb-2">Student Registry</h1>
        <p className="text-gray-500">Monitor reading progress and award points to students.</p>
      </header>

      <div className="flex flex-col md:flex-row gap-4 mb-10">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search students by name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input pl-12 py-4"
          />
        </div>
        <button className="flex items-center justify-center gap-2 px-6 py-4 bg-white border border-gray-100 rounded-2xl font-bold text-gray-400 shadow-sm">
          <Filter size={18} />
          Sort by Rank
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="h-48 bg-gray-100 rounded-3xl animate-pulse" />
          ))
        ) : filteredStudents.length > 0 ? (
          filteredStudents.map((student) => (
            <StudentCard key={student.uid} student={student} />
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-slate-100">
             <User size={48} className="mx-auto text-slate-200 mb-4" />
             <p className="text-slate-400 italic">No students matching your search.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}

function StudentCard({ student }: { student: UserProfile }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl hover:border-brand-primary transition-all group"
    >
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 ring-4 ring-slate-50 shadow-sm flex-shrink-0">
           <img src={student.profileImage} alt={student.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-slate-900 truncate group-hover:text-brand-primary transition-colors">{student.name}</h3>
          <p className="text-xs text-slate-400 truncate uppercase tracking-widest font-bold">Class {student.grade || "8th"} • Sec {student.section || "A"}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 py-4 border-y border-slate-50 items-center justify-center">
         <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-orange-500 mb-1">
               <Flame size={14} />
               <span className="text-sm font-bold">{student.readingStreak}</span>
            </div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Streak</span>
         </div>
         <div className="text-center border-x border-slate-50">
            <div className="flex items-center justify-center gap-1 text-brand-primary mb-1">
               <Award size={14} />
               <span className="text-sm font-bold">{student.points}</span>
            </div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Points</span>
         </div>
         <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-indigo-500 mb-1">
               <BookOpen size={14} />
               <span className="text-sm font-bold">4</span>
            </div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Borrowed</span>
         </div>
      </div>

      <Link 
        to={`/students/${student.uid}`}
        className="w-full mt-6 py-2.5 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-brand-primary hover:text-white transition-all active:scale-95"
      >
         View Details
         <ChevronRight size={14} />
      </Link>
    </motion.div>
  );
}
