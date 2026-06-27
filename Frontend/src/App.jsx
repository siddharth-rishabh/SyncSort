import { Routes, Route } from 'react-router-dom'
import Login from './pages/Login.jsx'
import AuthCallback from './pages/AuthCallback.jsx'
import Dashboard from './pages/Dashboard.jsx'
import SenderAnalysis from './pages/SenderAnalysis.jsx'
import SenderReview from './pages/SenderReview.jsx'
import EmailDetail from './pages/EmailDetail.jsx'
import CleanupCandidates from './pages/CleanupCandidates.jsx'
import NotFound from './pages/NotFound.jsx'
import ProtectedRoute from './components/common/ProtectedRoute.jsx'
import Layout from './components/layout/Layout.jsx'
import ReviewQueue from "./pages/ReviewQueue.jsx";

function Protected({ children }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/" element={<Protected><Dashboard /></Protected>} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/senders" element={<Protected><SenderAnalysis /></Protected>} />
      <Route path="/senders/:sender" element={<Protected><SenderReview /></Protected>} />
      <Route path="/emails/:id" element={<Protected><EmailDetail /></Protected>} />
      <Route path="/cleanup" element={<Protected><CleanupCandidates /></Protected>} />
      <Route path="/review" element={<Protected><ReviewQueue /></Protected>}/>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
