import { useState, useMemo } from "react";
import {
  SearchOutlined, VisibilityOutlined, CloseOutlined, AssignmentOutlined,
  CheckCircleOutlined, TrendingUpOutlined, BusinessOutlined,
  CalendarTodayOutlined, GroupOutlined, PersonOutlined, SchoolOutlined,
  ArrowBackOutlined, FilterListOutlined, CancelOutlined,
} from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, Snackbar, Alert, Tooltip } from "@mui/material";

const C = {
  accent: "#1A5FA8", card: "#FFFFFF", textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec", btnSecondary: "#1A202C",
  danger: "#E53E3E", success: "#38A169",
};

const MOCK_DRIVES = [
  { id: 1, name: "TCS Hiring Drive 2024",      company: "TCS",     role: "Software Engineer",   ctc: "₹3.36 LPA", eligibility: "CGPA ≥ 6.0", deadline: "2024-07-20", category: "IT" },
  { id: 2, name: "Infosys Campus Recruitment", company: "Infosys", role: "Systems Engineer",    ctc: "₹3.6 LPA",  eligibility: "CGPA ≥ 7.0", deadline: "2024-07-25", category: "IT" },
  { id: 3, name: "L&T Core Engineering",       company: "L&T",     role: "Graduate Engineer",   ctc: "₹4.2 LPA",  eligibility: "CGPA ≥ 8.0", deadline: "2024-07-15", category: "Core Engineering" },
  { id: 4, name: "HDFC Bank Management Trainee",company: "HDFC",    role: "Management Trainee",  ctc: "₹5.0 LPA",  eligibility: "CGPA ≥ 7.0", deadline: "2024-07-08", category: "Finance" },
];

const MOCK_APPLICATIONS = [
  { id: "APP-1001", student: "Ravi Kumar",   rollNo: "CSE2021001", dept: "CSE", drive: "TCS Hiring Drive 2024",      company: "TCS",     role: "Software Engineer",   appliedAt: "2024-07-05", status: "Under Review", cgpa: 8.5 },
  { id: "APP-1002", student: "Priya Sharma",  rollNo: "CSE2021002", dept: "CSE", drive: "TCS Hiring Drive 2024",      company: "TCS",     role: "Software Engineer",   appliedAt: "2024-07-06", status: "Shortlisted",  cgpa: 9.1 },
  { id: "APP-1003", student: "Ankit Das",     rollNo: "ECE2021001", dept: "ECE", drive: "Infosys Campus Recruitment", company: "Infosys", role: "Systems Engineer",    appliedAt: "2024-07-07", status: "Under Review", cgpa: 7.8 },
  { id: "APP-1004", student: "Divya Menon",   rollNo: "IT2021001",  dept: "IT",  drive: "Infosys Campus Recruitment", company: "Infosys", role: "Systems Engineer",    appliedAt: "2024-07-07", status: "Selected",     cgpa: 8.9 },
  { id: "APP-1005", student: "Suresh Babu",   rollNo: "MECH2021001",dept: "MECH",drive: "L&T Core Engineering",       company: "L&T",     role: "Graduate Engineer",   appliedAt: "2024-07-03", status: "Rejected",     cgpa: 6.2 },
  { id: "APP-1006", student: "Lakshmi Iyer",  rollNo: "CSE2022001", dept: "CSE", drive: "HDFC Bank Management Trainee",company:"HDFC",    role: "Management Trainee",  appliedAt: "2024-07-08", status: "Under Review", cgpa: 8.0 },
];

const STATUS_META = {
  "Under Review": { bg: "#EAF2FB", color: "#1A5FA8" },
  Shortlisted:    { bg: "#FFFBEB", color: "#B7791F" },
  Selected:       { bg: "#F0FFF4", color: "#276749" },
  Rejected:       { bg: "#FFF5F5", color: "#C53030" },
};

