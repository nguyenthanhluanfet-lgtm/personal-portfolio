import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

interface AuthContextType {
  currentUser: User | null;
  authReady: boolean;
  isAdmin: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = () => setError(null);

  // Verify admin privileges strictly via Firebase Auth UID + Firestore /admins/{uid}
  const checkIsAdmin = async (user: User): Promise<boolean> => {
    try {
      const adminDoc = await getDoc(doc(db, 'admins', user.uid));
      return adminDoc.exists();
    } catch {
      return false;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const allowed = await checkIsAdmin(user);
        if (allowed) {
          setCurrentUser(user);
          setIsAdmin(true);
        } else {
          // Deny access and sign out if user is not in /admins/{uid}
          await signOut(auth);
          setCurrentUser(null);
          setIsAdmin(false);
          setError('Tài khoản này không nằm trong danh sách quản trị viên được cấp quyền.');
        }
      } else {
        setCurrentUser(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, pass: string) => {
    setError(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      const allowed = await checkIsAdmin(cred.user);
      if (!allowed) {
        await signOut(auth);
        const deniedMsg = 'Tài khoản của bạn không có quyền truy cập hệ thống quản trị.';
        setError(deniedMsg);
        throw new Error(deniedMsg);
      }
      setCurrentUser(cred.user);
      setIsAdmin(true);
    } catch (err: any) {
      let message = 'Đăng nhập không thành công. Vui lòng kiểm tra lại thông tin.';
      if (
        err?.code === 'auth/user-not-found' ||
        err?.code === 'auth/wrong-password' ||
        err?.code === 'auth/invalid-credential'
      ) {
        message = 'Email hoặc mật khẩu không chính xác.';
      } else if (err?.code === 'auth/too-many-requests') {
        message = 'Quá nhiều lần thử thất bại. Vui lòng thử lại sau ít phút.';
      } else if (
        err instanceof Error &&
        err.message === 'Tài khoản của bạn không có quyền truy cập hệ thống quản trị.'
      ) {
        message = err.message;
      }
      setError(message);
      throw new Error(message);
    }
  };

  const logout = async () => {
    setError(null);
    await signOut(auth);
    setCurrentUser(null);
    setIsAdmin(false);
  };

  const resetPassword = async (email: string) => {
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: any) {
      if (err?.code === 'auth/user-not-found') {
        // Do not reveal account existence (anti-enumeration)
        return;
      }
      let message = 'Không thể xử lý yêu cầu đặt lại mật khẩu lúc này. Vui lòng thử lại sau.';
      if (err?.code === 'auth/invalid-email') {
        message = 'Định dạng email không hợp lệ.';
      } else if (err?.code === 'auth/too-many-requests') {
        message = 'Quá nhiều yêu cầu. Vui lòng thử lại sau ít phút.';
      }
      throw new Error(message);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authReady,
        isAdmin,
        login,
        logout,
        resetPassword,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
