import React, { createContext, useContext, useEffect, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { UserProfile, UserRole } from "../types";
import { v4 as uuidv4 } from "uuid";

interface AuthContextType {
  user: { uid: string } | null;
  profile: UserProfile | null;
  loading: boolean;
  setRole: (role: UserRole) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ uid: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function initSession() {
      let uid = localStorage.getItem("namma_pustaka_uid");
      if (!uid) {
        uid = `guest_${uuidv4().slice(0, 8)}`;
        localStorage.setItem("namma_pustaka_uid", uid);
      }
      
      const sessionUser = { uid };
      setUser(sessionUser);

      try {
        const docRef = doc(db, "users", uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        } else {
          setProfile(null);
        }
      } catch (error) {
        // Since we opened rules, this shouldn't fail due to auth
        console.error("Failed to fetch profile", error);
      } finally {
        setLoading(false);
      }
    }

    initSession();
  }, []);

  const setRole = async (role: UserRole) => {
    if (!user) return;
    try {
      const docRef = doc(db, "users", user.uid);
      const newProfile: UserProfile = {
        uid: user.uid,
        name: `Guest User ${user.uid.split('_')[1]}`,
        email: "guest@example.com",
        role,
        profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
        createdAt: new Date(),
        points: 0,
        readingStreak: 0
      };
      
      await setDoc(docRef, {
        ...newProfile,
        createdAt: serverTimestamp()
      });
      
      setProfile(newProfile);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  const logout = () => {
    localStorage.removeItem("namma_pustaka_uid");
    window.location.reload();
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, setRole, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
