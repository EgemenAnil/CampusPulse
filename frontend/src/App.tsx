import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/Dashboard'
import SubmitPulse from './pages/SubmitPulse'
import MyIssues from './pages/MyIssues'
import ManageReports from './pages/ManageReports'
import ReportDetails from './pages/ReportDetails'
import ResolvedGallery from './pages/ResolvedGallery'
import CampusAnalytics from './pages/CampusAnalytics'
import PriorityVoting from './pages/PriorityVoting'
import Suggestions from './pages/Suggestions'
import Profile from './pages/Profile'

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route path="/" element={
                        <ProtectedRoute>
                            <Layout>
                                <Dashboard />
                            </Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/submit" element={
                        <ProtectedRoute>
                            <Layout>
                                <SubmitPulse />
                            </Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/my-issues" element={
                        <ProtectedRoute>
                            <Layout>
                                <MyIssues />
                            </Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/manage" element={
                        <ProtectedRoute>
                            <Layout>
                                <ManageReports />
                            </Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/reports/:id" element={
                        <ProtectedRoute>
                            <Layout>
                                <ReportDetails />
                            </Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/resolved" element={
                        <ProtectedRoute>
                            <Layout>
                                <ResolvedGallery />
                            </Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/analytics" element={
                        <ProtectedRoute>
                            <Layout>
                                <CampusAnalytics />
                            </Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/top-rated" element={
                        <ProtectedRoute>
                            <Layout>
                                <PriorityVoting />
                            </Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/suggestions" element={
                        <ProtectedRoute>
                            <Layout>
                                <Suggestions />
                            </Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/profile" element={
                        <ProtectedRoute>
                            <Layout>
                                <Profile />
                            </Layout>
                        </ProtectedRoute>
                    } />

                    {/* Placeholders for other routes - will act as 404s/redirects for now or can point to Dashboard */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}

export default App
