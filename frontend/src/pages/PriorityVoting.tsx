
import { useEffect, useState } from 'react'
import api from '../lib/api'
import { Trophy, ThumbsUp, MapPin, School, Filter, AlertCircle, Lightbulb } from 'lucide-react'
import { clsx } from 'clsx'
import { Link } from 'react-router-dom'

type Report = {
    id: string
    title: string
    category: string
    status: string
    votes: number
    university: string
    campus: string
}

export default function PriorityVoting() {
    const [reports, setReports] = useState<Report[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<'issue' | 'suggestion'>('issue')
    const [universityFilter, setUniversityFilter] = useState('')

    useEffect(() => {
        fetchTopReports()
    }, [activeTab, universityFilter])

    const fetchTopReports = async () => {
        try {
            const params: any = {
                type: activeTab,
                // Status not Solved or Resolved. We can filter for Unsolved,Under Review (assuming those are the only others)
                status: 'Unsolved,Under Review',
                sort: 'votes',
                limit: 50
            }
            if (universityFilter) {
                params.university = universityFilter
            }

            const { data } = await api.get('/reports', { params })
            setReports(data || [])
        } catch (error) {
            console.error("Failed to fetch top reports", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-bold text-slate-900 mb-2 font-display">Top Rated</h1>
                <p className="text-slate-500 text-lg">The most important issues and ideas as voted by the community.</p>
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">

                {/* Tabs */}
                <div className="flex items-center p-1 bg-slate-100 rounded-xl">
                    <button
                        onClick={() => setActiveTab('issue')}
                        className={clsx(
                            "px-6 py-2 rounded-lg text-sm font-semibold transition-all",
                            activeTab === 'issue' ? "bg-white shadow text-slate-900" : "text-slate-500 hover:text-slate-900"
                        )}
                    >
                        Top Issues
                    </button>
                    <button
                        onClick={() => setActiveTab('suggestion')}
                        className={clsx(
                            "px-6 py-2 rounded-lg text-sm font-semibold transition-all",
                            activeTab === 'suggestion' ? "bg-white shadow text-slate-900" : "text-slate-500 hover:text-slate-900"
                        )}
                    >
                        Top Suggestions
                    </button>
                </div>

                {/* University Filter */}
                <div className="relative w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Filter by University..."
                        value={universityFilter}
                        onChange={(e) => setUniversityFilter(e.target.value)}
                        className="w-full md:w-64 pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
                    />
                    <School className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                </div>
            </div>

            <div className="space-y-4">
                {activeTab === 'issue' && (
                    <div className="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-lg border border-red-100">
                        <AlertCircle className="h-5 w-5" />
                        <span className="font-semibold">Sorting by Highest Urgency (Vote Count)</span>
                    </div>
                )}
                {activeTab === 'suggestion' && (
                    <div className="flex items-center gap-2 p-4 bg-amber-50 text-amber-700 rounded-lg border border-amber-100">
                        <Lightbulb className="h-5 w-5" />
                        <span className="font-semibold">Sorting by Most Popular Ideas</span>
                    </div>
                )}


                {reports.map((report, index) => (
                    <div key={report.id} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex items-center gap-6 group hover:border-slate-300 transition-colors">

                        {/* Rank */}
                        <div className="flex-shrink-0 flex flex-col items-center justify-center w-16">
                            {index === 0 && <Trophy className="h-8 w-8 text-yellow-400 mb-1" />}
                            {index === 1 && <Trophy className="h-7 w-7 text-slate-400 mb-1" />}
                            {index === 2 && <Trophy className="h-7 w-7 text-amber-600 mb-1" />}
                            <span className={clsx(
                                "text-2xl font-bold",
                                index < 3 ? "text-slate-900" : "text-slate-400"
                            )}>#{index + 1}</span>
                        </div>

                        {/* Content */}
                        <div className="flex-1">
                            <span className={clsx(
                                "inline-block px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide mb-2",
                                activeTab === 'issue' ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"
                            )}>
                                {report.category}
                            </span>
                            <Link to={`/reports/${report.id}`}>
                                <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{report.title}</h3>
                            </Link>
                            <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                                <span className="flex items-center gap-1">
                                    <School className="h-4 w-4" />
                                    {report.university || 'Uni Unknown'}
                                </span>
                                <span className="flex items-center gap-1">
                                    <MapPin className="h-4 w-4" />
                                    {report.campus || 'Campus Unknown'}
                                </span>
                            </div>
                        </div>

                        {/* Votes */}
                        <div className="flex-shrink-0 text-center px-4">
                            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                                <ThumbsUp className="h-4 w-4 text-indigo-500" />
                                <span className="font-bold text-slate-900">{report.votes}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
