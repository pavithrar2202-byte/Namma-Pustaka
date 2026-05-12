import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import toast from "react-hot-toast";

const SAMPLE_BOOKS = [
  {
    title: "Malgudi Days",
    author: "R. K. Narayan",
    category: "Fiction",
    pages: 280,
    coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=400",
    description: "A collection of short stories by R. K. Narayan published in 1943. The book includes 32 stories, all set in the fictional town of Malgudi.",
    kannadaSummary: "ಮಾಲ್ಗುಡಿ ಡೇಸ್ ಆರ್. ಕೆ. ನಾರಾಯಣ್ ಅವರ ಪ್ರಸಿದ್ಧ ಸಣ್ಣ ಕಥೆಗಳ ಸಂಗ್ರಹ. ಇದು ಕಾಲ್ಪನಿಕ ಪಟ್ಟಣವಾದ ಮಾಲ್ಗುಡಿಯ ಜನರ ಜೀವನವನ್ನು ಬಿಂಬಿಸುತ್ತದೆ.",
    availableCopies: 5,
    totalCopies: 5,
    rating: 4.8,
    reviewCount: 12,
  },
  {
    title: "Wings of Fire",
    author: "A. P. J. Abdul Kalam",
    category: "Biography",
    pages: 180,
    coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=400",
    description: "The autobiography of the former President of India. It covers his early life and his work in Indian space research and missile programs.",
    kannadaSummary: "ಡಾ. ಎ. ಪಿ. ಜೆ. ಅಬ್ದುಲ್ ಕಲಾಮ್ ಅವರ ಆತ್ಮಚರಿತ್ರೆ. ಇದು ಅವರ ಬಾಲ್ಯ ಮತ್ತು ಭಾರತೀಯ ಬಾಹ್ಯಾಕಾಶ ಸಂಶೋಧನೆಯ ಪಯಣವನ್ನು ವಿವರಿಸುತ್ತದೆ.",
    availableCopies: 3,
    totalCopies: 3,
    rating: 4.9,
    reviewCount: 45,
  },
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    category: "Fiction",
    pages: 200,
    coverImage: "https://images.unsplash.com/photo-1543004471-2406836cd88f?q=80&w=300",
    description: "A fable about following your dream. It follows a young shepherd named Santiago on his journey to Egypt.",
    kannadaSummary: "ತನ್ನ ಕನಸನ್ನು ಬೆನ್ನಟ್ಟುವುದು ಹೇಗೆ ಎಂಬ ಬಗ್ಗೆ ಪಾಲೋ ಕೊಯೆಲೊ ಅವರ ಅದ್ಭುತ ಕಾದಂಬರಿ.",
    availableCopies: 0,
    totalCopies: 2,
    rating: 4.7,
    reviewCount: 89,
  }
];

export async function seedDemoData() {
  try {
    const promises = SAMPLE_BOOKS.map(book => 
      addDoc(collection(db, "books"), {
        ...book,
        addedAt: serverTimestamp()
      }).catch(e => handleFirestoreError(e, OperationType.WRITE, "books"))
    );
    await Promise.all(promises);
    toast.success("Library seeded with demo books!");
    window.location.reload();
  } catch (error) {
    console.error(error);
    toast.error("Failed to seed library. Check console for details.");
  }
}
