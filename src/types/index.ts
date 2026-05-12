export type UserRole = "teacher" | "student";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage?: string;
  phone?: string;
  grade?: string;
  section?: string;
  points?: number;
  readingStreak?: number;
  createdAt: any;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  pages: number;
  coverImage: string;
  description: string;
  kannadaSummary?: string;
  availableCopies: number;
  totalCopies: number;
  rating: number;
  reviewCount: number;
  addedAt: any;
}

export type TransactionStatus = "issued" | "returned" | "overdue";

export interface Transaction {
  id: string;
  studentId: string;
  bookId: string;
  bookTitle: string;
  studentName: string;
  issueDate: any;
  dueDate: any;
  returnDate?: any;
  status: TransactionStatus;
}

export interface Review {
  id: string;
  studentId: string;
  studentName: string;
  bookId: string;
  rating: number;
  comment: string;
  timestamp: any;
}
