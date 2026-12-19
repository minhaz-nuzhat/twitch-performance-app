import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { HashRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'

import AppShell      from './components/layout/AppShell'
import TrainerShell  from './components/layout/TrainerShell'
import Login         from './pages/Login'
import PrototypeHome from './pages/PrototypeHome'
import Dashboard     from './pages/ClientDashboard'
import Performance   from './pages/Performance'
import Training      from './pages/Training'
import Nutrition     from './pages/NutritionPlan'
import Progress      from './pages/ClientProgress'
import Messages      from './pages/Messages'
import Profile       from './pages/Profile'
import Payment       from './pages/Payment'
import Settings      from './pages/Settings'
import ClientProfiling from './pages/ClientProfiling'
import Assessment     from './pages/Assessment'
import Onboarding     from './pages/ClientOnboarding'

import TrainerDashboard     from './pages/trainer/TrainerDashboard'
import Roster               from './pages/trainer/Roster'
import MemberDetail         from './pages/trainer/MemberDetail'
import AssessmentEntry      from './pages/trainer/AssessmentEntry'
import Programs             from './pages/trainer/Programs'
import ProgramBuilderPage   from './pages/trainer/ProgramBuilderPage'
import NutritionBuilderPage from './pages/trainer/NutritionBuilderPage'
import TrainerMessages      from './pages/trainer/TrainerMessages'
import TrainerAnalytics     from './pages/trainer/TrainerAnalytics'
import CoachUpload          from './pages/trainer/CoachUpload'
import UserFlow             from './pages/UserFlow'
import { ResearchProvider } from './research/ResearchContext'
import ResearchLayout from './research/Layout'
import ResearchDashboard from './research/Dashboard'
import ResearchOnboarding from './research/Onboarding'
import Workout from './research/Workout'
import CoachWorkspace from './research/CoachWorkspace'
import ResearchProgress from './research/Progress'
import DataScience from './research/DataScience'
import OriginalData from './research/OriginalData'
import Evidence from './research/Evidence'
import ResearchControls from './research/ResearchControls'
import FullAssessment from './research/FullAssessment'
import AssessmentProduct from './research/AssessmentProduct'
import PhysioProduct from './research/PhysioProduct'
import ExerciseLibrary from './research/ExerciseLibrary.jsx'
import Studies from './research/Studies'
import { CoachMessages, Nutrition as ResearchNutrition } from './research/MemberPages'
import { TrainingHome, TrainingPlan, TrainingCalendar, WorkoutHistory } from './research/TrainingProduct.jsx'
import PerformanceProduct from './research/PerformanceProduct.jsx'
import { ClientProfile, ClientSettings, Membership, Leaderboard } from './research/ClientAccount'
import ClientGuidance from './research/ClientGuidance'

// ── Auth guards ───────────────────────────────────────────────
function RequireAuth() {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen bg-tp-black flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-tp-border border-t-tp-red rounded-full animate-spin" />
        <p className="text-tp-muted text-xs">Loading…</p>
      </div>
    </div>
  )
  return user ? <Outlet /> : <Navigate to="/" replace />
}

function RequireMember() {
  const { user } = useAuth()
  if (user?.role === 'trainer') return <Navigate to="/trainer" replace />
  return <Outlet />
}

function RequireOnboarding() {
  const { user } = useAuth()
  if (!user?.onboardingCompleted) return <Navigate to="/onboarding" replace />
  return <Outlet />
}

function RequireTrainer() {
  const { user } = useAuth()
  if (user?.role !== 'trainer') return <Navigate to="/dashboard" replace />
  return <Outlet />
}

function ClientRedirect({ to }) {
  const location = useLocation()
  return <Navigate to={`${to}${location.search}`} state={location.state} replace />
}

function TrainingEntry() {
  const location = useLocation()
  return new URLSearchParams(location.search).has('guide') ? <ClientRedirect to="/experience/training/session" /> : <TrainingHome />
}

