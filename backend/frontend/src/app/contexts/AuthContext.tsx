import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../../lib/supabase';

type User = { name?: string; email?: string; role?: 'alumni' | 'admin' };
type AuthContextType = {
  user?: User;
  loading: boolean;
  signOut: () => void;
  signUp?: (user: User) => void;
};

const AuthContext = createContext<AuthContextType>({
  user: undefined,
  loading: true,
  signOut: () => {},
  signUp: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const meta = session.user.user_metadata ?? {};
        setUser({
          email: session.user.email,
          name: meta.name ?? meta.full_name,
          role: meta.role ?? 'alumni',
        });
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const meta = session.user.user_metadata ?? {};
        setUser({
          email: session.user.email,
          name: meta.name ?? meta.full_name,
          role: meta.role ?? 'alumni',
        });
      } else {
        setUser(undefined);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(undefined);
  };

  const signUp = (newUser: User) => setUser(newUser);

  return (
    <AuthContext.Provider value={{ user, loading, signOut, signUp }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
