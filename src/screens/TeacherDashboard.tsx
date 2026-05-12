import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { collection, query, limit, getDocs, where, getCountFromServer, orderBy, addDoc, serverTimestamp } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { Transaction, Book } from "../types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Library, BookUp, AlertCircle, Plus, QrCode, FileText, Bell, Users, Bookmark, Sparkles, TrendingUp, X, Save } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

export default function TeacherDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ totalBooks: 0, totalItems: 0, issuedBooks: 0, overdueBooks: 0, waitlistCount: 0 });
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [waitlist, setWaitlist] = useState<any[]>([]);
  const [popularBooks, setPopularBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    category: "Fiction",
    pages: 200,
    totalCopies: 5,
    coverImage: "",
    description: ""
  });

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "books"), {
        ...newBook,
        availableCopies: newBook.totalCopies,
        addedAt: serverTimestamp(),
        rating: 4.5,
        reviewCount: 0
      });
      toast.success("Book added to collection!");
      setIsAddModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error("Failed to add book");
    }
  };

  const fetchData = async () => {
    try {
      const booksRef = collection(db, "books");
      const transactionsRef = collection(db, "transactions");
      const reservationsRef = collection(db, "reservations");

      const [booksCount, booksSnap, reservationsSnap] = await Promise.all([
        getCountFromServer(booksRef),
        getDocs(query(booksRef, limit(100))),
        getDocs(query(reservationsRef, where("status", "==", "pending"), limit(5), orderBy("reservedAt", "desc")))
      ]);
      
      let totalItems = 0;
      booksSnap.docs.forEach(doc => {
        totalItems += (doc.data().totalCopies as number || 0);
      });

      const now = new Date();
      const issuedQuery = query(transactionsRef, where("status", "==", "issued"));
      const issuedSnap = await getDocs(issuedQuery);
      
      let issuedCount = 0;
      let overdueCount = 0;

      issuedSnap.docs.forEach(doc => {
        issuedCount++;
        const data = doc.data();
        if (data.dueDate && data.dueDate.toDate() < now) {
          overdueCount++;
        }
      });
      
      const transactionsSnap = await getDocs(query(transactionsRef, limit(5), orderBy("issueDate", "desc")));
      
      setStats({
        totalBooks: booksCount.data().count || 0,
        totalItems,
        issuedBooks: issuedCount,
        overdueBooks: overdueCount,
        waitlistCount: reservationsSnap.size
      });

      setRecentTransactions(transactionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
      setWaitlist(reservationsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      
      // Fetch popular books based on issue count (simulated with some existing logic or just random for now)
      setPopularBooks(booksSnap.docs.slice(0, 3).map(doc => ({ id: doc.id, ...doc.data() } as Book)));

    } catch (error) {
      console.error("Dashboard data fetching failed", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const chartData = [
    { name: "Mon", issued: 12 },
    { name: "Tue", issued: 19 },
    { name: "Wed", issued: 15 },
    { name: "Thu", issued: 22 },
    { name: "Fri", issued: 30 },
  ];

  return (
    <Layout>
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-serif italic tracking-tight text-slate-900 mb-2">Curator Dashboard</h2>
          <p className="text-slate-500 font-medium tracking-tight">System analysis for {profile?.name}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/students" className="px-6 py-3.5 bg-white border border-slate-200 rounded-[1.25rem] text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition-all flex items-center gap-2">
            <Users size={18} />
            Student Registry
          </Link>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="px-6 py-3.5 bg-brand-primary text-white rounded-[1.25rem] text-sm font-bold shadow-lg shadow-brand-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
          >
            <Plus size={18} />
            Ingest New Title
          </button>
        </div>
      </header>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
        <StatsCard 
          icon={<Library size={22} />} 
          label="Catalog Volume" 
          value={stats.totalBooks} 
          sub={`${stats.totalItems} Total Copies`} 
          color="bg-blue-50 text-blue-600"
        />
        <StatsCard 
          icon={<BookUp size={22} />} 
          label="Active Loans" 
          value={stats.issuedBooks} 
          sub="Current Circulation"
          color="bg-indigo-50 text-indigo-600"
        />
        <StatsCard 
          icon={<AlertCircle size={22} />} 
          label="Overdue Alerts" 
          value={stats.overdueBooks} 
          sub="Immediate Action"
          urgent={stats.overdueBooks > 0}
          color="bg-orange-50 text-orange-600"
        />
        <StatsCard 
          icon={<Bell size={22} />} 
          label="Wishlist Queue" 
          value={stats.waitlistCount} 
          sub="Student Requests"
          color="bg-brand-accent/10 text-brand-accent"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Main Feed */}
        <div className="lg:col-span-8 space-y-8">
           {/* Chart Section */}
           <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-100/50">
              <div className="flex items-center justify-between mb-8">
                 <div>
                    <h3 className="text-xl font-bold text-slate-800">Reading Velocity</h3>
                    <p className="text-slate-400 text-xs font-medium uppercase tracking-widest mt-1">Activity over the last 5 days</p>
                 </div>
                 <div className="flex gap-2">
                    <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-600 text-[10px] font-black rounded-lg uppercase tracking-wider">
                       <TrendingUp size={12} />
                       +12% Trend
                    </span>
                 </div>
              </div>
              <div className="h-64">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                       <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                        dy={10}
                       />
                       <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }} />
                       <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        cursor={{ fill: '#f8fafc' }}
                       />
                       <Bar dataKey="issued" radius={[6, 6, 0, 0]} barSize={40}>
                         {chartData.map((_, index) => (
                           <Cell key={index} fill={index === 4 ? '#6366f1' : '#e2e8f0'} />
                         ))}
                       </Bar>
                    </BarChart>
                 </ResponsiveContainer>
              </div>
           </div>

           {/* Recent Transactions */}
           <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden shadow-slate-100/50">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-800 italic">Recent Journal</h3>
                <Link to="/transactions" className="text-brand-primary text-xs font-black uppercase tracking-widest hover:underline">Full Log</Link>
              </div>
              <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50/50 text-slate-300 uppercase text-[9px] font-black tracking-[0.2em]">
                    <tr>
                      <th className="px-8 py-5">Publication</th>
                      <th className="px-8 py-5">Member</th>
                      <th className="px-8 py-5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {loading ? Array(3).fill(0).map((_, i) => (
                       <tr key={i} className="animate-pulse">
                          <td colSpan={3} className="px-8 py-6 bg-slate-50/20"></td>
                       </tr>
                    )) : recentTransactions.map((tr) => {
                      const isOverdue = tr.status === "issued" && tr.dueDate?.toDate() < new Date();
                      return (
                        <tr key={tr.id} className={cn(
                          "group transition-colors",
                          isOverdue ? "bg-red-50/40 hover:bg-red-50/60" : "hover:bg-slate-50/50"
                        )}>
                          <td className="px-8 py-6">
                             <div className="flex items-center gap-4">
                               <div className={cn(
                                 "w-10 h-14 rounded-lg shadow-sm shrink-0 border transition-colors",
                                 isOverdue ? "bg-red-100 border-red-200" : "bg-slate-100 border-slate-200"
                               )} />
                               <div className="flex flex-col">
                                 <span className={cn(
                                   "text-sm font-bold line-clamp-1",
                                   isOverdue ? "text-red-900" : "text-slate-700"
                                 )}>{tr.bookTitle}</span>
                                 {isOverdue && (
                                   <span className="text-[10px] font-black text-red-500 uppercase tracking-widest mt-0.5">Overdue</span>
                                 )}
                               </div>
                             </div>
                          </td>
                          <td className="px-8 py-6">
                             <Link to={`/students/${tr.studentId}`} className="text-sm text-slate-500 font-bold hover:text-brand-primary transition-colors flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
                                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${tr.studentId}`} alt="" />
                                </div>
                                {tr.studentName}
                             </Link>
                          </td>
                          <td className="px-8 py-6">
                             <span className={cn(
                               "px-3 py-1.5 text-[9px] font-black rounded-xl uppercase tracking-widest border flex items-center gap-1.5 w-fit",
                               tr.status === "returned" 
                                ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                                : isOverdue 
                                  ? "bg-red-600 text-white border-red-600 shadow-lg shadow-red-200"
                                  : "bg-brand-primary/10 text-brand-primary border-brand-primary/10"
                             )}>
                               {isOverdue && <AlertCircle size={10} strokeWidth={3} />}
                               {isOverdue ? "OVERDUE" : tr.status}
                             </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
           </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-8">
           {/* Quick Access */}
           <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-brand-primary/20 rounded-full blur-[100px] group-hover:scale-125 transition-transform duration-[3s]" />
              <div className="relative z-10">
                 <h3 className="text-xl font-bold mb-2">Swift Operations</h3>
                 <p className="text-slate-400 text-xs mb-8 italic">Instant triggers for manual library overrides.</p>
                 
                 <div className="grid grid-cols-2 gap-4">
                    <DashboardAction icon={<QrCode size={18} />} label="Scanner" path="/scan" />
                    <DashboardAction icon={<Bell size={18} />} label="Reminders" path="#" color="bg-orange-500" />
                    <DashboardAction icon={<Bookmark size={18} />} label="Reserved" path="#" color="bg-brand-accent" />
                    <DashboardAction icon={<FileText size={18} />} label="Records" path="#" color="bg-slate-700" />
                 </div>
              </div>
           </div>

           {/* Popular Works */}
           <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-100/50">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                 <Sparkles size={20} className="text-yellow-400" />
                 Trending Literature
              </h3>
              <div className="space-y-6">
                 {popularBooks.map(book => (
                    <div key={book.id} className="flex gap-4 group cursor-pointer">
                       <div className="w-14 h-20 rounded-xl overflow-hidden shadow-md flex-shrink-0 border border-slate-100">
                          <img src={book.coverImage} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                       </div>
                       <div className="flex flex-col justify-center overflow-hidden">
                          <h4 className="text-sm font-bold text-slate-700 truncate group-hover:text-brand-primary transition-colors">{book.title}</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{book.author}</p>
                          <div className="mt-2 flex items-center gap-1">
                             <div className="h-1 w-24 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-brand-primary rounded-full" style={{ width: '80%' }} />
                             </div>
                             <span className="text-[10px] font-black text-slate-300">Pop</span>
                          </div>
                       </div>
                    </div>
                 ))}
              </div>
           </div>

           {/* Waitlist Section */}
           {waitlist.length > 0 && (
             <div className="bg-orange-50/50 rounded-[2.5rem] p-8 border border-orange-100">
                <h3 className="text-lg font-bold text-orange-900 mb-6 flex items-center gap-2">
                   <Bell size={20} className="text-orange-500" />
                   Pending Demands
                </h3>
                <div className="space-y-4">
                   {waitlist.map(res => (
                      <div key={res.id} className="p-4 bg-white rounded-2xl border border-orange-100 shadow-sm flex items-center justify-between">
                         <div className="overflow-hidden">
                            <p className="text-xs font-black text-slate-900 truncate">{res.bookTitle}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{res.studentName}</p>
                         </div>
                         <button className="p-2 bg-orange-100 text-orange-600 rounded-xl hover:bg-orange-600 hover:text-white transition-all">
                            <Plus size={16} />
                         </button>
                      </div>
                   ))}
                </div>
             </div>
           )}
        </div>
      </div>

      {/* Reusable Modals */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[3rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                 <h3 className="text-2xl font-bold">New Catalog Entry</h3>
                 <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-white rounded-full text-slate-400 border border-transparent hover:border-slate-100">
                    <X size={24} />
                 </button>
              </div>
              <form onSubmit={handleAddBook} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
                  <input 
                    type="text" 
                    required
                    value={newBook.title}
                    onChange={e => setNewBook({...newBook, title: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-100 py-4 px-6 rounded-2xl outline-none focus:ring-2 ring-brand-primary/10 transition-all font-semibold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Author</label>
                      <input 
                        type="text" 
                        required
                        value={newBook.author}
                        onChange={e => setNewBook({...newBook, author: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 py-4 px-6 rounded-2xl outline-none font-semibold"
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Archive Dept</label>
                      <select 
                        value={newBook.category}
                        onChange={e => setNewBook({...newBook, category: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 py-4 px-6 rounded-2xl outline-none font-bold text-slate-600 appearance-none"
                      >
                         <option>Fiction</option>
                         <option>Science</option>
                         <option>History</option>
                         <option>Literature</option>
                      </select>
                   </div>
                </div>
                <button 
                  type="submit"
                  className="w-full py-5 bg-brand-primary text-white rounded-2xl font-bold shadow-xl shadow-brand-primary/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                >
                  <Save size={20} />
                  Archive Entry
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

function StatsCard({ icon, label, value, sub, urgent = false, color }: any) {
  return (
    <div className={cn(
      "bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/30 flex flex-col items-center text-center group active:scale-95 transition-all cursor-pointer",
      urgent && "ring-2 ring-orange-200 bg-orange-50/20"
    )}>
      <div className={cn(
        "w-16 h-16 rounded-[1.25rem] flex items-center justify-center mb-6 shadow-inner group-hover:scale-110 transition-transform duration-500",
        color
      )}>
        {icon}
      </div>
      <div>
        <h4 className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] mb-2">{label}</h4>
        <div className="flex flex-col items-center">
          <span className="text-4xl font-black text-slate-900 tracking-tight mb-2">{value}</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{sub}</span>
        </div>
      </div>
    </div>
  );
}

function DashboardAction({ icon, label, path, color = "bg-brand-primary" }: any) {
   return (
      <Link to={path} className="flex flex-col items-center gap-3 group">
         <div className={cn(
            "w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg transition-all group-hover:scale-110 group-active:scale-90",
            color
         )}>
            {icon}
         </div>
         <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-white transition-colors">{label}</span>
      </Link>
   );
}

function StatCard({ icon, label, value, sub, urgent = false }: any) {
  return (
    <div className={cn(
      "bg-white p-6 rounded-3xl shadow-sm border border-gray-50 flex items-center gap-6 card-hover",
      urgent && "ring-2 ring-red-100 bg-red-50/10"
    )}>
      <div className={cn(
        "w-14 h-14 rounded-2xl flex items-center justify-center bg-paper shadow-inner",
        urgent && "bg-red-50"
      )}>
        {icon}
      </div>
      <div>
        <h4 className="text-[10px] text-gray-400 uppercase font-bold tracking-[0.15em] mb-1">{label}</h4>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-serif font-bold italic">{value}</span>
          <span className="text-[10px] text-gray-400 font-medium">{sub}</span>
        </div>
      </div>
    </div>
  );
}
