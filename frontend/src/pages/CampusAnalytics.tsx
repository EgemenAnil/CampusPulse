
import { useEffect, useState } from 'react'
import api from '../lib/api'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { BarChart2, AlertCircle, Lightbulb } from 'lucide-react'
import { clsx } from 'clsx'

export default function CampusAnalytics() {
    const [categoryData, setCategoryData] = useState<{ name: string, value: number }[]>([])
    const [statusData, setStatusData] = useState<{ name: string, value: number }[]>([])
    const [activeTab, setActiveTab] = useState<'issue' | 'suggestion'>('issue')

    useEffect(() => {
        fetchStats()
    }, [activeTab])

    const fetchStats = async () => {
        try {
            const { data: reports } = await api.get('/reports', {
                params: { type: activeTab }
            })

            if (reports) {
                // Process Categories
                const catCount: Record<string, number> = {}
                reports.forEach((r: any) => {
                    catCount[r.category] = (catCount[r.category] || 0) + 1
                })
                setCategoryData(Object.entries(catCount).map(([name, value]) => ({ name, value })))

                // Process Status
                const statusCount: Record<string, number> = {}
                reports.forEach((r: any) => {
                    statusCount[r.status] = (statusCount[r.status] || 0) + 1
                })
                setStatusData(Object.entries(statusCount).map(([name, value]) => ({ name, value })))
            }
        } catch (error) {
            console.error("Failed to fetch analytics", error)
        }
    }

    const COLORS = ['#001F3F', '#003366', '#FF851B', '#FF4136', '#85144b', '#3D9970'];

    return (
        <div className="max-w-6xl mx-auto">
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Campus Analytics</h1>
                    <p className="text-gray-500 mt-1">Real-time insights into campus facilities and student needs</p>
                </div>

                {/* Tabs */}
                <div className="flex items-center p-1 bg-slate-100 rounded-xl self-start md:self-auto">
                    <button
                        onClick={() => setActiveTab('issue')}
                        className={clsx(
                            "px-6 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2",
                            activeTab === 'issue' ? "bg-white shadow text-slate-900" : "text-slate-500 hover:text-slate-900"
                        )}
                    >
                        <AlertCircle className="h-4 w-4" />
                        Issues
                    </button>
                    <button
                        onClick={() => setActiveTab('suggestion')}
                        className={clsx(
                            "px-6 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2",
                            activeTab === 'suggestion' ? "bg-white shadow text-slate-900" : "text-slate-500 hover:text-slate-900"
                        )}
                    >
                        <Lightbulb className="h-4 w-4" />
                        Suggestions
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Category Distribution */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-gray-900">
                            {activeTab === 'issue' ? 'Issues' : 'Suggestions'} by Category
                        </h3>
                        <BarChart2 className="h-5 w-5 text-gray-400" />
                    </div>
                    {categoryData.length > 0 ? (
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-80 w-full flex items-center justify-center text-slate-400 italic">
                            No data available
                        </div>
                    )}
                </div>

                {/* Status Overview */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-gray-900">Resolution Status</h3>
                        <BarChart2 className="h-5 w-5 text-gray-400" />
                    </div>
                    {statusData.length > 0 ? (
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={statusData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="value" fill={activeTab === 'issue' ? "#001F3F" : "#F59E0B"} radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-80 w-full flex items-center justify-center text-slate-400 italic">
                            No data available
                        </div>
                    )}
                </div>

                {/* Key Metrics / Summary Cards */}
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                        <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Total {activeTab === 'issue' ? 'Issues' : 'Suggestions'}</p>
                        <p className="text-4xl font-bold text-primary mt-2">
                            {categoryData.reduce((acc, curr) => acc + curr.value, 0)}
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                        <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Resolution Rate</p>
                        <p className="text-4xl font-bold text-green-600 mt-2">
                            {(() => {
                                const total = statusData.reduce((acc, curr) => acc + curr.value, 0)
                                const resolved = statusData.find(s => s.name === 'Resolved' || s.name === 'Solved')?.value || 0
                                return total ? Math.round((resolved / total) * 100) : 0
                            })()}%
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                        <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Top Category</p>
                        <p className="text-2xl font-bold text-highlight mt-2 truncate px-2">
                            {[...categoryData].sort((a, b) => {
                                if (b.value === a.value) return a.name.localeCompare(b.name)
                                return b.value - a.value
                            })[0]?.name || 'N/A'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
