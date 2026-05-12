import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { collection, query, getDocs, orderBy, where, addDoc, serverTimestamp } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { Book } from "../types";
import { Search, Filter, BookOpen, Plus, Sparkles, X, Save, Image as ImageIcon } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

export default function BookCatalog() {
  const [books, setBooks] = useState<Book[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchParams] = useSearchParams();
  const { profile } = useAuth();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    category: "Fiction",
    description: "",
    isbn: "",
    pages: 200,
    totalCopies: 1,
    availableCopies: 1,
    coverImage: "",
    kannadaSummary: ""
  });
  
  const categoryFilter = searchParams.get("category");
  const isTeacher = profile?.role === "teacher";

  const fetchBooks = async () => {
    setLoading(true);
    try {
      let q = query(collection(db, "books"), orderBy("addedAt", "desc"));
      
      if (categoryFilter) {
        q = query(collection(db, "books"), where("category", "==", categoryFilter), orderBy("addedAt", "desc"));
      }

      const snapshot = await getDocs(q);
      const fetchedBooks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book));
      setBooks(fetchedBooks);
      setFilteredBooks(fetchedBooks);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [categoryFilter]);

  useEffect(() => {
    const q = searchQuery.toLowerCase();
    const filtered = books.filter(book => 
      book.title.toLowerCase().includes(q) || 
      book.author.toLowerCase().includes(q) ||
      book.category.toLowerCase().includes(q)
    );
    setFilteredBooks(filtered);
  }, [searchQuery, books]);

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, "books"), {
        ...newBook,
        rating: 0,
        reviewCount: 0,
        addedAt: serverTimestamp(),
        availableCopies: Number(newBook.totalCopies)
      }).catch(e => handleFirestoreError(e, OperationType.CREATE, "books"));
      
      toast.success("Book added to catalog");
      setIsAddModalOpen(false);
      fetchBooks();
    } catch (err) {
      console.error(err);
      toast.error("Failed to add book");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl italic mb-2">Book Collection</h1>
          <p className="text-slate-500">
            {categoryFilter ? `Exploring ${categoryFilter}` : "Browse through thousands of stories"}
          </p>
        </div>
        {isTeacher && (
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3.5 bg-brand-primary text-white rounded-2xl font-bold shadow-lg shadow-brand-primary/20 active:scale-95 transition-all"
          >
            <Plus size={20} />
            Add New Book
          </button>
        )}
      </header>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-12">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-primary transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search by title, author, isbn..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-100 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-brand-primary/10 outline-none transition-all shadow-sm"
          />
        </div>
        <button className="flex items-center justify-center gap-2 px-6 py-4 bg-white border border-slate-100 rounded-2xl font-bold text-slate-500 shadow-sm hover:bg-slate-50 transition-all">
          <Filter size={18} />
          Filters
        </button>
      </div>

      <AnimatePresence>
        {isAddModalOpen && (
          <AddBookModal 
            onClose={() => setIsAddModalOpen(false)}
            form={newBook}
            setForm={setNewBook}
            onSubmit={handleAddBook}
            loading={saving}
          />
        )}
      </AnimatePresence>

      {/* AI Recommendation Banner */}
      {!categoryFilter && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-12 p-10 rounded-[2.5rem] bg-brand-primary text-white relative overflow-hidden group border border-white/10 shadow-[0_20px_50px_rgba(var(--brand-primary-rgb),0.2)]"
        >
          <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:rotate-12 transition-transform duration-1000">
            <Sparkles size={200} />
          </div>
          <div className="relative z-10 max-w-xl">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-brand-accent rounded-lg">
                <Sparkles size={16} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-accent">Smart Suggest</span>
            </div>
            <h2 className="text-4xl italic mb-4 leading-tight">Can't decide what to read next?</h2>
            <p className="text-indigo-100/70 mb-8 font-medium text-lg">Use our AI assistant to get personalized recommendations based on your unique reading journey.</p>
            <button className="bg-white text-brand-primary px-10 py-4 rounded-xl font-bold shadow-xl active:scale-95 transition-all">
              Start Conversation
            </button>
          </div>
        </motion.div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-8 gap-y-12">
        {loading ? (
          Array(10).fill(0).map((_, i) => <SkeletonCard key={i} />)
        ) : filteredBooks.length > 0 ? (
          filteredBooks.map((book) => (
            <BookGridItem key={book.id} book={book} />
          ))
        ) : (
          <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border border-dashed border-slate-200">
             <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <BookOpen size={48} className="text-slate-200" />
             </div>
             <h3 className="text-2xl font-serif italic text-slate-800 mb-2">No literature found</h3>
             <p className="text-slate-400">Try adjusting your search criteria or explore a different category.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}

function AddBookModal({ onClose, form, setForm, onSubmit, loading }: any) {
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
            <h2 className="text-2xl font-bold text-slate-900">Add New Volume</h2>
            <p className="text-slate-500 text-sm italic">Expand the library's catalog.</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white rounded-full text-slate-400 transition-all border border-transparent hover:border-slate-100 shadow-sm">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-8 grid grid-cols-2 gap-6 overflow-y-auto max-h-[70vh] no-scrollbar">
          <div className="col-span-2 space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Book Title</label>
            <input 
              type="text" 
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-brand-primary/10 outline-none transition-all font-semibold"
              placeholder="Enter book title"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Author Name</label>
            <input 
              type="text" 
              required
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-brand-primary/10 outline-none transition-all font-semibold"
              placeholder="e.g. Sudha Murty"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
            <select 
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-brand-primary/10 outline-none transition-all font-bold text-slate-600 appearance-none"
            >
              <option>Fiction</option>
              <option>Science</option>
              <option>Literature</option>
              <option>History</option>
              <option>Comic</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Total Copies</label>
            <input 
              type="number" 
              required
              min="1"
              value={form.totalCopies}
              onChange={(e) => setForm({ ...form, totalCopies: e.target.value, availableCopies: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-brand-primary/10 outline-none transition-all font-semibold"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Pages</label>
            <input 
              type="number" 
              required
              value={form.pages}
              onChange={(e) => setForm({ ...form, pages: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-brand-primary/10 outline-none transition-all font-semibold"
            />
          </div>

          <div className="col-span-2 space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cover Image URL</label>
            <div className="relative">
              <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="url" 
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-brand-primary/10 outline-none transition-all"
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="col-span-2 space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Description</label>
            <textarea 
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-[1.5rem] py-4 px-5 focus:ring-2 focus:ring-brand-primary/10 outline-none transition-all font-medium italic font-serif"
              placeholder="What is this book about?"
            />
          </div>

          <div className="col-span-2 space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ಸಂಕ್ಷಿಪ್ತ ಮಾಹಿತಿ (Kannada Summary)</label>
            <textarea 
              rows={3}
              value={form.kannadaSummary}
              onChange={(e) => setForm({ ...form, kannadaSummary: e.target.value })}
              className="w-full bg-indigo-50/30 border border-indigo-100/50 rounded-[1.5rem] py-4 px-5 focus:ring-2 focus:ring-brand-primary/10 outline-none transition-all font-medium"
              placeholder="ಪುಸ್ತಕದ ಬಗ್ಗೆ ಚಿಕ್ಕ ಮಾಹಿತಿ..."
            />
          </div>

          <div className="col-span-2 pt-4 flex gap-4">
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
              {loading ? "Cataloging..." : (
                <>
                  <Save size={20} />
                  Archive Book
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function BookGridItem({ book }: { book: Book }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group cursor-pointer"
    >
      <Link to={`/books/${book.id}`}>
        <div className="relative aspect-[2/3] rounded-[2rem] overflow-hidden mb-6 shadow-xl bg-white ring-1 ring-slate-100">
          <img 
            src={book.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=400"} 
            alt={book.title}
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="absolute top-4 right-4 flex flex-col gap-2 translate-x-12 group-hover:translate-x-0 transition-transform duration-500">
             <div className="bg-white/90 backdrop-blur-sm p-2 rounded-xl text-brand-primary shadow-lg border border-white">
                <Plus size={16} />
             </div>
          </div>

          {book.availableCopies === 0 ? (
            <div className="absolute bottom-4 left-4 right-4 bg-red-500/90 backdrop-blur-md text-white text-[9px] font-black px-3 py-2 rounded-xl uppercase text-center tracking-widest border border-red-400">
              Waitlist Active
            </div>
          ) : book.availableCopies <= 2 && (
            <div className="absolute bottom-4 left-4 right-4 bg-amber-500/90 backdrop-blur-md text-white text-[9px] font-black px-3 py-2 rounded-xl uppercase text-center tracking-widest border border-amber-400">
              {book.availableCopies} Left
            </div>
          )}
        </div>
        
        <div className="px-2">
            <h3 className="font-bold text-base text-slate-800 line-clamp-2 leading-tight mb-2 group-hover:text-brand-primary transition-colors">
              {book.title}
            </h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider truncate mb-3">{book.author}</p>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Sparkles size={12} className="text-yellow-400 fill-yellow-400" />
                <span className="text-[10px] font-black text-slate-900">{book.rating || "New"}</span>
              </div>
              <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest px-2 py-1 bg-slate-50 rounded-md">
                 {book.category}
              </span>
            </div>
        </div>
      </Link>
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[2/3] bg-slate-100 rounded-[2rem] mb-6" />
      <div className="px-2 space-y-3">
        <div className="h-5 w-full bg-slate-100 rounded-lg" />
        <div className="h-3 w-1/2 bg-slate-100 rounded-lg" />
        <div className="flex justify-between items-center pt-2">
          <div className="h-4 w-12 bg-slate-100 rounded-lg" />
          <div className="h-4 w-16 bg-slate-100 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