function Card({ children, style = {} }) {
  return <div style={{ background: C.card, borderRadius: "12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(26,95,168,0.06)", ...style }}>{children}</div>;
}
function StatusBadge({ status }) {
  const m = STATUS_META[status] || STATUS_META["Under Review"];
  return <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "3px 10px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 600, background: m.bg, color: m.color }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: m.color }} />{status}</span>;
}
function iconBtn(bg, color) {
  return { width: "28px", height: "28px", borderRadius: "7px", border: "none", background: bg, color, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" };
}
const TH = ({ children }) => <th style={{ padding: "10px 14px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", background: "#F4F8FC", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{children}</th>;
const TD = ({ children, style }) => <td style={{ padding: "11px 14px", fontSize: "13px", color: C.textPrimary, borderBottom: `1px solid ${C.border}`, verticalAlign: "middle", ...style }}>{children}</td>;

export default function Applications() {
  const [applications, setApplications] = useState(MOCK_APPLICATIONS);
  const [selectedDrive, setSelectedDrive] = useState(null); // Drill down state
  const [search, setSearch]             = useState("");
  const [statusFilter, setStatusF]      = useState("All");
  const [catFilter, setCatFilter]       = useState("All");
  const [detail, setDetail]             = useState(null);
  const [snack, setSnack]               = useState({ open: false, msg: "", sev: "success" });

  const notify = (msg, sev = "success") => setSnack({ open: true, msg, sev });

  const updateStatus = (id, status) => {
    setApplications((prev) => prev.map((a) => a.id === id ? { ...a, status } : a));
    if (detail?.id === id) setDetail((d) => ({ ...d, status }));
    notify(`Application status updated to ${status}.`);
  };

  // Compute drives with dynamic applicant count
  const drivesList = useMemo(() => {
    return MOCK_DRIVES.map((d) => {
      const driveApps = applications.filter((app) => app.drive === d.name);
      return {
        ...d,
        applicantsCount: driveApps.length,
        selectedCount: driveApps.filter(app => app.status === "Selected").length,
        shortlistedCount: driveApps.filter(app => app.status === "Shortlisted").length,
      };
    });
  }, [applications]);

  // Filter drives list (Level 1)
  const filteredDrives = useMemo(() => {
    return drivesList.filter((d) => {
      const matchSearch = [d.name, d.company, d.role].join(" ").toLowerCase().includes(search.toLowerCase());
      const matchCat = catFilter === "All" || d.category === catFilter;
      return matchSearch && matchCat;
    });
  }, [drivesList, search, catFilter]);

  // Filter applicants list for selected drive (Level 2)
  const filteredApplicants = useMemo(() => {
    if (!selectedDrive) return [];
    return applications.filter((app) => {
      const matchDrive = app.drive === selectedDrive.name;
      const matchSearch = [app.student, app.rollNo, app.dept].join(" ").toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "All" || app.status === statusFilter;
      return matchDrive && matchSearch && matchStatus;
    });
  }, [applications, selectedDrive, search, statusFilter]);

  // KPIs
  const totalApps       = applications.length;
  const totalShortlisted = applications.filter(a => a.status === "Shortlisted").length;
  const totalSelected    = applications.filter(a => a.status === "Selected").length;
  const totalRejected    = applications.filter(a => a.status === "Rejected").length;

  const avatarColors = ["#1A5FA8", "#38A169", "#D69E2E", "#9B59B6", "#E53E3E", "#2980B9"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      
      {/* Back navigation/Header */}
      <div>
        {selectedDrive ? (
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "6px" }}>
            <button
              onClick={() => { setSelectedDrive(null); setSearch(""); setStatusF("All"); }}
              style={{
                display: "flex", alignItems: "center", gap: "6px",
                padding: "6px 12px", borderRadius: "8px", border: `1px solid ${C.border}`,
                background: C.card, color: C.accent, fontWeight: 700, fontSize: "12.5px",
                cursor: "pointer", transition: "all 0.15s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#EAF2FB"}
              onMouseLeave={(e) => e.currentTarget.style.background = C.card}
            >
              <ArrowBackOutlined style={{ width: "16px", height: "16px" }} />
              Back to Companies
            </button>
          </div>
        ) : null}
        
        <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>
          {selectedDrive ? `Applicants for ${selectedDrive.company}` : "Applications by Company"}
        </h1>
        <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>
          {selectedDrive 
            ? `${selectedDrive.name} — ${selectedDrive.role} (${selectedDrive.ctc})` 
            : "Track and review job applications grouped by company announcements"}
        </p>
      </div>

      {/* KPI Section */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Total Applications",  value: totalApps,       icon: AssignmentOutlined,  accent: "#1A5FA8", light: "#EAF2FB" },
          { label: "Shortlisted",         value: totalShortlisted, icon: BusinessOutlined,    accent: "#D69E2E", light: "#FFFBEB" },
          { label: "Selected",            value: totalSelected,    icon: CheckCircleOutlined, accent: "#38A169", light: "#F0FFF4" },
          { label: "Rejected",            value: totalRejected,    icon: CancelOutlined,       accent: "#E53E3E", light: "#FFF5F5" },
        ].map(({ label, value, icon: Icon, accent, light }) => (
          <Card key={label} style={{ padding: "16px 18px", cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                <p style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.5px" }}>{value}</p>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <TrendingUpOutlined style={{ width: "13px", height: "13px", color: "#38A169" }} />
                  <span style={{ fontSize: "11.5px", fontWeight: 600, color: "#38A169" }}>+15%</span>
                  <span style={{ fontSize: "11px", color: C.textSecondary }}>vs last drive</span>
                </div>
              </div>
              <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: light, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon style={{ width: "20px", height: "20px", color: accent }} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* LEVEL 1: List of Drives/Companies */}
      {!selectedDrive && (
        <>
          {/* Filters for Drives */}
          <Card style={{ padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <div style={{ position: "relative", flex: 1, minWidth: "200px", maxWidth: "320px" }}>
                <SearchOutlined style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", width: "15px", color: C.textSecondary, pointerEvents: "none" }} />
                <input 
                  type="text" 
                  placeholder="Search company or drive name…" 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
                  onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
                  onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} 
                />
              </div>
              <select 
                value={catFilter} 
                onChange={(e) => setCatFilter(e.target.value)}
                style={{ padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", cursor: "pointer", maxWidth: "220px" }}
              >
                <option value="All">All Categories</option>
                <option value="IT">IT</option>
                <option value="Core Engineering">Core Engineering</option>
                <option value="Finance">Finance</option>
              </select>
              <span style={{ marginLeft: "auto", fontSize: "12px", color: C.textSecondary }}>{filteredDrives.length} Drives</span>
            </div>
          </Card>

          {/* Drives Directory Table */}
          <Card style={{ overflow: "hidden", padding: 0 }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <TH>Company</TH>
                    <TH>Drive / Announcement</TH>
                    <TH>Role</TH>
                    <TH>CTC Package</TH>
                    <TH>Eligibility</TH>
                    <TH>Applicants Count</TH>
                    <TH>Status (Selected / Shortlisted)</TH>
                    <TH style={{ textAlign: "center" }}>Actions</TH>
                  </tr>
                </thead>
                <tbody>
                  {filteredDrives.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                        <BusinessOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />
                        No companies or drives found
                      </td>
                    </tr>
                  ) : filteredDrives.map((d, idx) => (
                    <tr 
                      key={d.id} 
                      style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}
                    >
                      <TD>
                        <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                          <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "#EAF2FB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <BusinessOutlined style={{ width: "15px", height: "15px", color: C.accent }} />
                          </div>
                          <span style={{ fontWeight: 700 }}>{d.company}</span>
                        </div>
                      </TD>
                      <TD style={{ fontWeight: 600, color: C.accent }}>{d.name}</TD>
                      <TD style={{ fontSize: "12.5px" }}>{d.role}</TD>
                      <TD style={{ fontSize: "12.5px", fontWeight: 700, color: C.success }}>{d.ctc}</TD>
                      <TD><code style={{ background: "#F0F4F8", padding: "2px 7px", borderRadius: "5px", fontSize: "12px" }}>{d.eligibility}</code></TD>
                      <TD>
                        <span style={{ fontWeight: 850, fontSize: "14px" }}>{d.applicantsCount}</span> applicants
                      </TD>
                      <TD>
                        <span style={{ color: C.success, fontWeight: 700 }}>{d.selectedCount} Selected</span> / <span style={{ color: "#B7791F", fontWeight: 750 }}>{d.shortlistedCount} Shortlisted</span>
                      </TD>
                      <TD style={{ textAlign: "center" }}>
                        <button
                          onClick={() => { setSelectedDrive(d); setSearch(""); }}
                          style={{
                            padding: "6px 14px", borderRadius: "8px", border: "none",
                            background: C.btnPrimary, color: C.accent, fontWeight: 700,
                            fontSize: "12px", cursor: "pointer", transition: "all 0.15s"
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = "#adc9e7"}
                          onMouseLeave={(e) => e.currentTarget.style.background = C.btnPrimary}
                        >
                          View Applicants
                        </button>
                      </TD>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {/* LEVEL 2: Applicants drill down for selected drive */}
      {selectedDrive && (
        <>
          {/* Filters for Applicants */}
          <Card style={{ padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <div style={{ position: "relative", flex: 1, minWidth: "200px", maxWidth: "320px" }}>
                <SearchOutlined style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", width: "15px", color: C.textSecondary, pointerEvents: "none" }} />
                <input 
                  type="text" 
                  placeholder="Search applicant name, roll no, dept…" 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
                  onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
                  onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} 
                />
              </div>
              <div style={{ display: "flex", gap: "5px" }}>
                {["All", "Under Review", "Shortlisted", "Selected", "Rejected"].map((s) => (
                  <button 
                    key={s} 
                    type="button" 
                    onClick={() => setStatusF(s)}
                    style={{ padding: "6px 12px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 600, background: statusFilter === s ? C.btnPrimary : "transparent", color: statusFilter === s ? C.accent : C.textSecondary }}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <span style={{ marginLeft: "auto", fontSize: "12px", color: C.textSecondary }}>{filteredApplicants.length} applicant{filteredApplicants.length !== 1 ? "s" : ""}</span>
            </div>
          </Card>

          {/* Applicants Table */}
          <Card style={{ overflow: "hidden", padding: 0 }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <TH>App ID</TH>
                    <TH>Student Name</TH>
                    <TH>Roll Number</TH>
                    <TH>Department</TH>
                    <TH>CGPA</TH>
                    <TH>Applied Date</TH>
                    <TH>Current Status</TH>
                    <TH style={{ textAlign: "center" }}>Actions & Status Update</TH>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplicants.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                        <SchoolOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />
                        No applications found for this filter criteria
                      </td>
                    </tr>
                  ) : filteredApplicants.map((a, idx) => (
                    <tr 
                      key={a.id} 
                      style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}
                    >
                      <TD><code style={{ background: "#F0F4F8", padding: "2px 7px", borderRadius: "5px", fontSize: "12px" }}>{a.id}</code></TD>
                      <TD>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: avatarColors[idx % avatarColors.length], display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <span style={{ color: "#fff", fontSize: "10px", fontWeight: 700 }}>{a.student.split(" ").map(w => w[0]).join("").slice(0, 2)}</span>
                          </div>
                          <span style={{ fontWeight: 600 }}>{a.student}</span>
                        </div>
                      </TD>
                      <TD><code>{a.rollNo}</code></TD>
                      <TD><span style={{ textTransform: "uppercase" }}>{a.dept}</span></TD>
                      <TD style={{ fontWeight: 700, color: a.cgpa >= 8 ? C.success : a.cgpa >= 6.5 ? "#D69E2E" : C.danger }}>{a.cgpa}</TD>
                      <TD>{a.appliedAt}</TD>
                      <TD><StatusBadge status={a.status} /></TD>
                      <TD style={{ textAlign: "center" }}>
                        <div style={{ display: "flex", gap: "6px", justifyContent: "center", alignItems: "center" }}>
                          <Tooltip title="View Student Profile" arrow>
                            <button onClick={() => setDetail(a)} style={iconBtn("#EAF2FB", C.accent)}>
                              <VisibilityOutlined style={{ width: "15px" }} />
                            </button>
                          </Tooltip>
                          <span style={{ color: C.border, margin: "0 2px" }}>|</span>
                          <button
                            onClick={() => updateStatus(a.id, "Shortlisted")}
                            style={{
                              padding: "4px 8px", borderRadius: "6px", border: "none",
                              background: a.status === "Shortlisted" ? "#FFFBEB" : "transparent",
                              color: "#B7791F", cursor: "pointer", fontSize: "11px", fontWeight: 700
                            }}
                          >
                            Shortlist
                          </button>
                          <button
                            onClick={() => updateStatus(a.id, "Selected")}
                            style={{
                              padding: "4px 8px", borderRadius: "6px", border: "none",
                              background: a.status === "Selected" ? "#F0FFF4" : "transparent",
                              color: C.success, cursor: "pointer", fontSize: "11px", fontWeight: 700
                            }}
                          >
                            Select
                          </button>
                          <button
                            onClick={() => updateStatus(a.id, "Rejected")}
                            style={{
                              padding: "4px 8px", borderRadius: "6px", border: "none",
                              background: a.status === "Rejected" ? "#FFF5F5" : "transparent",
                              color: C.danger, cursor: "pointer", fontSize: "11px", fontWeight: 700
                            }}
                          >
                            Reject
                          </button>
                        </div>
                      </TD>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!detail} onClose={() => setDetail(null)} maxWidth="md" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        {detail && (
          <>
            <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Application Details</span>
                <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                  <code style={{ fontSize: "11px", background: "#EAF2FB", padding: "2px 7px", borderRadius: "5px", color: C.accent }}>{detail.id}</code>
                  <StatusBadge status={detail.status} />
                </div>
              </div>
              <button type="button" onClick={() => setDetail(null)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined /></button>
            </DialogTitle>
            <DialogContent style={{ padding: "20px 24px" }}>
              {/* Student info */}
              <div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px", borderRadius: "10px", background: "#F4F8FC", marginBottom: "18px" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: C.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ color: "#fff", fontSize: "16px", fontWeight: 700 }}>{detail.student.split(" ").map(w => w[0]).join("").slice(0, 2)}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: "15px", fontWeight: 800, color: C.textPrimary }}>{detail.student}</p>
                  <p style={{ margin: 0, fontSize: "12px", color: C.textSecondary }}>{detail.rollNo} — {detail.dept}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ margin: 0, fontSize: "11px", color: C.textSecondary }}>CGPA</p>
                  <p style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: detail.cgpa >= 8 ? C.success : "#D69E2E" }}>{detail.cgpa}</p>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "18px" }}>
                {[
                  [BusinessOutlined, "Company",    detail.company   ],
                  [AssignmentOutlined,"Drive",     detail.drive     ],
                  [SchoolOutlined,   "Role",       detail.role      ],
                  [PersonOutlined,   "Applied On", detail.appliedAt ],
                  [CalendarTodayOutlined,"Dept",   detail.dept      ],
                  [CheckCircleOutlined,"Status",   detail.status    ],
                ].map(([Icon, k, v]) => (
                  <div key={k} style={{ display: "flex", gap: "8px", alignItems: "flex-start", padding: "10px 12px", borderRadius: "9px", background: "#F4F8FC", border: `1px solid ${C.border}` }}>
                    <Icon style={{ width: "14px", height: "14px", color: C.textSecondary, marginTop: "2px" }} />
                    <div>
                      <p style={{ margin: 0, fontSize: "10.5px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k}</p>
                      <p style={{ margin: "2px 0 0", fontSize: "13px", fontWeight: 600, color: C.textPrimary }}>{v}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div style={{ display: "flex", gap: "8px", paddingTop: "14px", borderTop: `1px solid ${C.border}` }}>
                <button type="button" onClick={() => updateStatus(detail.id, "Shortlisted")} style={{ flex: 1, padding: "9px", borderRadius: "9px", border: "none", background: "#FFFBEB", color: "#B7791F", fontWeight: 700, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                  <BusinessOutlined style={{ width: "15px" }} /> Shortlist
                </button>
                <button type="button" onClick={() => { updateStatus(detail.id, "Selected"); setDetail(null); }} style={{ flex: 1, padding: "9px", borderRadius: "9px", border: "none", background: "#F0FFF4", color: C.success, fontWeight: 700, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                  <CheckCircleOutlined style={{ width: "15px" }} /> Select
                </button>
                <button type="button" onClick={() => { updateStatus(detail.id, "Rejected"); setDetail(null); }} style={{ flex: 1, padding: "9px", borderRadius: "9px", border: "none", background: "#FFF5F5", color: C.danger, fontWeight: 700, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                  <CloseOutlined style={{ width: "15px" }} /> Reject
                </button>
              </div>
            </DialogContent>
          </>
        )}
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack((s) => ({ ...s, open: false }))} sx={{ borderRadius: "10px", fontSize: "13px" }}>{snack.msg}</Alert>
      </Snackbar>
    </div>
  );
}
