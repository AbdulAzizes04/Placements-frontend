import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar  from "./Navbar";

/**
 * SuperAdminLayout — shared shell for all /superadmin/* pages.
 * Renders: Sidebar (left) + Navbar (top) + <Outlet /> (content).
 */
export default function SuperAdminLayout({ onLogout }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div style={{
      display:   "flex",
      height:    "100vh",
      width:     "100%",
      background: "#F6F6F5",
      overflow:  "hidden",
    }}>
      {/* Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((v) => !v)}
        onLogout={onLogout}
      />

      {/* Main area: Navbar + page content */}
      <div style={{
        flex:          1,
        display:       "flex",
        flexDirection: "column",
        height:        "100%",
        minWidth:      0,         /* prevent flex overflow */
        overflow:      "hidden",
      }}>
        <Navbar onLogout={onLogout} />

        {/* Page content */}
        <main style={{
          flex:       1,
          padding:    "20px",
          overflowY:  "auto",
          background: "#F6F6F5",
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
