import { Routes, Route, Navigate} from 'react-router-dom'
import VendorInvoicePage from './pages/vendor-invoice';
import ResourcesPage from './pages/resources';
import HydrovacWorkOrder from './pages/hydrovac-work-order';
import DirtRockWorkOrder from './pages/dirt-rock-work-order';
import HydrovacInvoicing from './pages/billing/hydrovac-invoicing';
import TcInvoicing from './pages/billing/tc-invoicing';
import EmployeeAssignment from './pages/employee-assignment';
import { SafetyProgramAcknowledgment, JobSiteInspection, HydrovacServices, About, EmployeeHandbook, Quote, ConfirmAdditionalFlagger, EmployeeDiscipline, Invoice, Work, ManageJobTest, CancelJobTest, ManageJob, CancelJob, AdminLog, AdminDashboard, Contact, Apply, Home, TrafficControl, TrafficPlan, Rentals, PPE, Signs, BollardsWheels, Error, TService, Product, TrafficControlTest, EmployeeDashboard, EmployeeComplaintForm, LeaveRequest, DirectDeposit, CustomerCreditApplication } from './pages';
import TCPDesigner from './pages/tcp-designer';
import ShopWorkOrder from './pages/shop-work-order';
import ShopWorkOrderStatus from './pages/shop-work-order-status';
import ShopWorkOrderLog from './pages/shop-work-order-log';
import TimeClockKiosk from './pages/time-clock-kiosk';
import axios from 'axios';
import RescheduleJob from './pages/RescheduleJob';
import RescheduleHydrovac from './pages/RescheduleHydrovac';
import CancelHydrovac from './pages/cancel-hydrovac';
import Navbar from './components/Navbar';
import { Toaster } from 'react-hot-toast'
import RequireAdmin from './utils/requireAdmin';
import { isAdminAuthenticated } from './utils/auth';
import EmployeeLogin from './pages/employee-login';
import RequireStaff from './components/requireStaff';
axios.defaults.baseURL = 'https://tbs-server.onrender.com';
axios.defaults.withCredentials = true

