import Layout from "./Layout.jsx";

import DriverDashboard from "./DriverDashboard";

import JobBoard from "./JobBoard";

import FleetDashboard from "./FleetDashboard";

import DriverProfile from "./DriverProfile";

import MyApplications from "./MyApplications";

import JobDetails from "./JobDetails";

import FleetMap from "./FleetMap";

import DriverMap from "./DriverMap";

import ActivityFeed from "./ActivityFeed";

import MyDrivers from "./MyDrivers";

import JobManagement from "./JobManagement";

import DriverDiscovery from "./DriverDiscovery";

import AdminDashboard from "./AdminDashboard";

import DriverReviews from "./DriverReviews";

import Analytics from "./Analytics";

import ComplianceDashboard from "./ComplianceDashboard";

import Documents from "./Documents";

import Settings from "./Settings";

import SampleDataGenerator from "./SampleDataGenerator";

import NotFound from "./NotFound";

import GlobalSearch from "./GlobalSearch";

import PerformanceTimeline from "./PerformanceTimeline";

import AIRecommendations from "./AIRecommendations";

import Messages from "./Messages";

import Calendar from "./Calendar";

import UserManagement from "./UserManagement";

import DriverOnboarding from "./DriverOnboarding";

import FleetOnboarding from "./FleetOnboarding";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    DriverDashboard: DriverDashboard,
    
    JobBoard: JobBoard,
    
    FleetDashboard: FleetDashboard,
    
    DriverProfile: DriverProfile,
    
    MyApplications: MyApplications,
    
    JobDetails: JobDetails,
    
    FleetMap: FleetMap,
    
    DriverMap: DriverMap,
    
    ActivityFeed: ActivityFeed,
    
    MyDrivers: MyDrivers,
    
    JobManagement: JobManagement,
    
    DriverDiscovery: DriverDiscovery,
    
    AdminDashboard: AdminDashboard,
    
    DriverReviews: DriverReviews,
    
    Analytics: Analytics,
    
    ComplianceDashboard: ComplianceDashboard,
    
    Documents: Documents,
    
    Settings: Settings,
    
    SampleDataGenerator: SampleDataGenerator,
    
    NotFound: NotFound,
    
    GlobalSearch: GlobalSearch,
    
    PerformanceTimeline: PerformanceTimeline,
    
    AIRecommendations: AIRecommendations,
    
    Messages: Messages,
    
    Calendar: Calendar,
    
    UserManagement: UserManagement,
    
    DriverOnboarding: DriverOnboarding,
    
    FleetOnboarding: FleetOnboarding,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<DriverDashboard />} />
                
                
                <Route path="/DriverDashboard" element={<DriverDashboard />} />
                
                <Route path="/JobBoard" element={<JobBoard />} />
                
                <Route path="/FleetDashboard" element={<FleetDashboard />} />
                
                <Route path="/DriverProfile" element={<DriverProfile />} />
                
                <Route path="/MyApplications" element={<MyApplications />} />
                
                <Route path="/JobDetails" element={<JobDetails />} />
                
                <Route path="/FleetMap" element={<FleetMap />} />
                
                <Route path="/DriverMap" element={<DriverMap />} />
                
                <Route path="/ActivityFeed" element={<ActivityFeed />} />
                
                <Route path="/MyDrivers" element={<MyDrivers />} />
                
                <Route path="/JobManagement" element={<JobManagement />} />
                
                <Route path="/DriverDiscovery" element={<DriverDiscovery />} />
                
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                
                <Route path="/DriverReviews" element={<DriverReviews />} />
                
                <Route path="/Analytics" element={<Analytics />} />
                
                <Route path="/ComplianceDashboard" element={<ComplianceDashboard />} />
                
                <Route path="/Documents" element={<Documents />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/SampleDataGenerator" element={<SampleDataGenerator />} />
                
                <Route path="/NotFound" element={<NotFound />} />
                
                <Route path="/GlobalSearch" element={<GlobalSearch />} />
                
                <Route path="/PerformanceTimeline" element={<PerformanceTimeline />} />
                
                <Route path="/AIRecommendations" element={<AIRecommendations />} />
                
                <Route path="/Messages" element={<Messages />} />
                
                <Route path="/Calendar" element={<Calendar />} />
                
                <Route path="/UserManagement" element={<UserManagement />} />
                
                <Route path="/DriverOnboarding" element={<DriverOnboarding />} />
                
                <Route path="/FleetOnboarding" element={<FleetOnboarding />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}