import { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminNavbar  from "./AdminNavbar";

export default function AdminLayout({ onLogout }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div style={{
      display:   "flex",
      height:    "100vh",
      width:     "100%",
      background: "#F6F6F5",
      overflow:  "hidden",
    }}>
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((v) => !v)}
        onLogout={onLogout}
      />

      <div style={{
        flex:          1,
        display:       "flex",
        flexDirection: "column",
        height:        "100%",
        minWidth:      0,
        overflow:      "hidden",
      }}>
        <AdminNavbar onLogout={onLogout} />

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
