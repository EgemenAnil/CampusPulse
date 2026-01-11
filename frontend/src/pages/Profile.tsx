import { useEffect, useState, useRef } from 'react'
import api from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import { Award, CheckCircle, MapPin, Calendar, Edit, Camera, School, Building } from 'lucide-react'
import { clsx } from 'clsx'

type ProfileData = {
    username: string
    university: string
    department: string
    avatar_url: string
    background_url: string
}

type Activity = {
    id: string
    type: 'post' | 'comment' | 'vote'
    date: string
    title: string
    description: string
}

export default function Profile() {
    const { user } = useAuth()
    // Initialize state properly to avoid undefined errors during loading
    const [profile, setProfile] = useState<ProfileData>({
        username: '',
        university: '',
        department: '',
        avatar_url: '',
        background_url: ''
    })
    const [loading, setLoading] = useState(true)
    const [isEditing, setIsEditing] = useState(false)
    const [stats, setStats] = useState({ reports: 0, votes: 0, resolved: 0 })
    const [activities, setActivities] = useState<Activity[]>([])

    // Refs for file inputs
    const avatarInputRef = useRef<HTMLInputElement>(null)
    const backgroundInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (user) {
            fetchProfile()
            fetchStats()
            fetchActivity()
        }
    }, [user])

    const fetchProfile = async () => {
        try {
            const { data } = await api.get('/profile')
            if (data) setProfile(data)
        } catch (error) {
            console.error("Failed to fetch profile", error)
        } finally {
            setLoading(false)
        }
    }

    const fetchStats = async () => {
        try {
            const { data } = await api.get('/stats')
            setStats(data || { reports: 0, votes: 0, resolved: 0 })
        } catch (error) {
            console.error("Failed to fetch stats", error)
        }
    }

    const fetchActivity = async () => {
        try {
            const { data } = await api.get('/activity')
            const { posts, votes, comments } = data

            const combined: Activity[] = []

            posts?.forEach((p: any) => combined.push({
                id: p.id,
                type: 'post',
                date: p.created_at,
                title: 'Posted a report',
                description: p.title
            }))

            votes?.forEach((v: any) => combined.push({
                id: v.id,
                type: 'vote',
                date: v.created_at,
                title: 'Liked a post',
                description: v.reports?.title || 'Unknown Report'
            }))

            comments?.forEach((c: any) => combined.push({
                id: c.id,
                type: 'comment',
                date: c.created_at,
                title: 'Commented on a post',
                description: `"${c.content.substring(0, 40)}${c.content.length > 40 ? '...' : ''}" on ${c.reports?.title}`
            }))

            combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            setActivities(combined.slice(0, 10))

        } catch (error) {
            console.error("Failed to fetch activity", error)
        }
    }

    const handleUpdateProfile = async () => {
        if (!user) return

        try {
            await api.put('/profile', {
                username: profile.username,
                university: profile.university,
                department: profile.department
            })
            setIsEditing(false)
        } catch (error) {
            console.error("Failed to update profile", error)
            alert("Failed to update profile")
        }
    }

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'background') => {
        if (!e.target.files || !e.target.files[0] || !user) return

        const file = e.target.files[0]
        setLoading(true)

        try {
            const formData = new FormData()
            formData.append('file', file)

            const { data } = await api.post(`/profile/upload/${type}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })

            setProfile(prev => ({ ...prev, [type === 'avatar' ? 'avatar_url' : 'background_url']: data.publicUrl }))
        } catch (error) {
            console.error("Failed to upload image", error)
            alert('Error uploading image')
        } finally {
            setLoading(false)
        }
    }

    if (loading && !profile.username) return <div className="p-12 text-center">Loading Profile...</div>

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header / Cover */}
            <div className="relative mb-24 group">
                <div className="h-64 rounded-3xl shadow-xl relative overflow-hidden bg-slate-200">
                    {profile.background_url ? (
                        <img src={profile.background_url} className="w-full h-full object-cover" alt="Cover" />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-r from-slate-800 to-slate-900">
                            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                        </div>
                    )}

                    {/* Background Upload Button */}
                    <button
                        onClick={() => backgroundInputRef.current?.click()}
                        className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                        title="Change Cover Photo"
                    >
                        <Camera className="h-5 w-5" />
                    </button>
                    <input type="file" ref={backgroundInputRef} hidden accept="image/*" onChange={(e) => handleFileUpload(e, 'background')} />
                </div>

                {/* Avatar Section */}
                <div className="absolute -bottom-16 left-8 flex items-end">
                    <div className="relative group/avatar">
                        <div className="h-32 w-32 rounded-2xl bg-white p-1 shadow-2xl z-10 relative">
                            <img
                                src={profile.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.email}`}
                                alt="Profile"
                                className="h-full w-full rounded-xl object-cover bg-slate-50 border border-slate-100"
                            />
                            {/* Avatar Upload */}
                            <button
                                onClick={() => avatarInputRef.current?.click()}
                                className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl opacity-0 group-hover/avatar:opacity-100 transition-all text-white"
                            >
                                <Camera className="h-8 w-8" />
                            </button>
                            <input type="file" ref={avatarInputRef} hidden accept="image/*" onChange={(e) => handleFileUpload(e, 'avatar')} />
                        </div>
                    </div>

                    {/* User Info (Editable) */}
                    <div className="mb-0 ml-6 pb-0 relative z-0 flex-1 min-w-[300px]">
                        {isEditing ? (
                            <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-200 mt-4 space-y-3 absolute -top-4 w-full z-20">
                                <input
                                    className="w-full font-bold text-xl border-b border-slate-300 pb-1 focus:outline-none focus:border-indigo-500"
                                    value={profile.username}
                                    onChange={e => setProfile({ ...profile, username: e.target.value })}
                                    placeholder="Username"
                                />
                                <input
                                    className="w-full text-sm border-b border-slate-300 pb-1 focus:outline-none focus:border-indigo-500"
                                    value={profile.university}
                                    onChange={e => setProfile({ ...profile, university: e.target.value })}
                                    placeholder="University Name"
                                />
                                <input
                                    className="w-full text-sm border-b border-slate-300 pb-1 focus:outline-none focus:border-indigo-500"
                                    value={profile.department}
                                    onChange={e => setProfile({ ...profile, department: e.target.value })}
                                    placeholder="Department"
                                />
                                <div className="flex justify-end gap-2 pt-2">
                                    <button onClick={() => setIsEditing(false)} className="text-sm text-slate-500 hover:text-slate-800">Cancel</button>
                                    <button onClick={handleUpdateProfile} className="text-sm bg-indigo-600 text-white px-3 py-1 rounded-lg">Save</button>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-sm border border-white/50 mt-12 min-w-[250px]">
                                <h1 className="text-3xl font-bold text-slate-900 leading-tight">
                                    {profile.username || 'Student'}
                                </h1>
                                <div className="flex items-center gap-2 text-slate-600 mt-1 text-sm font-medium">
                                    <School className="h-4 w-4" />
                                    <span>{profile.university || 'University Unknown'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-500 text-sm">
                                    <Building className="h-4 w-4" />
                                    <span>{profile.department || 'Department Unknown'}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {!isEditing && (
                    <div className="absolute bottom-4 right-8">
                        <button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 font-semibold shadow-lg rounded-xl hover:bg-slate-50 transition-all border border-slate-200"
                        >
                            <Edit className="h-4 w-4" />
                            <span>Edit Profile</span>
                        </button>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
                {/* Left Side: Stats */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                            <Award className="h-5 w-5 text-indigo-500" />
                            Community Impact
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                <span className="text-slate-600 font-medium">Reports</span>
                                <span className="font-bold text-slate-900 text-lg">{stats.reports}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                <span className="text-slate-600 font-medium">Votes</span>
                                <span className="font-bold text-slate-900 text-lg">{stats.votes}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                <span className="text-slate-600 font-medium">Resolved</span>
                                <span className="font-bold text-emerald-600 text-lg">{stats.resolved}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <h3 className="font-bold text-slate-900 mb-4">Info</h3>
                        <div className="space-y-3 text-sm text-slate-600">
                            <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-slate-400" />
                                <span>Istanbul, TR</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-slate-400" />
                                <span>Joined {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Activity */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <h3 className="font-bold text-slate-900 mb-6">Recent Activity</h3>
                        <div className="space-y-6">
                            {activities.length === 0 ? (
                                <p className="text-slate-500 italic p-4 text-center">No recent activity found.</p>
                            ) : (
                                activities.map(act => (
                                    <div key={`${act.type}-${act.id}`} className="flex gap-4 group">
                                        <div className={clsx(
                                            "h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors",
                                            act.type === 'post' ? "bg-indigo-50 text-indigo-600" :
                                                act.type === 'vote' ? "bg-amber-50 text-amber-600" :
                                                    "bg-sky-50 text-sky-600"
                                        )}>
                                            {act.type === 'post' && <Edit className="h-6 w-6" />}
                                            {act.type === 'vote' && <Award className="h-6 w-6" />}
                                            {act.type === 'comment' && <CheckCircle className="h-6 w-6" />}
                                        </div>
                                        <div>
                                            <p className="text-slate-900 font-medium">{act.title}</p>
                                            <p className="text-sm text-slate-500 mt-0.5">{act.description}</p>
                                            <p className="text-xs text-slate-400 mt-2">
                                                {new Date(act.date).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
