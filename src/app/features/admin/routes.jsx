import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout       from "./layout/AdminLayout";
import AdminDashboard    from "./dashboard/Dashboard";
import AdminDepartments  from "./departments/Departments";
import Staff             from "./staff/Staff";
import CrtYears          from "./crtyears/CrtYears";
import Students          from "./students/Students";
import Batches           from "./batches/Batches";
import Rooms             from "./rooms/Rooms";
import Scheduling        from "./scheduling/Scheduling";
import Announcements     from "./announcements/Announcements";
import Applications      from "./applications/Applications";
import Query             from "./query/Query";
import AdminSupport      from "./support/Support";
import Reports           from "./reports/Reports";

/**
 * AdminRoutes — mounts all /admin/* pages inside the shared Admin layout.
 */
export default function AdminRoutes({ onLogout }) {
  return (
    <Routes>
      <Route element={<AdminLayout onLogout={onLogout} />}>
        {/* Default redirect */}
        <Route index element={<Navigate to="dashboard" replace />} />

        {/* Main pages */}
        <Route path="dashboard"     element={<AdminDashboard />}   />
        <Route path="departments"   element={<AdminDepartments />} />
        <Route path="staff"         element={<Staff />}            />
        <Route path="crtyears"      element={<CrtYears />}         />
        <Route path="students"      element={<Students />}         />
        <Route path="batches"       element={<Batches />}          />
        <Route path="rooms"         element={<Rooms />}            />
        <Route path="scheduling"    element={<Scheduling />}       />
        <Route path="announcements" element={<Announcements />}    />
        <Route path="applications"  element={<Applications />}     />
        <Route path="query"         element={<Query />}            />
        <Route path="support"       element={<AdminSupport />}     />
        <Route path="reports"       element={<Reports />}          />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>
    </Routes>
  );
}
