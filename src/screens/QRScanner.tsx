import { useEffect, useRef, useState } from "react";
import Layout from "../components/Layout";
import { Html5QrcodeScanner } from "html5-qrcode";
import { QrCode, BookCheck, ArrowLeftRight, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import { doc, getDoc, updateDoc, collection, addDoc, query, where, getDocs, serverTimestamp, increment } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { addDays } from "date-fns";

export default function QRScanner() {
  const navigate = useNavigate();
  const [scanning, setScanning] = useState(true);
  const [result, setResult] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const { profile } = useAuth();

  useEffect(() => {
    if (scanning && !scannerRef.current) {
      scannerRef.current = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );
      scannerRef.current.render(onScanSuccess, onScanFailure);
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(error => console.error("Failed to clear scanner", error));
        scannerRef.current = null;
      }
    };
  }, [scanning]);

  function onScanSuccess(decodedText: string) {
    setResult(decodedText);
    setScanning(false);
    if (scannerRef.current) {
      scannerRef.current.clear();
      scannerRef.current = null;
    }
    handleProcessedCode(decodedText);
  }

  function onScanFailure(error: any) {
    // Silently ignore scan failures
  }

  const handleProcessedCode = async (code: string) => {
    if (!code) return;
    setProcessing(true);
    try {
      if (profile?.role === "teacher") {
        const bookId = code.trim();
        const bookRef = doc(db, "books", bookId);
        const bookSnap = await getDoc(bookRef);

        if (!bookSnap.exists()) {
          toast.error("Book ID not found in library system.");
          resetScanner();
          return;
        }

        const bookData = bookSnap.data();
        
        // Find if this book is currently issued
        const transactionsRef = collection(db, "transactions");
        const activeQuery = query(
          transactionsRef, 
          where("bookId", "==", bookId), 
          where("status", "==", "issued")
        );
        const activeSnap = await getDocs(activeQuery);

        if (!activeSnap.empty) {
          // It's issued, so let's return it
          const transactionDoc = activeSnap.docs[0];
          await updateDoc(doc(db, "transactions", transactionDoc.id), {
            status: "returned",
            returnDate: serverTimestamp()
          });
          
          await updateDoc(bookRef, {
            availableCopies: increment(1)
          });

          toast.success(`Book Returned: ${bookData.title}`);
          resetScanner();
        } else {
          // Not issued, so let's assume we want to issue it to a student
          toast.success(`Ready to issue: ${bookData.title}`);
          setResult(code);
        }
      } else {
        // Student scanning: View book details
        navigate(`/books/${code.trim()}`);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error processing request.");
    } finally {
      setProcessing(false);
    }
  };

  const handleManualEntry = () => {
    const id = prompt("Enter Book ID manually (e.g. from book URL or catalog):");
    if (id) {
       setResult(id);
       setScanning(false);
       handleProcessedCode(id);
    }
  };

  const handleIssue = async () => {
    if (!result || !profile || profile.role !== 'teacher') return;
    setProcessing(true);
    try {
      // In this demo, since we don't have a student QR scan step yet, 
      // we'll just show a selection or mock it.
      // Let's mock issuing it to a demo student for now or ask for student name.
      const studentName = prompt("Enter Student Name or ID:");
      if (!studentName) {
        setProcessing(false);
        return;
      }

      const bookId = result.trim();
      const bookRef = doc(db, "books", bookId);
      const bookSnap = await getDoc(bookRef);
      
      if (!bookSnap.exists()) throw new Error("Book not found");
      
      const bookData = bookSnap.data();
      if (bookData.availableCopies <= 0) {
        toast.error("No copies available!");
        return;
      }

      await addDoc(collection(db, "transactions"), {
        bookId,
        bookTitle: bookData.title,
        studentName,
        studentId: "guest_student", // Mocking
        issueDate: serverTimestamp(),
        dueDate: addDays(new Date(), 14),
        status: "issued"
      });

      await updateDoc(bookRef, {
        availableCopies: increment(-1)
      });

      toast.success("Book issued successfully!");
      resetScanner();
    } catch (error) {
      toast.error("Failed to issue book");
    } finally {
      setProcessing(false);
    }
  };

  const resetScanner = () => {
    setResult(null);
    setScanning(true);
  };

  return (
    <Layout>
      <header className="mb-12">
        <h1 className="text-4xl italic mb-2">Scanner</h1>
        <p className="text-gray-500">Scan book QR code for issue or return</p>
      </header>

      <div className="max-w-md mx-auto">
        <AnimatePresence mode="wait">
          {scanning ? (
            <motion.div 
              key="scanner"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative aspect-square bg-black rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
            >
              <div id="reader" className="w-full h-full" />
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-64 h-64 border-2 border-brand-accent rounded-3xl opacity-50 animate-pulse" />
              </div>
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-auto">
                <button 
                  onClick={handleManualEntry}
                  className="bg-white/10 hover:bg-white/20 backdrop-blur-md px-6 py-3 rounded-2xl text-white font-bold text-sm border border-white/20 shadow-xl transition-all active:scale-95"
                >
                  Enter ID Manually
                </button>
              </div>
              <div className="absolute top-4 right-4 bg-brand-accent/20 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 text-[10px] font-bold text-brand-accent uppercase tracking-widest">
                <div className="w-2 h-2 bg-brand-accent rounded-full animate-ping" />
                Active
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 rounded-3xl shadow-xl border border-gray-50 text-center"
            >
              <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <BookCheck size={40} />
              </div>
              
              <h3 className="text-2xl font-bold mb-2">Book Identified</h3>
              <p className="text-gray-400 font-mono text-xs break-all mb-8">
                ID: {result}
              </p>

              {processing ? (
                <div className="flex justify-center p-4">
                  <div className="w-8 h-8 border-4 border-brand-accent border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  <button 
                    onClick={handleIssue}
                    className="w-full bg-brand-primary text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg"
                  >
                    <BookCheck size={20} />
                    Confirm Issue
                  </button>
                  <button 
                   onClick={resetScanner}
                   className="w-full py-4 text-gray-500 font-bold border-2 border-dashed border-gray-100 rounded-xl hover:border-gray-200 transition-all"
                  >
                    Cancel / Rescan
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-12 grid grid-cols-2 gap-4">
          <ActionHint icon={<ArrowLeftRight size={20} />} title="Fast Issue" desc="Scan book then student ID" />
          <ActionHint icon={<QrCode size={20} />} title="Smart Return" desc="Auto-calculate overdue fines" />
        </div>
      </div>
    </Layout>
  );
}

function ActionHint({ icon, title, desc }: any) {
  return (
    <div className="bg-white/50 p-4 rounded-2xl border border-gray-100 flex flex-col items-center text-center gap-2">
      <div className="text-brand-secondary">{icon}</div>
      <h4 className="text-xs font-bold tracking-tight">{title}</h4>
      <p className="text-[10px] text-gray-400 leading-tight">{desc}</p>
    </div>
  );
}