// Add axios interceptor to include JWT token in requests
axios.interceptors.request.use(
  (config) => {
    // Check for employee cookie first
    const hasEmpCookie = document.cookie.includes('empToken=');
    
    if (!hasEmpCookie) {
      // Check for employee token in localStorage first
      let token = localStorage.getItem('empToken');
      
      // If no employee token, check for admin token
      if (!token) {
        const adminUser = localStorage.getItem('adminUser');
        if (adminUser) {
          try {
            const parsed = JSON.parse(adminUser);
            token = parsed.token;
          } catch (e) {
            console.error('Error parsing adminUser from localStorage:', e);
          }
        }
      }
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('App.jsx: Sending auth header with token');
      } else {
        console.log('App.jsx: No token found in localStorage');
      }
    } else {
      console.log('App.jsx: Using empToken cookie');
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle 401 responses
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Don't redirect for timeclock requests (wrong PIN, etc.)
      const url = error.config?.url || '';
      if (url.includes('/timeclock/')) {
        return Promise.reject(error);
      }
      const path = window.location.pathname;
      if (path === '/time-clock' || path === '/time-clock-kiosk' || path === '/shop-work-order' || path.includes('work-order') || path.includes('employee-dashboard')) {
        return Promise.reject(error);
      }
      console.log('App.jsx: 401 Unauthorized - clearing tokens');
      localStorage.removeItem('adminUser');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('token');
      localStorage.removeItem('empToken');
      if (path !== '/admin-login' && path !== '/employee-login') {
        window.location.href = '/admin-login';
      }
    } else if (error.response?.status === 403) {
      console.log('App.jsx: 403 Forbidden - user role not allowed');
    }
    return Promise.reject(error);
  }
);
function App() {
  return (
    <div className="page-3d">
<Navbar />
  <Toaster position='bottom-right' toastOptions={{duration: 2000}} />
  <Routes>
    <Route path="/vendor-invoice" element={<VendorInvoicePage />} />
    <Route path="/resources" element={<ResourcesPage />} />
    <Route path="/customer-credit-application" element={<CustomerCreditApplication />} />
    <Route path="/applynow" element={<Apply/>}/>
    <Route path="/direct-deposit" element={<DirectDeposit />}/>
    <Route path="/" element={<Home/>}/>
<Route path="/work-order/:legacyId" element={<Navigate to="/work-order" replace />} />
     <Route
    path="/work-order"
    element={
      <RequireStaff>
        <Work />
      </RequireStaff>
    }
  />
    <Route path="/trafficcontrol" element={<TrafficControl/>}/>
    <Route path="/reschedule-job/:id" element={<RescheduleJob />} />
    <Route path="/reschedule-hydrovac/:id" element={<RescheduleHydrovac />} />
    <Route path="/cancel-hydrovac/:id" element={<CancelHydrovac />} />
    <Route path="/trafficplanning" element={<TrafficPlan/>}/>
    <Route path="/rentals" element={<Rentals/>}/>
    <Route path="/ppe" element={<PPE/>}/>
    <Route path="/signs" element={<Signs/>}/>
    <Route path="/bollardswheels" element={<BollardsWheels/>}/>
    <Route path="/traffic-control-services" element={<TService/>}/>
    <Route path="/product-services" element={<Product/>}/>
    <Route path="/contact-us" element={<Contact/>}/>
    <Route path="/about-us" element={<About/>}/>
    <Route path="/admin-login" element={<AdminLog />} />
    <Route path="/employee-login" element={<EmployeeLogin />} />
   <Route path="/traffic-control-test-page" element={<TrafficControlTest />} />
   <Route path="/manage-job-test/:id" element={<ManageJobTest/>} />
   <Route path="/cancel-job-test/:id" element={<CancelJobTest/>} />
    <Route path="/admin-dashboard"
        element={isAdminAuthenticated() ? <AdminDashboard /> : <Navigate to="/admin-login" />}
/>
 <Route element={<RequireAdmin />}>
  <Route path="/admin-dashboard/invoices" element={<Invoice />} />
</Route>
<Route element={<RequireAdmin />}>
  <Route path="/admin-dashboard/quote" element={<Quote />} />
</Route>
<Route path="/admin-dashboard/disciplinary-action" element={<RequireStaff><EmployeeDiscipline /></RequireStaff>} />
<Route path="/admin-dashboard/tcp-designer" element={isAdminAuthenticated() ? <TCPDesigner /> : <Navigate to="/admin-login" />} />
<Route
  path="/admin-dashboard/work-order"
  element={
    <RequireStaff>
      <Work />
    </RequireStaff>
  }
/>
    <Route path="/admin-dashboard/employee-assignment" element={isAdminAuthenticated() ? <EmployeeAssignment /> : <Navigate to="/admin-login" />} />
    <Route path="/time-clock" element={<TimeClockKiosk />} />
    <Route path="/hydrovac-services" element={<HydrovacServices />} />
    <Route path="/hydrovac-work-order" element={<RequireStaff><HydrovacWorkOrder /></RequireStaff>} />
    <Route path="/dirt-rock-work-order" element={<RequireStaff><DirtRockWorkOrder /></RequireStaff>} />
    <Route path="/employee-dashboard/dirt-rock-work-order" element={<RequireStaff><DirtRockWorkOrder /></RequireStaff>} />
    <Route path="/admin-dashboard/dirt-rock-work-order" element={<RequireStaff><DirtRockWorkOrder /></RequireStaff>} />
    <Route path="/employee-dashboard/hydrovac-work-order" element={<RequireStaff><HydrovacWorkOrder /></RequireStaff>} />
    <Route path="/time-clock-kiosk" element={<TimeClockKiosk />} />
    <Route path="/shop-work-order" element={<ShopWorkOrder />} />
    <Route path="/employee-dashboard" element={<RequireStaff><EmployeeDashboard /></RequireStaff>} />
    <Route path="/employee-dashboard/work-order" element={<RequireStaff><Work /></RequireStaff>} />
    <Route path="/employee-dashboard/shop-work-order" element={<RequireStaff><ShopWorkOrder /></RequireStaff>} />
    <Route path="/admin-dashboard/shop-work-order" element={<RequireStaff><ShopWorkOrder /></RequireStaff>} />
    <Route path="/admin-dashboard/shop-work-order-log" element={isAdminAuthenticated() ? <ShopWorkOrderLog /> : <Navigate to="/admin-login" />} />
    <Route path="/hydrovac-invoicing" element={isAdminAuthenticated() ? <HydrovacInvoicing /> : <Navigate to="/admin-login" />} />
    <Route path="/tc-invoicing" element={isAdminAuthenticated() ? <TcInvoicing /> : <Navigate to="/admin-login" />} />
    <Route path="/shop-work-order/:status/:id" element={<ShopWorkOrderStatus />} />
    <Route path="/employee-dashboard/leave-request" element={<RequireStaff><LeaveRequest /></RequireStaff>} />
    <Route path="/employee-dashboard/employee-complaint-form" element={<RequireStaff><EmployeeComplaintForm /></RequireStaff>} />
    <Route path="/employee-dashboard/employee-handbook" element={<RequireStaff><EmployeeHandbook /></RequireStaff>} />
    <Route path="/employee-dashboard/job-site-inspection" element={<RequireStaff><JobSiteInspection /></RequireStaff>} />
    <Route path="/employee-dashboard/safety-program-acknowledgment" element={<RequireStaff><SafetyProgramAcknowledgment /></RequireStaff>} />
    <Route path="/cancel-job/:id" element={<CancelJob />} />
    <Route path="/work-order/:id" element={<Work />} />
   <Route path="/manage-job/:id" element={<ManageJob />} />
    <Route path="/confirm-additional-flagger" element={<ConfirmAdditionalFlagger />} />
    <Route path="*" element={<Error/>}/>
  </Routes>
</div>

  );
}

export default App;
