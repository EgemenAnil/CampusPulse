
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import { Send, Loader2, MapPin, Building, School, Image as ImageIcon, X, AlertCircle, Lightbulb } from 'lucide-react'
import { clsx } from 'clsx'

export default function SubmitPulse() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [submissionType, setSubmissionType] = useState<'issue' | 'suggestion'>('issue')

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Infrastructure',
        location: '',
        university: '',
        campus: ''
    })

    const issueCategories = ['Infrastructure', 'Food', 'Academic', 'Safety', 'Cleaning', 'Other']
    const suggestionCategories = ['Infrastructure', 'Food', 'Academic', 'Safety', 'Cleaning', 'Social', 'Other']

    const categories = submissionType === 'issue' ? issueCategories : suggestionCategories

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setImageFile(file)
            setImagePreview(URL.createObjectURL(file))
        }
    }

    const removeImage = () => {
        setImageFile(null)
        setImagePreview(null)
    }



    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user) return

        setLoading(true)

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('title', formData.title);
            formDataToSend.append('description', formData.description);
            formDataToSend.append('category', formData.category);
            formDataToSend.append('location', formData.location);
            formDataToSend.append('university', formData.university);
            formDataToSend.append('campus', formData.campus);
            formDataToSend.append('type', submissionType);

            if (imageFile) {
                formDataToSend.append('image', imageFile);
            }

            // API handles upload and insert
            await api.post('/reports', formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            navigate(submissionType === 'suggestion' ? '/suggestions' : '/')
        } catch (error: any) {
            const msg = error.response?.data?.error || error.message || 'Error submitting report';
            alert(msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-3xl mx-auto">
            <div className="mb-8 text-center">
                <div className="inline-flex items-center justify-center p-3 bg-indigo-50 rounded-full mb-4">
                    <Send className="h-6 w-6 text-indigo-600" />
                </div>
                <h1 className="text-3xl font-bold font-display text-slate-900">Submit a Pulse</h1>
                <p className="text-slate-500 mt-2 text-lg">Speak up to help improve your campus life.</p>
            </div>

            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                <form onSubmit={handleSubmit} className="p-8 space-y-8">

                    {/* Type Selector */}
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={() => { setSubmissionType('issue'); setFormData({ ...formData, category: 'Infrastructure' }) }}
                            className={clsx(
                                "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                                submissionType === 'issue'
                                    ? "border-red-500 bg-red-50 text-red-700"
                                    : "border-slate-100 bg-white text-slate-500 hover:bg-slate-50"
                            )}
                        >
                            <AlertCircle className="h-6 w-6 mb-2" />
                            <span className="font-bold">Report Issue</span>
                            <span className="text-xs opacity-75">Something is broken</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => { setSubmissionType('suggestion'); setFormData({ ...formData, category: 'Infrastructure' }) }}
                            className={clsx(
                                "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                                submissionType === 'suggestion'
                                    ? "border-amber-500 bg-amber-50 text-amber-700"
                                    : "border-slate-100 bg-white text-slate-500 hover:bg-slate-50"
                            )}
                        >
                            <Lightbulb className="h-6 w-6 mb-2" />
                            <span className="font-bold">Make Suggestion</span>
                            <span className="text-xs opacity-75">Idea for improvement</span>
                        </button>
                    </div>

                    {/* Section 1: Basic Info */}
                    <div className="space-y-6">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                            <span className="w-6 h-[1px] bg-slate-200"></span> Basic Information
                        </h3>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Title</label>
                            <input
                                type="text"
                                required
                                className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder-slate-400"
                                placeholder={submissionType === 'issue' ? "e.g., Broken Projector" : "e.g., Extend Library Hours"}
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">University</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                        <School className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        placeholder="University Name"
                                        value={formData.university}
                                        onChange={e => setFormData({ ...formData, university: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Campus</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                        <Building className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        placeholder="Main Campus"
                                        value={formData.campus}
                                        onChange={e => setFormData({ ...formData, campus: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Details */}
                    <div className="space-y-6">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                            <span className="w-6 h-[1px] bg-slate-200"></span> Details
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Category</label>
                                <select
                                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                >
                                    {categories.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Specific Location</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                        <MapPin className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        placeholder="e.g., Library 2nd Floor"
                                        value={formData.location}
                                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
                            <textarea
                                required
                                rows={4}
                                className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                                placeholder="Describe details..."
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        {/* Image Upload */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Photo Evidence (Optional)</label>
                            {!imagePreview ? (
                                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-300 border-dashed rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <ImageIcon className="w-8 h-8 text-slate-400 mb-2" />
                                        <p className="text-sm text-slate-500"><span className="font-semibold text-indigo-600">Click to upload</span> or drag and drop</p>
                                    </div>
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                </label>
                            ) : (
                                <div className="relative w-full h-48 bg-slate-100 rounded-xl overflow-hidden group">
                                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={removeImage}
                                        className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => navigate('/')}
                            className="px-6 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-50 rounded-xl transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 px-8 py-2.5 bg-slate-900 text-white rounded-xl font-semibold shadow-lg shadow-slate-900/20 hover:shadow-slate-900/30 hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <Send className="h-5 w-5" />}
                            Submit
                        </button>
                    </div>

                </form>
            </div>
        </div>
    )
}
