
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import { MapPin, Clock, ArrowLeft, Send, School, Building } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

type Comment = {
    id: string
    content: string
    created_at: string
    user_id: string
    profiles: { username: string, avatar_url: string }
}

type Report = {
    id: string
    title: string
    description: string
    status: string
    location: string
    university?: string
    campus?: string
    image_url?: string
    created_at: string
    votes: number
    category: string
    user_id: string
    profiles: { username: string }
}

export default function ReportDetails() {
    const { id } = useParams()
    const { user } = useAuth()
    const [report, setReport] = useState<Report | null>(null)
    const [comments, setComments] = useState<Comment[]>([])
    const [newComment, setNewComment] = useState('')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (id) {
            fetchReport()
            fetchComments()
        }
    }, [id])

    const fetchReport = async () => {
        try {
            const { data } = await api.get(`/reports/${id}`)
            setReport(data)
        } catch (error) {
            console.error("Failed to fetch report", error)
        } finally {
            setLoading(false)
        }
    }

    const fetchComments = async () => {
        try {
            const { data } = await api.get(`/reports/${id}/comments`)
            setComments(data || [])
        } catch (error) {
            console.error("Failed to fetch comments", error)
        }
    }

    const handlePostComment = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newComment.trim() || !user) return

        try {
            await api.post('/comments', {
                report_id: id,
                content: newComment
            })
            setNewComment('')
            fetchComments()
        } catch (error) {
            console.error("Failed to post comment", error)
            alert("Failed to post comment")
        }
    }

    if (loading) return <div className="p-12 text-center">Loading...</div>
    if (!report) return <div className="p-12 text-center">Report not found</div>

    return (
        <div className="max-w-5xl mx-auto">
            <Link to="/" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors">
                <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                        {/* Image Header */}
                        {report.image_url && (
                            <div className="h-64 sm:h-80 w-full bg-slate-100 relative">
                                <img
                                    src={report.image_url}
                                    alt={report.title}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                <div className="absolute bottom-6 left-6 right-6">
                                    <h1 className="text-3xl font-bold text-white mb-2 shadow-sm">{report.title}</h1>
                                </div>
                            </div>
                        )}

                        <div className="p-8">
                            {!report.image_url && (
                                <h1 className="text-3xl font-bold text-slate-900 mb-6">{report.title}</h1>
                            )}

                            <div className="flex flex-wrap items-center gap-3 mb-6">
                                <span className="bg-sky-50 text-sky-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide border border-sky-100">
                                    {report.category}
                                </span>
                                <span className="text-sm text-slate-500 flex items-center gap-1.5">
                                    <Clock className="h-4 w-4" />
                                    {new Date(report.created_at).toLocaleDateString(undefined, {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </span>
                            </div>

                            <p className="text-slate-600 leading-relaxed text-lg mb-8">
                                {report.description}
                            </p>

                            <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 space-y-3">
                                <div className="flex items-center gap-3 text-sm text-slate-600">
                                    <School className="h-5 w-5 text-indigo-500" />
                                    <span className="font-medium text-slate-900">University:</span>
                                    <span>{report.university || 'Not Specified'}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-600">
                                    <Building className="h-5 w-5 text-indigo-500" />
                                    <span className="font-medium text-slate-900">Campus:</span>
                                    <span>{report.campus || 'Not Specified'}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-600">
                                    <MapPin className="h-5 w-5 text-indigo-500" />
                                    <span className="font-medium text-slate-900">Location:</span>
                                    <span>{report.location}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Comments Section */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                        <h3 className="text-xl font-bold text-slate-900 mb-6">Discussion</h3>

                        <div className="space-y-6 mb-8">
                            {comments.map(comment => (
                                <div key={comment.id} className="flex gap-4 group">
                                    <img
                                        src={comment.profiles?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${comment.profiles?.username}`}
                                        className="h-10 w-10 rounded-full bg-slate-100 object-cover ring-2 ring-white shadow-sm"
                                    />
                                    <div className="flex-1 bg-slate-50 rounded-2xl rounded-tl-none p-4 group-hover:bg-slate-100 transition-colors">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="font-semibold text-slate-900">{comment.profiles?.username || 'Anonymous'}</span>
                                            <span className="text-xs text-slate-500">
                                                {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                                            </span>
                                        </div>
                                        <p className="text-slate-700">{comment.content}</p>
                                    </div>
                                </div>
                            ))}

                            {comments.length === 0 && <p className="text-slate-500 text-center py-4 italic">No comments yet. Be the first to join the conversation.</p>}
                        </div>

                        <form onSubmit={handlePostComment} className="relative">
                            <input
                                type="text"
                                value={newComment}
                                onChange={e => setNewComment(e.target.value)}
                                placeholder="Add a comment..."
                                className="w-full pl-5 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder-slate-400"
                            />
                            <button
                                type="submit"
                                className="absolute right-2 top-2 p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            >
                                <Send className="h-5 w-5" />
                            </button>
                        </form>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-24">
                        <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-6 pb-4 border-b border-slate-100">Status Timeline</h3>
                        <div className="relative pl-4 border-l-2 border-slate-100 space-y-10">
                            {['Unsolved', 'Solved'].map((step, idx) => {
                                const isSolved = ['Solved', 'Resolved'].includes(report.status)
                                const isActive = step === 'Unsolved' || (step === 'Solved' && isSolved)

                                return (
                                    <div key={step} className="relative">
                                        <div className={`absolute -left-[21px] h-3 w-3 rounded-full ring-4 ring-white border-2 transition-all duration-300 ${isActive ? 'bg-indigo-600 border-indigo-600 scale-110' : 'bg-slate-200 border-slate-300'
                                            }`} />
                                        <div className={`transition-all duration-300 ${isActive ? 'translate-x-1' : 'opacity-50'}`}>
                                            <p className={`text-sm font-semibold ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                                                {step}
                                            </p>
                                            {step === 'Unsolved' && !isSolved && <p className="text-xs text-slate-500 mt-1">Issue is currently active.</p>}
                                            {step === 'Solved' && isSolved && (
                                                <p className="text-xs text-emerald-600 mt-1 font-medium bg-emerald-50 inline-block px-2 py-1 rounded-md border border-emerald-100">
                                                    Resolved Successfully!
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
