import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, collection, query, where, getDocs, orderBy, updateDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { UserProfile, Transaction } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { 
  ChevronLeft, 
  MapPin, 
  Mail, 
  Phone, 
  Calendar, 
  Award, 
  Flame, 
  BookOpen, 
  Clock,
  History,
  TrendingUp,
  Star,
  Edit2,
  X,
  Save,
  User
} from "lucide-react";
import { motion } from "motion/react";
import toast from "react-hot-toast";

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile: currentUserProfile } = useAuth();
  const [student, setStudent] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    grade: "",
    section: ""
  });

  const isTeacher = currentUserProfile?.role === "teacher";

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      try {
        const studentRef = doc(db, "users", id);
        const studentSnap = await getDoc(studentRef);
        
        if (studentSnap.exists()) {
          const data = studentSnap.data() as UserProfile;
          setStudent({ uid: studentSnap.id, ...data } as UserProfile);
          setEditForm({
            name: data.name || "",
            phone: data.phone || "",
            grade: data.grade || "8th",
            section: data.section || "A"
          });
          
          // Fetch transactions
          const q = query(
            collection(db, "transactions"),
            where("studentId", "==", id),
            orderBy("issueDate", "desc")
          );
          const transSnap = await getDocs(q);
          setTransactions(transSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
        } else {
          toast.error("Student not found");
          navigate("/students");
        }
      } catch (err) {
        console.error(err);
        toast.error("Error loading student profile");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id, navigate]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setUpdating(true);
    try {
      const studentRef = doc(db, "users", id);
      await updateDoc(studentRef, {
        name: editForm.name,
        phone: editForm.phone,
        grade: editForm.grade,
        section: editForm.section
      }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `users/${id}`));
      
      setStudent(prev => prev ? { ...prev, ...editForm } : null);
      toast.success("Profile updated successfully");
      setIsEditModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update profile");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center font-serif italic text-2xl">Loading Profile...</div>;
  if (!student) return null;

  return (
    <Layout>
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-400 hover:text-brand-primary mb-8 transition-colors group"
      >
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        <span className="font-bold text-sm uppercase tracking-widest">Back to Registry</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Profile Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl text-center">
            <div className="w-32 h-32 mx-auto rounded-3xl overflow-hidden mb-6 ring-8 ring-slate-50 shadow-inner">
               <img src={student.profileImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&h=200&auto=format&fit=crop"} alt={student.name} className="w-full h-full object-cover" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-1">{student.name}</h2>
            <p className="text-brand-primary font-bold text-sm uppercase tracking-widest mb-6">
              Class {student.grade || "8th"} • Sec {student.section || "A"}
            </p>
            
            <div className="space-y-4 text-left border-t border-slate-50 pt-6">
               <div className="flex items-center gap-3 text-slate-500">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                     <Mail size={16} />
                  </div>
                  <span className="text-sm truncate">{student.email}</span>
               </div>
               <div className="flex items-center gap-3 text-slate-500">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                     <Phone size={16} />
                  </div>
                  <span className="text-sm">{student.phone || "+91 98765 43210"}</span>
               </div>
               <div className="flex items-center gap-3 text-slate-500">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                     <Calendar size={16} />
                  </div>
                  <span className="text-sm">Joined {new Date(student.createdAt?.toDate()).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
               </div>
            </div>

            <div className="mt-8 flex gap-2">
               <button className="flex-1 py-3 bg-brand-primary text-white rounded-xl font-bold text-sm active:scale-95 transition-all shadow-lg shadow-indigo-100">
                  Message
               </button>
               {isTeacher && (
                 <button 
                  onClick={() => setIsEditModalOpen(true)}
                  className="px-4 py-3 bg-white text-slate-600 rounded-xl active:scale-95 transition-all border border-slate-200 hover:bg-slate-50 flex items-center gap-2"
                 >
                    <Edit2 size={18} />
                    <span className="text-xs font-bold uppercase tracking-wider">Edit Profile</span>
                 </button>
               )}
               <button className="px-4 py-3 bg-slate-50 text-slate-400 rounded-xl active:scale-95 transition-all border border-slate-100">
                  <TrendingUp size={20} />
               </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-10">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard icon={<Flame className="text-orange-500" />} label="Streak" value={student.readingStreak || 0} unit="Days" />
            <StatCard icon={<Award className="text-brand-primary" />} label="Points" value={student.points || 0} unit="XP" />
            <StatCard icon={<BookOpen className="text-indigo-500" />} label="Total Books" value={transactions.length} unit="Read" />
            <StatCard icon={<Clock className="text-emerald-500" />} label="On Time" value="98%" unit="Rate" />
          </div>

          {/* Borrowing Timeline */}
          <section>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
               <History className="text-slate-400" size={24} />
               Borrowing History
               <span className="ml-auto bg-slate-100 px-3 py-1 rounded-full text-[10px] uppercase text-slate-500 font-bold">
                  {transactions.length} Total Records
               </span>
            </h3>
            
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden">
               <div className="hidden sm:grid grid-cols-12 gap-4 px-6 py-4 bg-slate-50 border-b border-slate-100">
                  <div className="col-span-5 text-[10px] uppercase font-bold tracking-widest text-slate-400">Book Details</div>
                  <div className="col-span-2 text-[10px] uppercase font-bold tracking-widest text-slate-400">Issued On</div>
                  <div className="col-span-2 text-[10px] uppercase font-bold tracking-widest text-slate-400">Due Date</div>
                  <div className="col-span-2 text-[10px] uppercase font-bold tracking-widest text-slate-400">Returned</div>
                  <div className="col-span-1 text-[10px] uppercase font-bold tracking-widest text-slate-400 text-right">Status</div>
               </div>

               <div className="divide-y divide-slate-50">
                  {transactions.length > 0 ? transactions.map(tr => (
                    <TimelineRow key={tr.id} tr={tr} />
                  )) : (
                    <div className="py-20 text-center">
                       <BookOpen size={48} className="mx-auto text-slate-100 mb-4" />
                       <p className="text-slate-300 italic">No borrowing records found for this student.</p>
                    </div>
                  )}
               </div>
            </div>
          </section>

          {/* Achievements */}
          <section>
             <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
               <Star className="text-slate-400" size={24} />
               Achievements
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
               <Badge icon={<Award size={32} />} title="Speed Reader" color="bg-orange-50 text-orange-500" />
               <Badge icon={<BookOpen size={32} />} title="Science Geek" color="bg-indigo-50 text-indigo-500" />
               <Badge icon={<Flame size={32} />} title="Unstoppable" color="bg-red-50 text-red-500" />
            </div>
          </section>
        </div>
      </div>

      <EditProfileModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        form={editForm}
        setForm={setEditForm}
        onSubmit={handleUpdateProfile}
        loading={updating}
      />
    </Layout>
  );
}

function EditProfileModal({ isOpen, onClose, form, setForm, onSubmit, loading }: any) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden"
      >
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Edit Profile</h2>
            <p className="text-slate-500 text-sm">Update student personal details.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="text" 
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
                placeholder="Student Name"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Grade / Class</label>
              <input 
                type="text" 
                required
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-4 focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
                placeholder="e.g. 8th"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Section</label>
              <input 
                type="text" 
                required
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-4 focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
                placeholder="e.g. A"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="tel" 
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
                placeholder="+91 XXXXX XXXXX"
              />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 py-4 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 py-4 bg-brand-primary text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? "Updating..." : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function StatCard({ icon, label, value, unit }: { icon: React.ReactNode, label: string, value: string | number, unit: string }) {
  return (
    <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-lg text-center">
      <div className="w-10 h-10 mx-auto rounded-xl bg-slate-50 flex items-center justify-center mb-3">
         {icon}
      </div>
      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">{label}</p>
      <h4 className="text-xl font-bold text-slate-900">{value} <span className="text-[10px] text-slate-400 font-normal">{unit}</span></h4>
    </div>
  );
}

function TimelineRow({ tr }: { tr: Transaction }) {
  const isOverdue = tr.status === 'issued' && tr.dueDate?.toDate() < new Date();
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 px-6 py-5 hover:bg-slate-50 transition-all items-center">
      {/* Book Info - Mobile header style */}
      <div className="col-span-12 sm:col-span-5 flex items-center gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
          tr.status === 'returned' ? 'bg-emerald-50 text-emerald-500' : 
          isOverdue ? 'bg-red-50 text-red-500 animate-pulse' : 'bg-indigo-50 text-indigo-500'
        }`}>
          <BookOpen size={20} />
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-slate-800 text-sm line-clamp-1">{tr.bookTitle}</h4>
          <div className="sm:hidden mt-1 inline-block px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-tighter bg-slate-100 text-slate-500 border border-slate-200">
             {tr.id.slice(-6)}
          </div>
        </div>
      </div>

      {/* Dates Grid for Mobile */}
      <div className="col-span-12 sm:col-span-6 grid grid-cols-3 gap-2 sm:contents">
        <div className="sm:col-span-2">
          <label className="sm:hidden block text-[8px] uppercase font-bold text-slate-400 mb-0.5">Issued</label>
          <span className="text-xs font-semibold text-slate-600">{tr.issueDate?.toDate().toLocaleDateString('en-IN')}</span>
        </div>
        
        <div className="sm:col-span-2">
          <label className="sm:hidden block text-[8px] uppercase font-bold text-slate-400 mb-0.5">Due</label>
          <span className={`text-xs font-semibold ${isOverdue ? 'text-red-500' : 'text-slate-600'}`}>
            {tr.dueDate?.toDate().toLocaleDateString('en-IN')}
          </span>
        </div>

        <div className="sm:col-span-2">
          <label className="sm:hidden block text-[8px] uppercase font-bold text-slate-400 mb-0.5">Returned</label>
          <span className="text-xs font-semibold text-slate-600">
            {tr.returnDate ? tr.returnDate.toDate().toLocaleDateString('en-IN') : '—'}
          </span>
        </div>
      </div>

      {/* Status Label */}
      <div className="col-span-12 sm:col-span-1 text-right">
        <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ${
          tr.status === 'returned' ? 'bg-emerald-100 text-emerald-700' :
          isOverdue ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-700'
        }`}>
          {isOverdue ? 'Overdue' : tr.status}
        </span>
      </div>
    </div>
  );
}

function Badge({ icon, title, color }: { icon: React.ReactNode, title: string, color: string }) {
  return (
    <div className={`${color} p-6 rounded-3xl text-center border-2 border-white shadow-xl`}>
       <div className="mb-3 flex justify-center">
          {icon}
       </div>
       <p className="font-bold text-sm tracking-tight">{title}</p>
    </div>
  );
}
