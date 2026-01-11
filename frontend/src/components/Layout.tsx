import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import api from '../lib/api'
import {
    LayoutDashboard,
    PlusCircle,
    List,
    Edit3,
    CheckCircle,
    BarChart2,
    TrendingUp,
    Bell,
    User,
    LogOut,
    Menu,
    X,
    Search,
    Zap
} from 'lucide-react'
import { cn } from '../lib/utils'

export default function Layout({ children }: { children: React.ReactNode }) {
    const { signOut, user } = useAuth()
    const location = useLocation()
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [profileName, setProfileName] = useState(user?.user_metadata?.username || '')

    useEffect(() => {
        if (user) {
            const fetchProfile = async () => {
                try {
                    // Reuse /api/profile which returns username among other things
                    const { data } = await api.get('/profile')
                    if (data?.username) setProfileName(data.username)
                } catch (e) {
                    console.error("Failed to fetch profile in layout", e)
                }
            }
            fetchProfile()
        }
    }, [user])

    const navItems = [
        { name: 'Issues', path: '/', icon: LayoutDashboard },
        { name: 'Suggestions', path: '/suggestions', icon: Zap },
        { name: 'My Issues', path: '/my-issues', icon: List },
        { name: 'Submit Pulse', path: '/submit', icon: PlusCircle },
        { name: 'Manage', path: '/manage', icon: Edit3 },
        { name: 'Resolved', path: '/resolved', icon: CheckCircle },
        { name: 'Analytics', path: '/analytics', icon: BarChart2 },
        { name: 'Top Rated', path: '/top-rated', icon: TrendingUp },
    ]

    const isActive = (path: string) => location.pathname === path

    return (
        <div className="min-h-screen bg-slate-50/50 flex font-sans">
            {/* Mobile Backdrop */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Modern Sidebar */}
            <aside className={cn(
                "fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-900 text-white shadow-2xl transform transition-all duration-300 ease-in-out lg:transform-none flex flex-col lg:m-4 lg:rounded-2xl",
                isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
            )}>
                {/* Logo Area */}
                <div className="p-6 pb-2">
                    <div className="flex items-center gap-3 px-2 py-2">
                        <div className="h-10 w-10 bg-sky-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/20">
                            <TrendingUp className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <span className="font-display font-bold text-xl tracking-tight block leading-tight">Campus</span>
                            <span className="font-display font-medium text-lg text-sky-400 block leading-tight -mt-1">Pulse</span>
                        </div>
                    </div>
                    <button className="lg:hidden absolute top-6 right-6 p-2 text-slate-400 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Search Placeholder */}
                {/* Search Placeholder Removed */}
                {/* <div className="px-6 py-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl py-2 pl-9 pr-4 text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                        />
                    </div>
                </div> */}

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 mb-2 mt-2">Menu</div>
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group",
                                isActive(item.path)
                                    ? "bg-sky-500 text-white shadow-lg shadow-sky-500/25"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                            )}
                        >
                            <item.icon className={cn("h-5 w-5 transition-colors", isActive(item.path) ? "text-white" : "group-hover:text-sky-400")} />
                            {item.name}
                        </Link>
                    ))}
                </nav>

                {/* User Profile Footer */}
                <div className="p-4 mx-4 mb-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center text-xs font-bold ring-2 ring-slate-700">
                            {user?.email?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate font-display">
                                {profileName || user?.user_metadata?.username || 'Student User'}
                            </p>
                            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <Link to="/profile" className="flex items-center justify-center gap-2 py-1.5 rounded-lg bg-slate-700 text-xs font-medium text-slate-300 hover:bg-slate-600 transition-colors">
                            <User className="h-3 w-3" /> Profile
                        </Link>
                        <button onClick={signOut} className="flex items-center justify-center gap-2 py-1.5 rounded-lg bg-red-500/10 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-colors">
                            <LogOut className="h-3 w-3" /> Sign Out
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
                {/* Mobile Header */}
                <header className="lg:hidden bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center">
                            <TrendingUp className="h-5 w-5 text-sky-400" />
                        </div>
                        <span className="font-display font-bold text-slate-900">Campus Pulse</span>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                        <Menu className="h-6 w-6" />
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto p-4 lg:p-10 scroll-smooth">
                    <div className="max-w-7xl mx-auto pb-12">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    )
}
