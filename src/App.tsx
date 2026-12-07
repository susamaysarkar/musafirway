import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, RequireAdminAuth } from './context/AuthContext';
import { MainLayout } from './layouts/MainLayout';
import HomePage from './pages/Home/HomePage';

// Public lazy-loaded routes for optimal initial bundle & Core Web Vitals
const DestinationsPage = lazy(() => import('./pages/Destinations/DestinationsPage'));
const DestinationDetailsPage = lazy(
  () => import('./pages/DestinationDetails/DestinationDetailsPage')
);
const ToursPage = lazy(() => import('./pages/Tours/ToursPage'));
const TourDetailsPage = lazy(() => import('./pages/TourDetails/TourDetailsPage'));
const ServicesPage = lazy(() => import('./pages/Services/ServicesPage'));
const ServiceDetailsPage = lazy(() => import('./pages/Services/ServiceDetailsPage'));
const AboutPage = lazy(() => import('./pages/About/AboutPage'));
const ContactPage = lazy(() => import('./pages/Contact/ContactPage'));
const TripPlannerPage = lazy(() => import('./pages/TripPlanner/TripPlannerPage'));
const BlogListPage = lazy(() => import('./pages/Blog/BlogListPage'));
const BlogDetailsPage = lazy(() => import('./pages/Blog/BlogDetailsPage'));
const FAQPage = lazy(() => import('./pages/FAQ/FAQPage'));
const LegalPage = lazy(() => import('./pages/Legal/LegalPage'));
const NotFoundPage = lazy(() => import('./pages/NotFound/NotFoundPage'));

// Protected SaaS Admin Panel & CRM / Operations / Finance / CMS routes
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminLoginPage = lazy(() => import('./pages/Admin/AdminLoginPage'));
const OverviewDashboardPage = lazy(() => import('./pages/Admin/OverviewDashboardPage'));
const LeadsPage = lazy(() => import('./pages/Admin/LeadsPage'));
const LeadDetailPage = lazy(() => import('./pages/Admin/LeadDetailPage'));
const CustomersPage = lazy(() => import('./pages/Admin/CustomersPage'));
const CustomerDetailPage = lazy(() => import('./pages/Admin/CustomerDetailPage'));
const FollowUpsPage = lazy(() => import('./pages/Admin/FollowUpsPage'));
const BookingsPage = lazy(() => import('./pages/Admin/BookingsPage'));
const BookingDetailPage = lazy(() => import('./pages/Admin/BookingDetailPage'));
const FinancePage = lazy(() => import('./pages/Admin/FinancePage'));
const OperationsPage = lazy(() => import('./pages/Admin/OperationsPage'));
const AdminDestinationsPage = lazy(() => import('./pages/Admin/AdminDestinationsPage'));
const AdminPackagesPage = lazy(() => import('./pages/Admin/AdminPackagesPage'));
const AdminCmsPage = lazy(() => import('./pages/Admin/AdminCmsPage'));
const EmployeesPage = lazy(() => import('./pages/Admin/EmployeesPage'));
const ReportsPage = lazy(() => import('./pages/Admin/ReportsPage'));
const ActivityNotificationsPage = lazy(() => import('./pages/Admin/ActivityNotificationsPage'));

const RouteFallback: React.FC = () => (
  <div className="container-editorial py-24" aria-busy="true" aria-label="Loading MusafirWay">
    <div className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-clay">
      MusafirWay · Every Journey Has a Story.
    </div>
    <div className="h-8 w-48 animate-pulse rounded-sm bg-ivory-stone" />
    <div className="mt-6 grid gap-6 sm:grid-cols-3">
      <div className="h-64 animate-pulse rounded-sm bg-ivory-stone" />
      <div className="h-64 animate-pulse rounded-sm bg-ivory-stone" />
      <div className="h-64 animate-pulse rounded-sm bg-ivory-stone" />
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Dedicated Admin Login */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected SaaS Admin Panel */}
          <Route
            path="/admin"
            element={
              <RequireAdminAuth>
                <AdminLayout />
              </RequireAdminAuth>
            }
          >
            <Route index element={<OverviewDashboardPage />} />
            <Route path="leads" element={<LeadsPage />} />
            <Route path="leads/:id" element={<LeadDetailPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="customers/:id" element={<CustomerDetailPage />} />
            <Route path="follow-ups" element={<FollowUpsPage />} />
            <Route path="bookings" element={<BookingsPage />} />
            <Route path="bookings/:id" element={<BookingDetailPage />} />
            <Route path="finance" element={<FinancePage />} />
            <Route path="operations" element={<OperationsPage />} />
            <Route path="destinations" element={<AdminDestinationsPage />} />
            <Route path="packages" element={<AdminPackagesPage />} />
            <Route path="cms" element={<AdminCmsPage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="activity" element={<ActivityNotificationsPage />} />
          </Route>

          {/* Public MusafirWay Travel Website */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/destinations/:slug" element={<DestinationDetailsPage />} />
            <Route path="/tours" element={<ToursPage />} />
            <Route path="/tours/:slug" element={<TourDetailsPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:slug" element={<ServiceDetailsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/trip-planner" element={<TripPlannerPage />} />
            <Route path="/journal" element={<BlogListPage />} />
            <Route path="/journal/:slug" element={<BlogDetailsPage />} />
            <Route path="/blog" element={<Navigate to="/journal" replace />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/legal/:docType" element={<LegalPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </AuthProvider>
  );
};

export default App;
