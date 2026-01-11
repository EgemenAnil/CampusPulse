
import { createContext, useContext, useEffect, useState } from 'react'
import { Session, User } from '@supabase/supabase-js'
import api from '../lib/api'

type AuthContextType = {
    session: Session | null
    user: User | null
    loading: boolean
    signOut: () => Promise<void>
    refreshSession: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
    session: null,
    user: null,
    loading: true,
    signOut: async () => { },
    refreshSession: async () => { }
})

export const useAuth = () => {
    return useContext(AuthContext)
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<Session | null>(null)
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        checkUser()
    }, [])

    const checkUser = async () => {
        try {
            const token = localStorage.getItem('access_token');
            if (!token) {
                setLoading(false);
                return;
            }

            const { data } = await api.get('/auth/me');
            setUser(data.user);
            // Reconstruct a minimal session object if needed by consumers
            setSession({ access_token: token, user: data.user } as Session);
        } catch (error) {
            console.error("Auth check failed", error);
            // If /me fails (e.g. 401), we should clear the session
            localStorage.removeItem('access_token');
            setUser(null);
            setSession(null);
        } finally {
            setLoading(false);
        }
    }

    const signOut = async () => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            console.error("Logout failed", error);
        } finally {
            localStorage.removeItem('access_token');
            setUser(null);
            setSession(null);
        }
    }

    const value = {
        session,
        user,
        loading,
        signOut,
        refreshSession: checkUser
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
