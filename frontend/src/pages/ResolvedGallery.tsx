
import { useEffect, useState } from 'react'
import api from '../lib/api'
import { CheckCircle, MapPin, Calendar, School } from 'lucide-react'
import { format } from 'date-fns'
import { Link } from 'react-router-dom'

type Report = {
    id: string
    title: string
    description: string
    location: string
    image_url: string
}

export default function ResolvedGallery() {
    const [reports, setReports] = useState<Report[]>([])
    const [loading, setLoading] = useState(true) // Added for the new code
    const [universityFilter, setUniversityFilter] = useState<string | null>(null) // Added for the new code

    useEffect(() => {
        // In a real app we fetch files with status='Resolved'
        // For MVP we can just query them
        const fetchSolvedReports = async () => {
            try {
                const params: any = { status: 'Solved,Resolved' }
                if (universityFilter) {
                    params.university = universityFilter
                }

                const { data } = await api.get('/reports', { params })
                setReports(data || [])
            } catch (error) {
                console.error("Failed to fetch resolved reports", error)
            } finally {
                setLoading(false)
            }
        }
        fetchSolvedReports()
    }, [universityFilter]) // universityFilter is already in dependencies

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="text-center md:text-left">
                    <h1 className="text-4xl font-bold text-slate-900 mb-2 font-display">Success Stories</h1>
                    <p className="text-slate-500 text-lg">See how we're making campus better, one fix at a time.</p>
                </div>

                {/* University Filter */}
                <div className="relative w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Filter by University..."
                        value={universityFilter || ''}
                        onChange={(e) => setUniversityFilter(e.target.value)}
                        className="w-full md:w-64 pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none shadow-sm"
                    />
                    <School className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {reports.map((report) => (
                    <div key={report.id} className="group relative bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300">
                        <div className="absolute top-4 right-4 z-10 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                            <CheckCircle className="h-3 w-3" />
                            RESOLVED
                        </div>

                        {report.image_url && (
                            <div className="h-48 bg-slate-200 w-full overflow-hidden">
                                <img
                                    src={report.image_url}
                                    alt={report.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                            </div>
                        )}

                        <div className="p-6">
                            <h3 className="font-bold text-xl text-gray-900 mb-2">{report.title}</h3>
                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">{report.description}</p>

                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                    <MapPin className="h-4 w-4" />
                                    {report.location}
                                </div>
                                <Link to={`/reports/${report.id}`} className="text-primary font-semibold text-sm hover:underline">
                                    View Details
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}

                {reports.length === 0 && (
                    <div className="col-span-full border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center">
                        <div className="mx-auto h-16 w-16 bg-green-50 rounded-full flex items-center justify-center mb-4">
                            <CheckCircle className="h-8 w-8 text-green-500" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">No resolved issues yet</h3>
                        <p className="text-gray-500 mt-1">
                            Mark reports as 'Resolved' in "Manage Reports" to see them here!
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
