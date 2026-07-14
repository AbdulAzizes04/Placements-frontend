import { Navigate, Route, Routes } from "react-router-dom";
import SuperAdminLayout from "./layout/SuperAdminLayout";
import Dashboard        from "./dashboard/Dashboard";
import Organizations    from "./organizations/Organizations";
import Departments      from "./departments/Departments";
import Support          from "./support/Support";
import Profile          from "./profile/Profile";

/**
 * SuperAdminRoutes — mounts all /superadmin/* pages inside the shared layout.
 * Nested under a <Routes> block in App.jsx via a wildcard path.
 *
 * @param {Function} onLogout - called when user clicks Logout in Navbar/Sidebar
 */
export default function SuperAdminRoutes({ onLogout }) {
  return (
    <Routes>
      <Route element={<SuperAdminLayout onLogout={onLogout} />}>
        {/* Default redirect */}
        <Route index element={<Navigate to="dashboard" replace />} />

        {/* Main pages */}
        <Route path="dashboard"     element={<Dashboard />}     />
        <Route path="organizations" element={<Organizations />} />
        <Route path="departments"   element={<Departments />}   />
        <Route path="support"       element={<Support />}       />
        <Route path="profile"       element={<Profile />}       />

        {/* Catch-all: redirect unknown sub-paths to dashboard */}
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>
    </Routes>
  );
}