// ── Inner router — intercepts /userflow before auth guards ───
function AppRoutes() {
  const { pathname } = useLocation()
  if (pathname === '/userflow') return <UserFlow />

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<PrototypeHome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/research" element={<ResearchControls />} />
      <Route element={<ResearchLayout />}>
        <Route path="/experience" element={<ResearchDashboard />} />
        <Route path="/experience/setup" element={<ResearchOnboarding />} />
        <Route path="/experience/training" element={<TrainingEntry />} />
        <Route path="/experience/training/plan" element={<TrainingPlan />} />
        <Route path="/experience/training/calendar" element={<TrainingCalendar />} />
        <Route path="/experience/training/session" element={<Workout />} />
        <Route path="/experience/training/history" element={<WorkoutHistory />} />
        <Route path="/experience/training/history/:sessionId" element={<WorkoutHistory />} />
        <Route path="/experience/training/library" element={<ExerciseLibrary />} />
        <Route path="/experience/progress" element={<ResearchProgress />} />
        <Route path="/experience/progress/goals" element={<ResearchProgress />} />
        <Route path="/experience/progress/trends" element={<ResearchProgress />} />
        <Route path="/experience/progress/photos" element={<ResearchProgress />} />
        <Route path="/experience/performance" element={<PerformanceProduct />} />
        <Route path="/experience/progress/science" element={<DataScience />} />
        <Route path="/experience/progress/science/original" element={<OriginalData />} />
        <Route path="/experience/progress/studies" element={<Studies />} />
        <Route path="/experience/evidence" element={<Evidence />} />
        <Route path="/experience/assessment" element={<AssessmentProduct />} />
        <Route path="/experience/assessment/report" element={<FullAssessment />} />
        <Route path="/experience/physio" element={<PhysioProduct />} />
        <Route path="/experience/physio/report" element={<FullAssessment />} />
        <Route path="/experience/messages" element={<CoachMessages />} />
        <Route path="/experience/guidance" element={<ClientGuidance />} />
        <Route path="/experience/coach" element={<ClientRedirect to="/experience/messages" />} />
        <Route path="/experience/care" element={<ClientRedirect to="/experience/guidance" />} />
        <Route path="/experience/nutrition" element={<ResearchNutrition />} />
        <Route path="/experience/profile" element={<ClientProfile />} />
        <Route path="/experience/settings" element={<ClientSettings />} />
        <Route path="/experience/membership" element={<Membership />} />
        <Route path="/experience/leaderboard" element={<Leaderboard />} />
        <Route path="/experience/more" element={<ClientRedirect to="/experience/settings" />} />
        <Route path="/experience/account" element={<ClientRedirect to="/experience/settings" />} />
        <Route path="/coach" element={<CoachWorkspace />} />
        <Route path="/coach/assessment" element={<FullAssessment />} />
        <Route path="/coach/studies" element={<Studies />} />
      </Route>

      {/* Protected */}
      <Route element={<RequireAuth />}>
            {/* ── Member routes ── */}
            <Route element={<RequireMember />}>
              <Route path="/onboarding" element={<Onboarding />} />
              <Route element={<RequireOnboarding />}>
                <Route element={<AppShell />}>
                  <Route path="/dashboard"   element={<Dashboard   />} />
                  <Route path="/performance" element={<Performance />} />
                  <Route path="/training"    element={<Training    />} />
                  <Route path="/nutrition"   element={<Nutrition   />} />
                  <Route path="/progress"    element={<Progress    />} />
                  <Route path="/messages"    element={<Messages    />} />
                  <Route path="/profile"     element={<Profile     />} />
                  <Route path="/profiling"   element={<ClientProfiling />} />
                  <Route path="/assessment"  element={<Assessment     />} />
                  <Route path="/payment"     element={<Payment     />} />
                  <Route path="/settings"    element={<Settings    />} />
                </Route>
              </Route>
            </Route>

            {/* ── Trainer routes ── */}
            <Route element={<RequireTrainer />}>
              <Route element={<TrainerShell />}>
                <Route path="/trainer"                      element={<TrainerDashboard     />} />
                <Route path="/trainer/roster"               element={<Roster               />} />
                <Route path="/trainer/roster/:id"           element={<MemberDetail         />} />
                <Route path="/trainer/assessments"          element={<AssessmentEntry      />} />
                <Route path="/trainer/assessments/new"      element={<AssessmentEntry      />} />
                <Route path="/trainer/programs"             element={<Programs             />} />
                <Route path="/trainer/programs/new"         element={<ProgramBuilderPage   />} />
                <Route path="/trainer/nutrition/new"        element={<NutritionBuilderPage />} />
                <Route path="/trainer/messages"             element={<TrainerMessages      />} />
                <Route path="/trainer/analytics"            element={<TrainerAnalytics     />} />
                <Route path="/trainer/upload"               element={<CoachUpload          />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ResearchProvider>
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </ResearchProvider>
    </AuthProvider>
  )
}
