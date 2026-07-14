import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Dashboard as DashboardIcon,
  AccountTree as DepartmentsIcon,
  Group as StaffIcon,
  CalendarMonthOutlined as CrtYearsIcon,
  School as StudentsIcon,
  LayersOutlined as BatchesIcon,
  MeetingRoomOutlined as RoomsIcon,
  EventNoteOutlined as SchedulingIcon,
  CampaignOutlined as AnnouncementsIcon,
  AssignmentOutlined as ApplicationsIcon,
  QuestionAnswerOutlined as QueryIcon,
  AssessmentOutlined as ReportsIcon,
  ChevronLeft,
  ChevronRight,
} from "@mui/icons-material";
import { Tooltip } from "@mui/material";

const NAV_ITEMS = [
  { label: "Dashboard",     icon: DashboardIcon,       path: "/admin/dashboard"     },
  { label: "Departments",   icon: DepartmentsIcon,     path: "/admin/departments"   },
  { label: "Staff",         icon: StaffIcon,           path: "/admin/staff"         },
  { label: "CRT Years",     icon: CrtYearsIcon,        path: "/admin/crtyears"      },
  { label: "Students",      icon: StudentsIcon,        path: "/admin/students"      },
  { label: "Batches",       icon: BatchesIcon,         path: "/admin/batches"       },
  { label: "Rooms",         icon: RoomsIcon,           path: "/admin/rooms"         },
  { label: "Scheduling",    icon: SchedulingIcon,      path: "/admin/scheduling"    },
  { label: "Announcements", icon: AnnouncementsIcon,   path: "/admin/announcements" },
  { label: "Applications",  icon: ApplicationsIcon,    path: "/admin/applications"  },
  { label: "Query",         icon: QueryIcon,           path: "/admin/query"         },
  { label: "Reports",       icon: ReportsIcon,         path: "/admin/reports"       },
];

const C = {
  sidebar:      "#F4F8FC",
  accent:       "#1A5FA8",
  accentLight:  "#EAF2FB",
  textPrimary:  "#1A202C",
  textSecondary:"#718096",
  border:       "rgba(216,230,244,0.6)",
  white:        "#FFFFFF",
};

export default function AdminSidebar({ collapsed, onToggle, onLogout }) {
  const navigate    = useNavigate();
  const { pathname } = useLocation();
  const isActive = (path) => pathname === path || pathname.startsWith(path + "/");

  return (
    <aside style={{
      width:         collapsed ? "64px" : "230px",
      minHeight:     "100vh",
      background:    C.sidebar,
      borderRight:   `1px solid ${C.border}`,
      display:       "flex",
      flexDirection: "column",
      transition:    "width 0.22s cubic-bezier(.4,0,.2,1)",
      overflow:      "hidden",
      flexShrink:    0,
      position:      "relative",
      zIndex:        10,
    }}>
      {/* Logo */}
      <div style={{
        height:      "60px",
        display:     "flex",
        alignItems:  "center",
        padding:     collapsed ? "0 0 0 16px" : "0 16px",
        borderBottom: `1px solid ${C.border}`,
        overflow:    "hidden",
        flexShrink:  0,
        gap:         "10px",
      }}>
        <div style={{
          width:          "34px",
          height:         "34px",
          borderRadius:   "9px",
          background:     C.accent,
          display:        "flex",
          alignItems:     "center",
          justifyContent: "center",
          flexShrink:     0,
          boxShadow:      "0 2px 8px rgba(26,95,168,0.25)",
        }}>
          <span style={{ color: "#fff", fontWeight: 900, fontSize: "14px", letterSpacing: "-0.5px" }}>PP</span>
        </div>
        {!collapsed && (
          <div style={{ overflow: "hidden", whiteSpace: "nowrap" }}>
            <p style={{ margin: 0, fontSize: "13.5px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.3px" }}>Placement</p>
            <p style={{ margin: 0, fontSize: "10.5px", fontWeight: 500, color: C.textSecondary }}>Admin</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "10px 8px", display: "flex", flexDirection: "column", gap: "2px", overflowY: "auto" }}>
        {NAV_ITEMS.map(({ label, icon: Icon, path }) => {
          const active = isActive(path);
          const item = (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              style={{
                width:          "100%",
                display:        "flex",
                alignItems:     "center",
                gap:            "10px",
                padding:        collapsed ? "8px 0" : "8px 12px",
                justifyContent: collapsed ? "center" : "flex-start",
                borderRadius:   "9px",
                border:         "none",
                cursor:         "pointer",
                transition:     "background 0.14s, color 0.14s",
                background:     active ? C.accentLight : "transparent",
                color:          active ? C.accent : C.textSecondary,
                fontWeight:     active ? 700 : 500,
                fontSize:       "13px",
                textAlign:      "left",
                whiteSpace:     "nowrap",
                overflow:       "hidden",
                position:       "relative",
              }}
              onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "#EEF4F9"; }}
              onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
            >
              {active && (
                <span style={{
                  position:     "absolute",
                  left:         0,
                  top:          "20%",
                  height:       "60%",
                  width:        "3px",
                  borderRadius: "0 3px 3px 0",
                  background:   C.accent,
                }} />
              )}
              <Icon style={{ width: "19px", height: "19px", flexShrink: 0 }} />
              {!collapsed && label}
            </button>
          );
          return collapsed ? (
            <Tooltip key={path} title={label} placement="right" arrow>{item}</Tooltip>
          ) : item;
        })}
      </nav>

      {/* Collapse toggle */}
      <div style={{ padding: "8px", borderTop: `1px solid ${C.border}` }}>
        <button
          type="button"
          onClick={onToggle}
          style={{
            width:          "100%",
            display:        "flex",
            alignItems:     "center",
            justifyContent: collapsed ? "center" : "flex-end",
            gap:            "6px",
            padding:        "8px 10px",
            borderRadius:   "8px",
            border:         "none",
            background:     "transparent",
            cursor:         "pointer",
            color:          C.textSecondary,
            fontSize:       "12px",
            fontWeight:     500,
            transition:     "background 0.14s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "#EEF4F9"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
        >
          {!collapsed && <span>Collapse</span>}
          {collapsed
            ? <ChevronRight style={{ width: "16px", height: "16px" }} />
            : <ChevronLeft  style={{ width: "16px", height: "16px" }} />
          }
        </button>
      </div>
    </aside>
  );
}
