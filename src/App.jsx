import { Navigate, Route, Routes } from 'react-router-dom'
import Footer from './components/Footer.jsx'
import GuestRoute from './components/GuestRoute.jsx'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ManagerPage from './pages/ManagerPage.jsx'
import MyUseCasesPage from './pages/MyUseCasesPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import UseCaseFormPage from './pages/UseCaseFormPage.jsx'

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<MyUseCasesPage />} />
            <Route path="/use-cases/new" element={<UseCaseFormPage key="new" />} />
            <Route path="/use-cases/:id/edit" element={<UseCaseFormPage />} />
            <Route element={<ProtectedRoute role="manager" />}>
              <Route path="/manager" element={<ManagerPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </div>
  )
}

export default App
