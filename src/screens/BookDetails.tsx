import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc, collection, addDoc, serverTimestamp, increment, query, where, getDocs, deleteDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";
import { Book, Review } from "../types";
import { addDays } from "date-fns";
import { 
  ChevronLeft, 
  Share2, 
  Heart, 
  BookOpen, 
  Star, 
  Clock, 
  User, 
  QrCode, 
  Edit2, 
  Trash2, 
  X, 
  Save, 
  Plus, 
  Minus,
  Bell,
  CheckCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import { cn } from "../lib/utils";

export default function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(false);
  const [isBorrowed, setIsBorrowed] = useState(false);
  const [isReserved, setIsReserved] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<any>(null);

  const isTeacher = profile?.role === "teacher";

  useEffect(() => {
    async function fetchBook() {
      if (!id) return;
      const docRef = doc(db, "books", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const bookData = { id: docSnap.id, ...docSnap.data() } as Book;
        setBook(bookData);
        setEditForm(bookData);
        
        if (profile) {
          // Check if already borrowed
          const q = query(
            collection(db, "transactions"), 
            where("studentId", "==", profile.uid),
            where("bookId", "==", id),
            where("status", "==", "issued")
          );
          const snap = await getDocs(q);
          setIsBorrowed(!snap.empty);

          // Check if reserved
          const resQ = query(
            collection(db, "reservations"),
            where("studentId", "==", profile.uid),
            where("bookId", "==", id),
            where("status", "==", "pending")
          );
          const resSnap = await getDocs(resQ);
          setIsReserved(!resSnap.empty);
        }
      } else {
        toast.error("Book not found");
        navigate("/books");
      }
      setLoading(false);
    }
    fetchBook();
  }, [id, profile, navigate]);

  const handleBorrow = async () => {
    if (!profile || !book) return;
    if (book.availableCopies <= 0) {
      handleReserve();
      return;
    }
    
    setBorrowing(true);
    try {
      await addDoc(collection(db, "transactions"), {
        studentId: profile.uid,
        studentName: profile.name,
        bookId: book.id,
        bookTitle: book.title,
        status: "issued",
        issueDate: serverTimestamp(),
        dueDate: addDays(new Date(), 14)
      }).catch(e => handleFirestoreError(e, OperationType.CREATE, "transactions"));

      await updateDoc(doc(db, "books", book.id), {
        availableCopies: increment(-1)
      }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `books/${book.id}`));

      setIsBorrowed(true);
      setBook(prev => prev ? { ...prev, availableCopies: prev.availableCopies - 1 } : null);
      toast.success("Book borrowed successfully!");
    } catch (error: any) {
      console.error(error);
      toast.error("Failed to borrow book");
    } finally {
      setBorrowing(false);
    }
  };

  const handleReserve = async () => {
    if (!profile || !id) return;
    setBorrowing(true);
    try {
      await addDoc(collection(db, "reservations"), {
        bookId: id,
        bookTitle: book?.title,
        studentId: profile.uid,
        studentName: profile.name,
        reservedAt: serverTimestamp(),
        status: "pending"
      }).catch(e => handleFirestoreError(e, OperationType.CREATE, "reservations"));
      
      setIsReserved(true);
      toast.success("You are now on the waitlist!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to reserve");
    } finally {
      setBorrowing(false);
    }
  };

  const handleReturn = async () => {
    if (!profile || !book) return;
    setBorrowing(true);
    try {
      const q = query(
        collection(db, "transactions"), 
        where("studentId", "==", profile.uid),
        where("bookId", "==", book.id),
        where("status", "==", "issued")
      );
      const snap = await getDocs(q);
      
      if (!snap.empty) {
        const transDoc = snap.docs[0];
        await updateDoc(doc(db, "transactions", transDoc.id), {
          status: "returned",
          returnDate: serverTimestamp()
        }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `transactions/${transDoc.id}`));

        await updateDoc(doc(db, "books", book.id), {
          availableCopies: increment(1)
        }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `books/${book.id}`));

        setIsBorrowed(false);
        setBook(prev => prev ? { ...prev, availableCopies: prev.availableCopies + 1 } : null);
        toast.success("Book returned successfully!");
      }
    } catch (error: any) {
      console.error(error);
      toast.error("Failed to return book");
    } finally {
      setBorrowing(false);
    }
  };

  const handleUpdateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setBorrowing(true);
    try {
      const { id: _, ...updateData } = editForm;
      await updateDoc(doc(db, "books", id), updateData).catch(e => handleFirestoreError(e, OperationType.UPDATE, `books/${id}`));
      setBook(editForm);
      toast.success("Book updated");
      setIsEditModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update");
    } finally {
      setBorrowing(false);
    }
  };

  const handleDeleteBook = async () => {
    if (!id || !window.confirm("Are you sure you want to delete this book?")) return;
    try {
      await deleteDoc(doc(db, "books", id)).catch(e => handleFirestoreError(e, OperationType.DELETE, `books/${id}`));
      toast.success("Book deleted");
      navigate("/catalog");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center font-serif italic text-2xl text-slate-300 animate-pulse">Reading...</div>;
  if (!book) return null;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-12">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-400 hover:text-brand-primary transition-all font-bold uppercase text-[10px] tracking-[0.2em] group"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Catalog
          </button>
          
          {isTeacher && (
            <div className="flex gap-2">
              <button 
                onClick={() => setIsEditModalOpen(true)}
                className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-brand-primary hover:text-white transition-all shadow-sm"
              >
                <Edit2 size={20} />
              </button>
              <button 
                onClick={handleDeleteBook}
                className="p-3 bg-white border border-slate-200 rounded-2xl text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-sm"
              >
                <Trash2 size={20} />
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
          {/* Left Column: Visuals */}
          <div className="lg:col-span-4 sticky top-8">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="aspect-[2/3] rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.2)] relative group ring-1 ring-white/20"
            >
              <img 
                src={book.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=800"} 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                alt={book.title}
              />
              <div className="absolute top-6 right-6 flex flex-col gap-3">
                <button className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white hover:bg-white hover:text-red-500 shadow-xl transition-all">
                  <Heart size={20} />
                </button>
                <button className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white hover:bg-white hover:text-brand-primary shadow-xl transition-all">
                  <Share2 size={20} />
                </button>
              </div>
            </motion.div>

            <div className="grid grid-cols-3 gap-4 mt-8">
              <BookStat icon={<Star className="text-yellow-400" />} value={book.rating?.toString() || "New"} label="Rating" />
              <BookStat icon={<BookOpen className="text-blue-500" />} value={book.pages?.toString() || "0"} label="Pages" />
              <BookStat icon={<Clock className="text-orange-500" />} value="14d" label="Period" />
            </div>
          </div>

          {/* Right Column: Information */}
          <div className="lg:col-span-8 space-y-12">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <span className="px-3 py-1 bg-brand-primary/10 text-brand-primary rounded-full text-[10px] font-black uppercase tracking-widest border border-brand-primary/20">
                  {book.category}
                </span>
                <span className={`text-[10px] font-bold uppercase tracking-widest ${book.availableCopies > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                  {book.availableCopies} Copies Available
                </span>
              </div>
              
              <h1 className="text-5xl md:text-7xl italic leading-[1.05] tracking-tight mb-8 text-slate-900 drop-shadow-sm">
                {book.title}
              </h1>

              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 w-fit">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center border border-slate-200 shadow-sm shrink-0">
                   <User className="text-slate-400" size={20} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none mb-1">Written By</p>
                  <p className="font-serif italic text-xl text-slate-800">{book.author}</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-4 p-2 bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden ring-1 ring-slate-50">
               {isBorrowed ? (
                 <button 
                  onClick={handleReturn}
                  disabled={borrowing}
                  className="flex-1 min-w-[200px] h-20 bg-brand-secondary text-white rounded-[1.5rem] font-bold text-lg flex items-center justify-center gap-3 shadow-lg hover:shadow-brand-secondary/20 transition-all active:scale-[0.98] disabled:opacity-50"
                 >
                   <CheckCircle size={24} />
                   {borrowing ? "Verifying..." : "Return Copy"}
                 </button>
               ) : isReserved ? (
                 <button 
                  disabled
                  className="flex-1 min-w-[200px] h-20 bg-slate-100 text-slate-400 rounded-[1.5rem] font-bold text-lg flex items-center justify-center gap-3 cursor-not-allowed"
                 >
                   <Bell size={24} />
                   On Waitlist
                 </button>
               ) : (
                 <button 
                  onClick={handleBorrow}
                  disabled={borrowing}
                  className={cn(
                    "flex-1 min-w-[200px] h-20 text-white rounded-[1.5rem] font-bold text-lg flex items-center justify-center gap-3 shadow-lg transition-all active:scale-[0.98] disabled:opacity-50",
                    book.availableCopies > 0 ? "bg-brand-primary shadow-brand-primary/20" : "bg-brand-accent shadow-brand-accent/20"
                  )}
                 >
                   {book.availableCopies > 0 ? <BookOpen size={24} /> : <Bell size={24} />}
                   {borrowing ? "Processing..." : (book.availableCopies > 0 ? "Borrow Now" : "Join Waitlist")}
                 </button>
               )}
               <button className="h-20 px-8 bg-slate-50 text-slate-600 rounded-[1.5rem] font-bold flex items-center justify-center gap-3 hover:bg-slate-100 transition-all active:scale-[0.98]">
                  <QrCode size={24} />
                  <span className="hidden sm:inline">View QR</span>
               </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-12 pt-4">
              {/* Description Section */}
              <section className="md:col-span-3 space-y-6">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 flex items-center gap-3">
                  <div className="h-px w-8 bg-slate-200"></div>
                  The Story
                </h3>
                <p className="text-slate-500 leading-relaxed text-xl italic font-serif">
                  {book.description || "A captivating journey that explores the depths of human emotion and the mysteries of the natural world."}
                </p>
                
                {book.kannadaSummary && (
                  <div className="mt-12 p-8 bg-indigo-50/50 rounded-[2rem] border border-indigo-100/50 relative overflow-hidden group">
                    <div className="absolute -right-4 -bottom-4 opacity-10 blur-xl group-hover:scale-110 transition-transform duration-1000">
                      <BookOpen size={120} className="text-indigo-400" />
                    </div>
                    <div className="relative">
                      <h3 className="text-sm font-bold flex items-center gap-3 mb-6">
                        <span className="bg-indigo-600 text-white text-[8px] px-2 py-1 rounded-md uppercase tracking-[0.2em] font-black">Kannada</span>
                        ಸಂಕ್ಷಿಪ್ತ ಮಾಹಿತಿ
                      </h3>
                      <p className="text-indigo-900/70 leading-[1.8] font-medium text-lg lg:text-xl">
                        {book.kannadaSummary}
                      </p>
                    </div>
                  </div>
                )}
              </section>

              {/* Sidebar Info/Reviews Preview */}
              <section className="md:col-span-2 space-y-8">
                 <div className="space-y-6">
                    <div className="flex items-center justify-between">
                       <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Readers</h3>
                       <button className="text-[10px] font-black uppercase tracking-widest text-brand-primary">Write Review</button>
                    </div>
                    <div className="space-y-4">
                       <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm text-center italic text-slate-400 text-sm">
                          "This book changed my perspective on our local culture..."
                          <div className="mt-4 flex justify-center gap-1">
                             {[1,2,3,4,5].map(i => <Star key={i} size={12} className="fill-yellow-400 text-yellow-400" />)}
                          </div>
                       </div>
                       <p className="text-center text-[10px] font-bold text-slate-300 uppercase tracking-widest">No verified reviews yet</p>
                    </div>
                 </div>

                 <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white space-y-6 shadow-2xl">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                          <Bell size={20} className="text-brand-accent" />
                       </div>
                       <h4 className="font-bold text-sm">Waitlist Notification</h4>
                    </div>
                    <p className="text-slate-400 text-xs leading-relaxed italic">
                      If you're on the waitlist, you'll be notified immediately once a copy becomes available.
                    </p>
                    <div className="pt-4 border-t border-white/10 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                      <Clock size={12} />
                      14 Day Loan Period
                    </div>
                 </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isEditModalOpen && (
          <EditBookModal 
            onClose={() => setIsEditModalOpen(false)}
            form={editForm}
            setForm={setEditForm}
            onSubmit={handleUpdateBook}
            loading={borrowing}
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}

function EditBookModal({ onClose, form, setForm, onSubmit, loading }: any) {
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
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
      >
        <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Edit Volume</h2>
            <p className="text-slate-500 text-sm italic">Update library archival records.</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white rounded-full text-slate-400 transition-all border border-transparent hover:border-slate-100 shadow-sm">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-8 grid grid-cols-2 gap-6 overflow-y-auto max-h-[70vh] no-scrollbar">
          <div className="col-span-2 space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
            <input 
              type="text" 
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all font-semibold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Author</label>
            <input 
              type="text" 
              required
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 outline-none font-semibold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
            <input 
              type="text" 
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 outline-none font-semibold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Archive Size (Copies)</label>
            <div className="flex items-center gap-4 bg-slate-50 border border-slate-100 rounded-2xl p-2 px-4 h-[60px]">
               <button 
                type="button"
                onClick={() => setForm({ ...form, totalCopies: Math.max(0, form.totalCopies - 1), availableCopies: Math.max(0, form.availableCopies - 1) })}
                className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 hover:text-red-500 shadow-sm border border-slate-100 transition-colors"
               >
                 <Minus size={18} />
               </button>
               <span className="flex-1 text-center font-bold text-slate-700">{form.totalCopies}</span>
               <button 
                type="button"
                onClick={() => setForm({ ...form, totalCopies: form.totalCopies + 1, availableCopies: form.availableCopies + 1 })}
                className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 hover:text-emerald-500 shadow-sm border border-slate-100 transition-colors"
               >
                 <Plus size={18} />
               </button>
            </div>
          </div>
          <div className="col-span-2 pt-6 flex gap-4">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 py-5 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading} 
              className="flex-3 py-5 bg-brand-primary text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-brand-primary/20 active:scale-95 transition-all disabled:opacity-50"
            >
              <Save size={20} />
              {loading ? "Archiving..." : "Sync Records"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function BookStat({ icon, value, label }: { icon: React.ReactNode, value: string, label: string }) {
  return (
    <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-lg text-center backdrop-blur-sm bg-white/80">
      <div className="w-10 h-10 mx-auto rounded-xl bg-slate-50 flex items-center justify-center mb-3">
         {icon}
      </div>
      <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.1em] mb-1">{label}</p>
      <h4 className="text-xl font-bold text-slate-900">{value}</h4>
    </div>
  );
}
