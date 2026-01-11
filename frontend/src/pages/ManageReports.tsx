
import { useEffect, useState } from 'react'
import api from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import { Trash2, Edit2, CheckCircle, XCircle } from 'lucide-react'

type Report = {
    id: string
    title: string
    status: string
    created_at: string
}

export default function ManageReports() {
    const { user } = useAuth()
    const [reports, setReports] = useState<Report[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (user) fetchReports()
    }, [user])

    const fetchReports = async () => {
        try {
            // Reusing the general reports endpoint (which lists all). 
            // WAIT, we want ONLY user's reports.
            // The current /api/reports fetches ALL reports (or filtered by category). 
            // We need an endpoint for "My Reports".
            // Let's add GET /api/reports?user=me (or similar) OR a new endpoint /api/user/reports.
            // The simplest is to modify /api/reports to check for a 'mine' query param? 
            // OR reuse the existing fetchReports in ManageReports BUT call a new endpoint like /api/reports/mine
            // For now let's assume I'll add /api/reports/mine to backend or update /api/reports logic.
            // Let's update backend logic in next step if needed, but for now I'll call /api/reports/mine and expect to implement it.
            const { data } = await api.get('/reports/mine')
            setReports(data || [])
        } catch (error) {
            console.error("Failed to fetch reports", error)
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this report?')) return

        try {
            await api.delete(`/reports/${id}`)
            setReports(reports.filter(r => r.id !== id))
        } catch (error) {
            console.error("Failed to delete report", error)
            alert("Failed to delete")
        }
    }

    const handleStatusToggle = async (id: string, currentStatus: string) => {
        const newStatus = currentStatus === 'Solved' ? 'Unsolved' : 'Solved'
        try {
            await api.put(`/reports/${id}/status`, { status: newStatus })
            setReports(reports.map(r => r.id === id ? { ...r, status: newStatus } : r))
        } catch (error) {
            console.error("Failed to update status", error)
            alert("Failed to update status")
        }
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Manage Reports</h1>
                    <p className="text-gray-500 mt-1">Edit or delete your submitted issues</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {reports.map((report) => (
                            <tr key={report.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">{report.title}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${report.status === 'Solved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                        }`}>
                                        {report.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {new Date(report.created_at).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button
                                        onClick={() => handleStatusToggle(report.id, report.status)}
                                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                                        title={report.status === 'Solved' ? "Mark as Unsolved" : "Mark as Solved"}
                                    >
                                        {report.status === 'Solved' ? <XCircle className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
                                    </button>
                                    <button
                                        onClick={() => handleDelete(report.id)}
                                        className="text-red-600 hover:text-red-900"
                                        title="Delete"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {reports.length === 0 && !loading && (
                    <div className="p-8 text-center text-gray-500">No reports found to manage.</div>
                )}
            </div>
        </div>
    )
}
