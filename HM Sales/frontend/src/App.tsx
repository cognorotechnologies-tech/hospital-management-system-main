import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import LeadDetail from './pages/LeadDetail';
import Pipeline from './pages/Pipeline';
import FollowUps from './pages/FollowUps';
import Meetings from './pages/Meetings';
import ResponseLibrary from './pages/ResponseLibrary';
import Surveys from './pages/Surveys';
import SurveyBuilder from './pages/SurveyBuilder';
import TakeSurvey from './pages/TakeSurvey';
import LeadFinder from './pages/LeadFinder';
import Analytics from './pages/Analytics';
import Layout from './components/Layout';

function App() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

    return (
        <Routes>
            <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />

            {/* Public Survey Taking Route - No Auth Required */}
            <Route path="/surveys/:id/take" element={<TakeSurvey />} />

            <Route
                path="/"
                element={isAuthenticated ? <Layout /> : <Navigate to="/login" />}
            >
                <Route index element={<Dashboard />} />
                <Route path="leads" element={<Leads />} />
                <Route path="leads/:id" element={<LeadDetail />} />
                <Route path="lead-finder" element={<LeadFinder />} />
                <Route path="pipeline" element={<Pipeline />} />
                <Route path="follow-ups" element={<FollowUps />} />
                <Route path="meetings" element={<Meetings />} />
                <Route path="response-library" element={<ResponseLibrary />} />
                <Route path="surveys" element={<Surveys />} />
                <Route path="surveys/:id" element={<SurveyBuilder />} />
                <Route path="analytics" element={<Analytics />} />
            </Route>

            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
}

export default App;
