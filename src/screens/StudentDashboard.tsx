import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useAuth } from "../contexts/AuthContext";
import { collection, query, limit, getDocs, orderBy, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Book, Transaction } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Search, Flame, Award, BookOpen, ChevronRight, Clock, Bookmark, Sparkles, History, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../lib/utils";

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [newBooks, setNewBooks] = useState<Book[]>([]);
  const [myTransactions, setMyTransactions] = useState<Transaction[]>([]);
  const [myReservations, setMyReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!profile?.uid) return;
      try {
        // New books
        const nq = query(collection(db, "books"), limit(8), orderBy("addedAt", "desc"));
        const nSnapshot = await getDocs(nq);
        setNewBooks(nSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book)));

        // My transactions (active & history)
        const tq = query(
          collection(db, "transactions"), 
          where("studentId", "==", profile.uid),
          orderBy("status", "desc"), // "issued" comes after "returned" alphabetically, but we filter in code
          orderBy("issueDate", "desc")
        );
        const tSnapshot = await getDocs(tq);
        setMyTransactions(tSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));

        // My reservations
        const rq = query(
          collection(db, "reservations"),
          where("studentId", "==", profile.uid),
          where("status", "==", "pending")
        );
        const rSnapshot = await getDocs(rq);
        setMyReservations(rSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));

      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [profile?.uid]);

  const activeLoans = myTransactions.filter(t => t.status === "issued");
  const history = myTransactions.filter(t => t.status === "returned").slice(0, 3);

  return (
    <Layout>
      <header className="mb-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-serif italic tracking-tight text-slate-900">
              Pranam, {profile?.name.split(' ')[0]}!
            </h1>
            <p className="text-slate-500 font-medium font-sans">Continue your intellectual journey.</p>
          </div>
          <div className="flex gap-4">
            <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
              <StatBadge 
                icon={<Flame size={16} className="text-orange-500 fill-orange-500" />} 
                label={`${profile?.readingStreak || 0} Day Streak`} 
                highlight="bg-orange-50"
              />
            </motion.div>
            <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
              <StatBadge 
                icon={<Award size={16} className="text-brand-primary" />} 
                label={`${profile?.points || 0} Points`} 
                highlight="bg-indigo-50"
              />
            </motion.div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Section: Active Reading */}
        <div className="lg:col-span-8 space-y-12">
          {/* Active Loans */}
          <section>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                <div className="w-8 h-8 bg-brand-primary/10 rounded-xl flex items-center justify-center">
                  <BookOpen size={18} className="text-brand-primary" />
                </div>
                Currently Reading
              </h3>
              {activeLoans.length > 0 && (
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  {activeLoans.length} Book{activeLoans.length !== 1 ? 's' : ''} Issued
                </span>
              )}
            </div>

            {activeLoans.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeLoans.map((tr) => (
                  <BorrowedCard key={tr.id} tr={tr} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-[2rem] p-10 text-center border-2 border-dashed border-slate-100 group hover:border-brand-primary/30 transition-colors">
                <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <BookOpen size={32} className="text-slate-200 group-hover:text-brand-primary/40" />
                </div>
                <p className="text-slate-400 font-medium italic">No books in circulation. Ready for a new story?</p>
                <Link to="/books" className="inline-block mt-6 px-6 py-2 bg-brand-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-brand-primary/20 active:scale-95 transition-all">
                  Browse Catalog
                </Link>
              </div>
            )}
          </section>

          {/* New Arrivals */}
          <section>
             <div className="flex justify-between items-center mb-8">
               <h3 className="text-2xl font-bold text-slate-800">New Collections</h3>
               <Link to="/books" className="text-brand-primary text-xs font-black uppercase tracking-widest hover:underline flex items-center gap-2">
                 View Archive <ArrowRight size={14} />
               </Link>
             </div>
             <div className="flex gap-6 overflow-x-auto pb-8 -mx-4 px-4 no-scrollbar">
                {loading ? (
                   Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
                ) : newBooks.map((book) => (
                   <BookEntry key={book.id} book={book} />
                ))}
             </div>
          </section>
        </div>

        {/* Right Section: Activity & Waitlist */}
        <div className="lg:col-span-4 space-y-10">
           {/* Waitlist */}
           {myReservations.length > 0 && (
             <div className="bg-brand-accent/5 rounded-[2.5rem] p-8 border border-brand-accent/10">
                <h3 className="text-lg font-bold text-brand-dark mb-6 flex items-center gap-3">
                   <Bookmark size={20} className="text-brand-accent" />
                   Waitlist Queue
                </h3>
                <div className="space-y-4">
                   {myReservations.map(res => (
                      <Link to={`/books/${res.bookId}`} key={res.id} className="p-4 bg-white rounded-2xl border border-brand-accent/20 shadow-sm flex items-center gap-4 group hover:border-brand-accent transition-all">
                         <div className="w-10 h-14 bg-slate-50 flex-shrink-0 rounded-lg overflow-hidden border border-slate-100">
                            <img src={res.bookId === 'placeholder' ? '' : `https://images.unsplash.com/photo-1543004471-2406836cd88f?q=80&w=300`} className="w-full h-full object-cover" alt="" />
                         </div>
                         <div className="overflow-hidden">
                            <p className="text-sm font-bold text-slate-800 truncate">{res.bookTitle}</p>
                            <div className="flex items-center gap-1.5 mt-1">
                               <Clock size={12} className="text-brand-accent" />
                               <span className="text-[10px] font-black uppercase text-brand-accent tracking-widest">Awaiting stock</span>
                            </div>
                         </div>
                      </Link>
                   ))}
                </div>
             </div>
           )}

           {/* Reading Rewards */}
           <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700">
                 <Award size={80} />
              </div>
              <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] mb-2">Tier: Scholar</p>
              <h3 className="text-2xl font-bold mb-4 italic">Next Reward: Silver Bookworm</h3>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-4">
                 <div className="h-full bg-brand-primary w-2/3" />
              </div>
              <p className="text-slate-400 text-xs font-medium">120 more points to reach the next milestone.</p>
           </div>

           {/* History */}
           {history.length > 0 && (
             <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-100/50">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-3">
                   <History size={20} className="text-slate-400" />
                   Recently Returned
                </h3>
                <div className="space-y-6">
                   {history.map(tr => (
                      <div key={tr.id} className="flex gap-4">
                         <div className="w-10 h-14 bg-slate-50 flex-shrink-0 rounded-lg border border-slate-50 flex items-center justify-center">
                            <BookOpen size={16} className="text-slate-300" />
                         </div>
                         <div>
                            <h4 className="text-sm font-bold text-slate-700 line-clamp-1">{tr.bookTitle}</h4>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                               Returned on {new Date(tr.returnDate?.toDate()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </p>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
           )}
        </div>
      </div>
    </Layout>
  );
}

function StatBadge({ icon, label, highlight }: any) {
  return (
    <div className={cn(
      "flex items-center gap-3 px-5 py-3 rounded-2xl border border-slate-100 shadow-sm text-xs font-bold tracking-tight text-slate-700",
      highlight
    )}>
      {icon}
      {label}
    </div>
  );
}

function BorrowedCard({ tr }: { tr: Transaction }) {
  const isOverdue = tr.dueDate.toDate() < new Date();
  
  return (
    <Link 
      to={`/books/${tr.bookId}`}
      className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/50 flex gap-6 group hover:border-brand-primary transition-all active:scale-[0.98]"
    >
      <div className="w-24 h-32 bg-slate-50 rounded-2xl flex-shrink-0 overflow-hidden shadow-lg border border-slate-100">
         <img src={`https://images.unsplash.com/photo-1543004471-2406836cd88f?q=80&w=300`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
      </div>
      <div className="flex flex-col justify-between py-2 overflow-hidden">
        <div>
          <h4 className="font-bold text-slate-800 line-clamp-2 leading-tight mb-2 group-hover:text-brand-primary transition-colors text-lg italic">{tr.bookTitle}</h4>
        </div>
        <div className={cn(
           "flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl self-start border",
           isOverdue ? "bg-red-50 text-red-600 border-red-100" : "bg-indigo-50 text-indigo-600 border-indigo-100"
        )}>
           <Clock size={12} strokeWidth={3} />
           {isOverdue ? "OVERDUE" : `DUE ${new Date(tr.dueDate.toDate()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
        </div>
      </div>
    </Link>
  );
}

function BookEntry({ book }: { book: Book }) {
  return (
    <Link to={`/books/${book.id}`} className="flex-shrink-0 w-48 group">
      <div className="relative aspect-[3/4.2] rounded-[1.8rem] overflow-hidden shadow-2xl card-hover mb-5">
        <img 
          src={book.coverImage || "https://images.unsplash.com/photo-1543004471-2406836cd88f?q=80&w=300"} 
          alt={book.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-6">
           <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] mb-1">{book.category}</span>
           <h4 className="text-white text-sm font-bold truncate leading-none">View Details</h4>
        </div>
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-xl border border-white opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
           <Sparkles size={16} className="text-yellow-500" />
        </div>
      </div>
      <h3 className="font-bold text-base text-slate-800 line-clamp-1 group-hover:text-brand-primary transition-colors italic tracking-tight">{book.title}</h3>
      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.1em] mt-1">{book.author}</p>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="flex-shrink-0 w-48">
      <div className="aspect-[3/4.2] bg-slate-100 rounded-[1.8rem] animate-pulse mb-5" />
      <div className="h-5 w-3/4 bg-slate-100 rounded-lg animate-pulse mb-2" />
      <div className="h-3 w-1/2 bg-slate-100 rounded-lg animate-pulse" />
    </div>
  );
}
