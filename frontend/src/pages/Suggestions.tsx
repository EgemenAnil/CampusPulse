
import { useEffect, useState } from 'react'
import api from '../lib/api'
import { MapPin, ThumbsUp, MessageSquare, Clock, Filter, School, Lightbulb, Building } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { useAuth } from '../contexts/AuthContext'

type Report = {
    id: string
    title: string
    description: string
    category: string
    status: string
    location: string
    university?: string
    campus?: string
    image_url?: string
    votes: number
    created_at: string
    user_id: string
    profiles: { username: string }
}

export default function Suggestions() {
    const { user } = useAuth()
    const [reports, setReports] = useState<Report[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('All')
    const [userVotes, setUserVotes] = useState<Set<string>>(new Set())

    const categories = ['All', 'Infrastructure', 'Food', 'Academic', 'Safety', 'Cleaning', 'Social', 'Other']

    useEffect(() => {
        fetchReports()
    }, [filter, user?.id])

    const fetchReports = async () => {
        try {
            const params: any = { type: 'suggestion' }
            if (filter !== 'All') params.category = filter

            const { data } = await api.get('/reports', { params })

            if (data) {
                setReports(data)

                if (user) {
                    try {
                        const { data: votesData } = await api.get('/votes/user')
                        if (votesData) {
                            // Filter votes only for these reports if needed, but currently API returns all user votes
                            // Client side filtering is fine or just add all to set
                            setUserVotes(new Set(votesData.map((v: any) => v.report_id)))
                        }
                    } catch (e) {
                        console.error("Failed to fetch user votes", e)
                    }
                }
            }
        } catch (error) {
            console.error("Failed to fetch suggestions", error)
        } finally {
            setLoading(false)
        }
    }

    const handleUpvote = async (reportId: string, currentVotes: number) => {
        if (!user) return

        const hasVoted = userVotes.has(reportId)

        // Optimistic UI update
        setReports(prev => prev.map(r => r.id === reportId ? {
            ...r,
            votes: hasVoted ? r.votes - 1 : r.votes + 1
        } : r))

        // Update local tracking
        const newVotes = new Set(userVotes)
        if (hasVoted) {
            newVotes.delete(reportId)
        } else {
            newVotes.add(reportId)
        }
        setUserVotes(newVotes)

        try {
            await api.post(`/reports/${reportId}/vote`)
        } catch (error) {
            console.error("Failed to vote", error)
            // Revert on error could be added here
        }
    }

    return (
        <div className="space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                        <Lightbulb className="h-8 w-8 text-amber-500" />
                        Campus Suggestions
                    </h1>
                    <p className="text-slate-500 text-lg">Ideas and improvements proposed by students.</p>
                </div>

                <div className="flex gap-4">
                    <Link to="/submit" className="btn-primary flex items-center gap-2 group bg-amber-500 hover:bg-amber-600 border-amber-600">
                        <span className="text-xl leading-none font-light mb-0.5">+</span>
                        <span>New Idea</span>
                    </Link>
                </div>
            </div>

            {/* Category Filters */}
            <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-slate-200 shadow-sm flex-shrink-0 text-slate-400">
                    <Filter className="h-4 w-4" />
                </div>
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setFilter(cat)}
                        className={clsx(
                            "px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 border",
                            filter === cat
                                ? "bg-amber-500 text-white border-amber-600 shadow-md transform scale-105"
                                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        )}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading && <div className="col-span-full text-center py-20 text-slate-500">Loading suggestions...</div>}

                {!loading && reports.length === 0 && (
                    <div className="col-span-full text-center py-20 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <p className="text-slate-500 text-lg">No suggestions found. Be the first to share an idea!</p>
                        <button onClick={() => { setFilter('All') }} className="text-amber-600 font-medium mt-2 hover:underline">Clear filters</button>
                    </div>
                )}

                {reports.map((report) => (
                    <div key={report.id} className="glass-card rounded-2xl p-0 flex flex-col h-full group overflow-hidden border-t-4 border-t-amber-400">

                        {/* Image Preview if exists */}
                        {report.image_url && (
                            <div className="h-48 w-full bg-slate-100 relative overflow-hidden">
                                <img
                                    src={report.image_url}
                                    alt={report.title}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-60"></div>
                            </div>
                        )}

                        <div className="p-6 flex-1 flex flex-col">
                            <div className="flex items-center justify-between mb-4">
                                <span className={clsx(
                                    "px-3 py-1 text-xs font-bold uppercase tracking-wide rounded-lg",
                                    "bg-amber-50 text-amber-700 border border-amber-100"
                                )}>
                                    {report.category}
                                </span>
                                <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md">
                                    <Clock className="h-3 w-3" />
                                    {formatDistanceToNow(new Date(report.created_at))} ago
                                </span>
                            </div>

                            <Link to={`/reports/${report.id}`} className="block group/title mb-2">
                                <h3 className="font-display font-bold text-xl text-slate-900 group-hover/title:text-amber-600 transition-colors line-clamp-2">
                                    {report.title}
                                </h3>
                            </Link>

                            <p className="text-slate-500 text-sm mb-5 line-clamp-3 leading-relaxed flex-1">
                                {report.description}
                            </p>

                            <div className="flex flex-col gap-2 mt-auto">
                                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                    <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                        <School className="h-3 w-3 text-slate-500" />
                                    </div>
                                    <span className="truncate">{report.university || 'University Unknown'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                    <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                        <MapPin className="h-3 w-3 text-slate-500" />
                                    </div>
                                    <span className="truncate">
                                        {report.campus ? `${report.campus} • ` : ''}
                                        {report.location || 'Unknown'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 rounded-b-2xl flex items-center justify-between backdrop-blur-sm">
                            <div className="flex items-center gap-2">
                                <span className={clsx(
                                    "flex h-2.5 w-2.5 rounded-full relative",
                                    ['Solved', 'Resolved'].includes(report.status) ? 'bg-emerald-500' : 'bg-amber-500'
                                )}>
                                    {report.status === 'Unsolved' && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>}
                                </span>
                                <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">{report.status}</span>
                            </div>

                            <div className="flex items-center gap-3">
                                <Link to={`/reports/${report.id}`} className="group/btn p-2 text-slate-400 hover:text-amber-500 transition-colors relative">
                                    <MessageSquare className="h-5 w-5" />
                                </Link>
                                <button
                                    onClick={() => {
                                        if (['Solved', 'Resolved'].includes(report.status)) return
                                        handleUpvote(report.id, report.votes)
                                    }}
                                    disabled={['Solved', 'Resolved'].includes(report.status)}
                                    className={clsx(
                                        "flex items-center gap-2 px-3 py-1.5 rounded-lg border shadow-sm text-sm font-bold transition-all",
                                        ['Solved', 'Resolved'].includes(report.status)
                                            ? "bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed opacity-70"
                                            : "active:scale-95",
                                        !['Solved', 'Resolved'].includes(report.status) && userVotes.has(report.id)
                                            ? "bg-amber-50 border-amber-200 text-amber-600 shadow-amber-100"
                                            : !['Solved', 'Resolved'].includes(report.status) && "bg-white border-slate-200 text-slate-600 hover:border-amber-200 hover:text-amber-600 hover:shadow-amber-100"
                                    )}
                                    title={['Solved', 'Resolved'].includes(report.status) ? "Voting is closed for resolved items" : "Vote"}
                                >
                                    <ThumbsUp className={clsx("h-4 w-4", userVotes.has(report.id) && "fill-current")} />
                                    <span>{report.votes}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
