import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, PIN_SUFFIX } from './supabase';

interface User {
  id: string;
  email: string;
  phone?: string;
  name: string;
  className: string;
  subscriptionStatus: string;
  approved?: boolean;
}

interface SignInOptions {
  email?: string;
  password?: string;
  phone?: string;
  pin?: string;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  signIn: (options: SignInOptions | string, password?: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updatePin: (oldPin: string, newPin: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async (userId: string, token: string) => {
    try {
      const response = await fetch(
        `https://${supabase.supabaseUrl.split('//')[1]}/functions/v1/make-server-856894cd/user/${userId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      if (data.user) {
        setUser(data.user);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const refreshUser = async () => {
    if (accessToken && user) {
      await fetchUserProfile(user.id, accessToken);
    }
  };

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setAccessToken(session.access_token);
          await fetchUserProfile(session.user.id, session.access_token);
        }
      } catch (error) {
        console.error('Error checking session:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const signIn = async (options: SignInOptions | string, password?: string) => {
    let email: string;
    let finalPassword: string;

    // Handle both old signature (email, password) and new signature (options object)
    if (typeof options === 'string') {
      // Old signature: signIn(email, password)
      email = options;
      finalPassword = password!;
    } else {
      // New signature: signIn({ phone, pin } or { email, password })
      if (options.phone && options.pin) {
        // PIN login flow
        const response = await fetch(
          `https://${supabase.supabaseUrl.split('//')[1]}/functions/v1/make-server-856894cd/pin-login`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${supabase.auth.mfa?.getFactors ? 'anon' : (await supabase.auth.getSession()).data.session?.access_token || ''}`,
            },
            body: JSON.stringify({
              phone: options.phone,
              pin: options.pin,
            }),
          }
        );

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'PIN login failed');
        }

        const data = await response.json();
        email = data.email;
        finalPassword = `${options.pin}${PIN_SUFFIX}`;
      } else if (options.email && options.password) {
        // Email/password login flow
        email = options.email;
        finalPassword = options.password;
      } else {
        throw new Error('Invalid login options');
      }
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: finalPassword,
    });

    if (error) throw error;

    if (data.session) {
      setAccessToken(data.session.access_token);
      await fetchUserProfile(data.user.id, data.session.access_token);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setAccessToken(null);
  };

  const updatePin = async (oldPin: string, newPin: string) => {
    if (!user?.id || !accessToken) {
      throw new Error('User not authenticated');
    }

    const response = await fetch(
      `https://${supabase.supabaseUrl.split('//')[1]}/functions/v1/make-server-856894cd/user/${user.id}/pin`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          oldPin,
          newPin,
        }),
      }
    );

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Failed to update PIN');
    }

    return await response.json();
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, signIn, signOut, refreshUser, updatePin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};