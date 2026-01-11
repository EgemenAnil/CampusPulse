
import { Bell, Calendar, Info } from 'lucide-react'

export default function Announcements() {
    // Placeholder data for MVP
    const announcements = [
        {
            id: 1,
            title: 'Spring Semester Campus Maintenance Schedule',
            content: 'Maintenance teams will be working on the elevator systems in the Science Building from March 10-15. Please use the stairs or alternative lifts during this time.',
            date: 'March 8, 2026',
            type: 'Maintenance',
            priority: 'high'
        },
        {
            id: 2,
            title: 'New Dining Hall Hours',
            content: 'Starting next week, the Central Dining Hall will be open until 10 PM to accommodate late study sessions.',
            date: 'March 5, 2026',
            type: 'General',
            priority: 'normal'
        },
        {
            id: 3,
            title: 'Student Council Town Hall',
            content: 'Join us for a town hall meeting this Friday to discuss the upcoming campus Wi-Fi upgrades.',
            date: 'March 1, 2026',
            type: 'Event',
            priority: 'normal'
        }
    ]

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Announcements</h1>
                <p className="text-gray-500 mt-1">Updates from the University Administration</p>
            </div>

            <div className="space-y-6">
                {announcements.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                        <div className={`h-1.5 w-full ${item.priority === 'high' ? 'bg-red-500' : 'bg-primary'}`} />
                        <div className="p-6">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className={`px-2 py-0.5 text-xs font-bold uppercase tracking-wider rounded-sm ${item.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                            }`}>
                                            {item.type}
                                        </span>
                                        <span className="text-sm text-gray-500 flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            {item.date}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                                    <p className="text-gray-600 leading-relaxed">
                                        {item.content}
                                    </p>
                                </div>
                                <div className="ml-4 p-3 bg-gray-50 rounded-full">
                                    {item.type === 'Maintenance' ? <Info className="h-6 w-6 text-gray-400" /> : <Bell className="h-6 w-6 text-gray-400" />}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
