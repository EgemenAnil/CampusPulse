
import { useEffect, useState } from 'react'
import api from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'
import { MapPin, Clock, ArrowRight } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

type Report = {
    id: string
    title: string
    description: string
    status: string
    location: string
    created_at: string
    votes: number
}

export default function MyIssues() {
    const { user } = useAuth()
    const [reports, setReports] = useState<Report[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (user) {
            fetchMyReports()
        }
    }, [user])

    const fetchMyReports = async () => {
        try {
            const { data } = await api.get('/reports/mine')
            if (data) {
                setReports(data)
            }
        } catch (error) {
            console.error("Failed to fetch reports", error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <div className="p-8 text-center">Loading...</div>

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">My Tracked Issues</h1>
                <p className="text-gray-500 mt-1">Issues you have reported</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {reports.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        You haven't reported any issues yet.
                        <div className="mt-4">
                            <Link to="/submit" className="text-primary hover:underline font-medium">Report an Issue</Link>
                        </div>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {reports.map((report) => (
                            <div key={report.id} className="p-6 hover:bg-gray-50 transition-colors">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 min-w-0 pr-4">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${['Resolved', 'Solved'].includes(report.status) ? 'bg-green-100 text-green-700' :
                                                report.status === 'Under Review' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-gray-100 text-gray-600'
                                                }`}>
                                                {report.status}
                                            </span>
                                            <span className="text-xs text-gray-400 flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {formatDistanceToNow(new Date(report.created_at), { addSuffix: true })}
                                            </span>
                                        </div>
                                        <Link to={`/reports/${report.id}`} className="block">
                                            <h3 className="text-lg font-semibold text-gray-900 truncate">{report.title}</h3>
                                        </Link>
                                        <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                            <MapPin className="h-3 w-3" /> {report.location || 'Unknown'}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-center">
                                            <span className="block text-lg font-bold text-gray-900">{report.votes}</span>
                                            <span className="text-xs text-gray-500">Votes</span>
                                        </div>
                                        <Link to={`/reports/${report.id}`} className="p-2 text-gray-400 hover:text-primary">
                                            <ArrowRight className="h-5 w-5" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
