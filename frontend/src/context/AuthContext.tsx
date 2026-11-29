import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { api } from '../services/api';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  isGuest: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, name?: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  continueAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check local session
    const saved = localStorage.getItem('wander_user');
    if (saved) {
      try {
        const u = JSON.parse(saved);
        setUser(u);
        setIsGuest(false);
      } catch {
        setIsGuest(true);
      }
    } else {
      setIsGuest(true);
    }
    setIsLoading(false);

    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          const su: User = { 
            id: session.user.id, 
            email: session.user.email || '', 
            name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Traveler' 
          };
          setUser(su);
          setIsGuest(false);
          localStorage.setItem('wander_user', JSON.stringify(su));
        }
      });
    }
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { error: error.message };
        if (data.user) {
          const su: User = {
            id: data.user.id,
            email: data.user.email || email,
            name: data.user.user_metadata?.name || email.split('@')[0]
          };
          setUser(su);
          setIsGuest(false);
          localStorage.setItem('wander_user', JSON.stringify(su));
          return {};
        }
      }

      // Backend Database Auth
      const res = await api.loginUser(email, password);
      setUser(res.user);
      setIsGuest(false);
      localStorage.setItem('wander_user', JSON.stringify(res.user));
      localStorage.setItem('wander_token', res.token);
      return {};
    } catch (err: any) {
      return { error: err.message || 'Login failed' };
    }
  };

  const signUp = async (email: string, password: string, name?: string) => {
    try {
      const userName = name || email.split('@')[0];
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name: userName } }
        });
        if (error) return { error: error.message };
        if (data.user) {
          const su: User = { id: data.user.id, email: data.user.email || email, name: userName };
          setUser(su);
          setIsGuest(false);
          localStorage.setItem('wander_user', JSON.stringify(su));
          return {};
        }
      }

      // Backend Database Auth
      const res = await api.registerUser(email, password, userName);
      setUser(res.user);
      setIsGuest(false);
      localStorage.setItem('wander_user', JSON.stringify(res.user));
      localStorage.setItem('wander_token', res.token);
      return {};
    } catch (err: any) {
      return { error: err.message || 'Registration failed' };
    }
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsGuest(true);
    localStorage.removeItem('wander_user');
    localStorage.removeItem('wander_token');
  };

  const continueAsGuest = () => {
    setUser(null);
    setIsGuest(true);
    localStorage.removeItem('wander_user');
    localStorage.removeItem('wander_token');
  };

  return (
    <AuthContext.Provider value={{ user, isGuest, isLoading, signIn, signUp, signOut, continueAsGuest }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
