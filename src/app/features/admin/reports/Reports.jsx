import { useState } from "react";
import {
  FileDownloadOutlined, PrintOutlined, BarChartOutlined, AssessmentOutlined,
  SchoolOutlined, GroupOutlined, TrendingUpOutlined, CalendarTodayOutlined,
  CheckCircleOutlined, AssignmentIndOutlined, StarRateOutlined, AutoGraphOutlined
} from "@mui/icons-material";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

const C = {
  accent: "#1A5FA8", bg: "#F6F6F5", card: "#FFFFFF",
  textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec",
  btnSecondary: "#1A202C", danger: "#E53E3E", success: "#38A169",
  warning: "#D69E2E",
};

// ── MOCK DATA FOR REPORTS ──────────────────────────────────────────────────

// 1. Attendance Report Data
const ATTENDANCE_SUMMARY = { avg: "84.2%", below75: 12, totalClasses: 128 };
const ATTENDANCE_CHART = [
  { batch: "CSE A", attendance: 88 },
  { batch: "CSE B", attendance: 83 },
  { batch: "ECE Core", attendance: 79 },
  { batch: "ECE Elite", attendance: 85 },
  { batch: "MECH A", attendance: 76 },
  { batch: "CIVIL", attendance: 72 },
  { batch: "IT A", attendance: 86 },
];
const ATTENDANCE_TABLE = [
  { student: "Rohan Sharma", batch: "CSE A", classes: 128, attended: 121, pct: 94.5, status: "Good" },
  { student: "Amit Verma", batch: "ECE Core", classes: 128, attended: 93, pct: 72.6, status: "Below 75%" },
  { student: "Sneha Reddy", batch: "CSE B", classes: 128, attended: 110, pct: 85.9, status: "Good" },
  { student: "Rahul Nair", batch: "MECH A", classes: 128, attended: 88, pct: 68.7, status: "Below 75%" },
  { student: "Divya Das", batch: "IT A", classes: 128, attended: 118, pct: 92.1, status: "Good" },
  { student: "Karan Johar", batch: "CIVIL", classes: 128, attended: 90, pct: 70.3, status: "Below 75%" },
];

// 2. Batch Report Data
const BATCH_SUMMARY = { total: 6, avgCGPA: "8.24", placementRate: "68.5%", strength: 520 };
const BATCH_CHART = [
  { batch: "CSE A", avgCGPA: 8.6, placedPct: 88 },
  { batch: "CSE B", avgCGPA: 8.3, placedPct: 81 },
  { batch: "ECE Core", avgCGPA: 7.9, placedPct: 62 },
  { batch: "ECE Elite", avgCGPA: 8.1, placedPct: 75 },
  { batch: "MECH A", avgCGPA: 7.5, placedPct: 48 },
  { batch: "IT A", avgCGPA: 8.4, placedPct: 84 },
];
const BATCH_TABLE = [
  { batch: "Batch A – CSE Elite", dept: "CSE", size: 60, avgCGPA: 8.8, avgPackage: "12.4 LPA", placedPct: 92 },
  { batch: "Batch B – ECE Core", dept: "ECE", size: 80, avgCGPA: 7.9, avgPackage: "6.5 LPA", placedPct: 62 },
  { batch: "Batch C – General Pool", dept: "Common", size: 120, avgCGPA: 7.6, avgPackage: "5.2 LPA", placedPct: 54 },
  { batch: "Batch D – IT Premium", dept: "IT", size: 60, avgCGPA: 8.4, avgPackage: "8.8 LPA", placedPct: 84 },
  { batch: "Batch E – MECH Core", dept: "MECH", size: 100, avgCGPA: 7.5, avgPackage: "4.8 LPA", placedPct: 48 },
  { batch: "Batch F – CIVIL Core", dept: "CIVIL", size: 100, avgCGPA: 7.2, avgPackage: "4.5 LPA", placedPct: 40 },
];

// 3. Faculty Performance Data
const FACULTY_SUMMARY = { active: 24, avgRating: "4.65/5", completed: "94.2%" };
const FACULTY_CHART = [
  { name: "Dr. Ramesh Kumar", rating: 4.8 },
  { name: "Dr. Priya Nair", rating: 4.6 },
  { name: "Dr. Suresh Babu", rating: 4.2 },
  { name: "Dr. Meena Iyer", rating: 4.5 },
  { name: "Dr. Arjun Das", rating: 4.7 },
  { name: "Ms. Divya Menon", rating: 4.9 },
  { name: "Mr. Anil Kumar", rating: 4.4 },
];
const FACULTY_TABLE = [
  { name: "Dr. Ramesh Kumar", dept: "CSE", course: "Aptitude Training", rating: 4.8, classes: 32, attendanceIdx: "92%" },
  { name: "Dr. Priya Nair", dept: "ECE", course: "Technical Coding", rating: 4.6, classes: 28, attendanceIdx: "88%" },
  { name: "Dr. Suresh Babu", dept: "MECH", course: "Core Industry Prep", rating: 4.2, classes: 20, attendanceIdx: "84%" },
  { name: "Dr. Meena Iyer", dept: "CIVIL", course: "Infrastructure Dev", rating: 4.5, classes: 18, attendanceIdx: "82%" },
  { name: "Dr. Arjun Das", dept: "IT", course: "Data Structures", rating: 4.7, classes: 30, attendanceIdx: "91%" },
  { name: "Ms. Divya Menon", dept: "Common", course: "Soft Skills Workshop", rating: 4.9, classes: 24, attendanceIdx: "95%" },
];

// 4. Student Performance Data
const STUDENT_SUMMARY = { avgResume: "82.4%", avgAptitude: "78%", topPerfomer: "CGPA 9.85", placed: 142 };
const STUDENT_CHART = [
  { batch: "CSE A", aptitude: 84, technical: 82, softskills: 89, resume: 85 },
  { batch: "CSE B", aptitude: 78, technical: 75, softskills: 82, resume: 80 },
  { batch: "ECE Core", aptitude: 72, technical: 68, softskills: 78, resume: 76 },
  { batch: "ECE Elite", aptitude: 80, technical: 78, softskills: 84, resume: 82 },
  { batch: "MECH A", aptitude: 68, technical: 62, softskills: 75, resume: 72 },
  { batch: "IT A", aptitude: 82, technical: 80, softskills: 86, resume: 84 },
];
const STUDENT_TABLE = [
  { name: "Rohan Sharma", batch: "CSE A", cgpa: 9.2, resume: 88, aptitude: 85, technical: 88, mockRating: "A+" },
  { name: "Amit Verma", batch: "ECE Core", cgpa: 7.4, resume: 76, aptitude: 70, technical: 65, mockRating: "B" },
  { name: "Sneha Reddy", batch: "CSE B", cgpa: 8.8, resume: 85, aptitude: 80, technical: 82, mockRating: "A" },
  { name: "Rahul Nair", batch: "MECH A", cgpa: 6.9, resume: 70, aptitude: 65, technical: 60, mockRating: "B-" },
  { name: "Divya Das", batch: "IT A", cgpa: 8.9, resume: 92, aptitude: 88, technical: 85, mockRating: "A+" },
  { name: "Karan Johar", batch: "CIVIL", cgpa: 7.1, resume: 74, aptitude: 68, technical: 62, mockRating: "B" },
];

// 5. Placement Reports Data
const PLACEMENT_SUMMARY = { rate: "72.5%", highest: "42.0 LPA", average: "7.82 LPA", companies: 38 };
const PLACEMENT_CHART = [
  { name: "Product Development", value: 120 },
  { name: "Software Services", value: 160 },
  { name: "Core Engineering", value: 50 },
  { name: "Consulting & Analytics", value: 45 },
];
const PIE_COLORS = ["#1A5FA8", "#38A169", "#D69E2E", "#E53E3E"];
const PLACEMENT_TABLE = [
  { company: "TCS", sector: "Software Services", eligibility: "6.0 CGPA", offers: 48, package: "4.0 LPA", selectionRate: "28%" },
  { company: "Infosys", sector: "Software Services", eligibility: "6.0 CGPA", offers: 36, package: "3.6 LPA", selectionRate: "24%" },
  { company: "Cognizant", sector: "Software Services", eligibility: "6.0 CGPA", offers: 42, package: "4.2 LPA", selectionRate: "30%" },
  { company: "Amazon", sector: "Product Development", eligibility: "8.0 CGPA", offers: 12, package: "28.5 LPA", selectionRate: "4%" },
  { company: "Microsoft", sector: "Product Development", eligibility: "8.5 CGPA", offers: 4, package: "42.0 LPA", selectionRate: "2%" },
  { company: "L&T Core", sector: "Core Engineering", eligibility: "7.0 CGPA", offers: 15, package: "6.5 LPA", selectionRate: "12%" },
];

// ── CUSTOM SHARED SUB-COMPONENTS ───────────────────────────────────────────

function Card({ children, style = {} }) {
  return <div style={{ background: C.card, borderRadius: "12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(26,95,168,0.06)", ...style }}>{children}</div>;
}

function PrimaryBtn({ onClick, children, icon: Icon }) {
  return (
    <button type="button" onClick={onClick} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 16px", borderRadius: "9px", border: "none", background: C.btnPrimary, color: C.accent, fontWeight: 700, fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap", transition: "background 0.14s" }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "#adc9e7"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = C.btnPrimary; }}>
      {Icon && <Icon style={{ width: "16px", height: "16px" }} />}
      {children}
    </button>
  );
}

const TH = ({ children, style }) => <th style={{ padding: "10px 14px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", background: "#F4F8FC", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap", ...style }}>{children}</th>;
const TD = ({ children, style }) => <td style={{ padding: "11px 14px", fontSize: "13px", color: C.textPrimary, borderBottom: `1px solid ${C.border}`, verticalAlign: "middle", ...style }}>{children}</td>;

// ── EXPORT UTILITIES ────────────────────────────────────────────────────────

const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) return;
  const headers = Object.keys(data[0]).join(",");
  const rows = data.map(row => 
    Object.values(row)
      .map(val => {
        let str = String(val);
        if (str.includes(",") || str.includes("\n") || str.includes('"')) {
          str = `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      })
      .join(",")
  );
  const csvContent = [headers, ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export default function Reports() {
  const [activeTab, setActiveTab] = useState("attendance");

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }} className="no-print">
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>Reports & Analytics</h1>
          <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Generate and view institutional reports including student grades, attendance, and placement statistics</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <PrimaryBtn onClick={handlePrint} icon={PrintOutlined}>Print Report</PrimaryBtn>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: `1px solid ${C.border}`, gap: "4px", paddingBottom: "2px" }} className="no-print">
        {[
          { id: "attendance", label: "Attendance Report", icon: CalendarTodayOutlined },
          { id: "batches", label: "Batch Report", icon: GroupOutlined },
          { id: "faculty", label: "Faculty Performance", icon: AssignmentIndOutlined },
          { id: "student", label: "Student Performance", icon: SchoolOutlined },
          { id: "placements", label: "Placement Reports", icon: TrendingUpOutlined },
        ].map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 16px",
                border: "none",
                borderRadius: "8px 8px 0 0",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "13px",
                background: active ? C.accentLight : "transparent",
                color: active ? C.accent : C.textSecondary,
                borderBottom: active ? `2px solid ${C.accent}` : "none",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "#EEF4F9"; }}
              onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
            >
              <t.icon style={{ width: "16px", height: "16px" }} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      {activeTab === "attendance" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Header Row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0, color: C.textPrimary }}>Attendance Analytics</h2>
            <PrimaryBtn onClick={() => exportToCSV(ATTENDANCE_TABLE, "attendance_report.csv")} icon={FileDownloadOutlined}>Export CSV</PrimaryBtn>
          </div>

          {/* KPIs */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px" }}>
            {[
              { label: "Average Attendance Rate", value: ATTENDANCE_SUMMARY.avg, icon: CheckCircleOutlined, color: C.success },
              { label: "Low Attendance Warning (Below 75%)", value: ATTENDANCE_SUMMARY.below75, icon: AssessmentOutlined, color: C.danger },
              { label: "Total Sessions Conducted", value: ATTENDANCE_SUMMARY.totalClasses, icon: CalendarTodayOutlined, color: C.accent }
            ].map((k) => (
              <Card key={k.label} style={{ padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k.label}</span>
                    <h3 style={{ fontSize: "24px", fontWeight: 800, margin: "4px 0 0", color: C.textPrimary }}>{k.value}</h3>
                  </div>
                  <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "#F0F4F8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <k.icon style={{ color: k.color, width: "18px" }} />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Chart & Table */}
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "14px" }}>
            <Card style={{ padding: "16px" }}>
              <span style={{ fontSize: "13px", fontWeight: 700, color: C.textPrimary, display: "block", marginBottom: "14px" }}>Batch-wise Average Attendance Percentage</span>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ATTENDANCE_CHART} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="batch" stroke={C.textSecondary} fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke={C.textSecondary} fontSize={11} tickLine={false} />
                    <Tooltip cursor={{ fill: "#F8FAFC" }} />
                    <Bar dataKey="attendance" fill="#1A5FA8" radius={[4, 4, 0, 0]} barSize={28} name="Attendance %" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "16px", borderBottom: `1px solid ${C.border}` }}>
                <span style={{ fontSize: "13px", fontWeight: 700, color: C.textPrimary }}>Critical Attendance Alerts</span>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <TH>Student</TH>
                      <TH>Batch</TH>
                      <TH>Attendance</TH>
                      <TH>Status</TH>
                    </tr>
                  </thead>
                  <tbody>
                    {ATTENDANCE_TABLE.map((item, index) => (
                      <tr key={index} style={{ background: index % 2 === 0 ? "#fff" : "#FAFCFF" }}>
                        <TD style={{ fontWeight: 600 }}>{item.student}</TD>
                        <TD>{item.batch}</TD>
                        <TD><span style={{ fontWeight: 700, color: item.pct < 75 ? C.danger : C.textPrimary }}>{item.pct}%</span></TD>
                        <TD>
                          <span style={{
                            padding: "2px 8px", borderRadius: "10px", fontSize: "11px", fontWeight: 600,
                            background: item.pct < 75 ? "#FFF5F5" : "#F0FFF4", color: item.pct < 75 ? C.danger : C.success
                          }}>
                            {item.status}
                          </span>
                        </TD>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "batches" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Header Row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0, color: C.textPrimary }}>Batch Metrics & Comparison</h2>
            <PrimaryBtn onClick={() => exportToCSV(BATCH_TABLE, "batches_report.csv")} icon={FileDownloadOutlined}>Export CSV</PrimaryBtn>
          </div>

          {/* KPIs */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
            {[
              { label: "Active Batches", value: BATCH_SUMMARY.total, icon: GroupOutlined, color: C.accent },
              { label: "Total Students Registered", value: BATCH_SUMMARY.strength, icon: SchoolOutlined, color: C.warning },
              { label: "Average CGPA", value: BATCH_SUMMARY.avgCGPA, icon: CheckCircleOutlined, color: C.success },
              { label: "Overall Placed %", value: BATCH_SUMMARY.placementRate, icon: TrendingUpOutlined, color: C.success }
            ].map((k) => (
              <Card key={k.label} style={{ padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k.label}</span>
                    <h3 style={{ fontSize: "24px", fontWeight: 800, margin: "4px 0 0", color: C.textPrimary }}>{k.value}</h3>
                  </div>
                  <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "#F0F4F8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <k.icon style={{ color: k.color, width: "18px" }} />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Chart & Table */}
          <Card style={{ padding: "16px" }}>
            <span style={{ fontSize: "13px", fontWeight: 700, color: C.textPrimary, display: "block", marginBottom: "14px" }}>Placement Percentage vs Average CGPA by Batch</span>
            <div style={{ width: "100%", height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={BATCH_CHART} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="batch" stroke={C.textSecondary} fontSize={11} tickLine={false} />
                  <YAxis yAxisId="left" orientation="left" domain={[0, 10]} stroke={C.accent} fontSize={11} tickLine={false} label={{ value: 'Avg CGPA', angle: -90, position: 'insideLeft', offset: 10 }} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} stroke={C.success} fontSize={11} tickLine={false} label={{ value: 'Placement %', angle: 90, position: 'insideRight', offset: 10 }} />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="avgCGPA" fill="#1A5FA8" radius={[4, 4, 0, 0]} name="Avg CGPA" barSize={16} />
                  <Bar yAxisId="right" dataKey="placedPct" fill="#38A169" radius={[4, 4, 0, 0]} name="Placement Rate %" barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <TH>Batch Name</TH>
                    <TH>Dept</TH>
                    <TH>Total Students</TH>
                    <TH>Avg CGPA</TH>
                    <TH>Avg Package</TH>
                    <TH>Placed %</TH>
                  </tr>
                </thead>
                <tbody>
                  {BATCH_TABLE.map((row, idx) => (
                    <tr key={idx} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}>
                      <TD style={{ fontWeight: 600 }}>{row.batch}</TD>
                      <TD>{row.dept}</TD>
                      <TD>{row.size} students</TD>
                      <TD>{row.avgCGPA}</TD>
                      <TD>{row.avgPackage}</TD>
                      <TD>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div style={{ flex: 1, height: "6px", background: "#E2E8F0", borderRadius: "10px", overflow: "hidden", minWidth: "80px" }}>
                            <div style={{ width: `${row.placedPct}%`, height: "100%", background: row.placedPct > 70 ? C.success : row.placedPct > 50 ? C.warning : C.danger }} />
                          </div>
                          <span style={{ fontWeight: 700, fontSize: "12.5px" }}>{row.placedPct}%</span>
                        </div>
                      </TD>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "faculty" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Header Row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0, color: C.textPrimary }}>Faculty Evaluation & Performance Index</h2>
            <PrimaryBtn onClick={() => exportToCSV(FACULTY_TABLE, "faculty_performance.csv")} icon={FileDownloadOutlined}>Export CSV</PrimaryBtn>
          </div>

          {/* KPIs */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px" }}>
            {[
              { label: "Active Faculty Members", value: FACULTY_SUMMARY.active, icon: GroupOutlined, color: C.accent },
              { label: "Avg Feedback Score", value: FACULTY_SUMMARY.avgRating, icon: StarRateOutlined, color: C.warning },
              { label: "Syllabus Coverage Completed", value: FACULTY_SUMMARY.completed, icon: CheckCircleOutlined, color: C.success }
            ].map((k) => (
              <Card key={k.label} style={{ padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k.label}</span>
                    <h3 style={{ fontSize: "24px", fontWeight: 800, margin: "4px 0 0", color: C.textPrimary }}>{k.value}</h3>
                  </div>
                  <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "#F0F4F8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <k.icon style={{ color: k.color, width: "18px" }} />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Chart & Table */}
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "14px" }}>
            <Card style={{ padding: "16px" }}>
              <span style={{ fontSize: "13px", fontWeight: 700, color: C.textPrimary, display: "block", marginBottom: "14px" }}>Faculty Feedback Score Rating</span>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={FACULTY_CHART} layout="vertical" margin={{ top: 10, right: 10, left: 30, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                    <XAxis type="number" domain={[0, 5]} stroke={C.textSecondary} fontSize={11} tickLine={false} />
                    <YAxis dataKey="name" type="category" stroke={C.textSecondary} fontSize={10} tickLine={false} width={100} />
                    <Tooltip />
                    <Bar dataKey="rating" fill="#D69E2E" radius={[0, 4, 4, 0]} barSize={14} name="Rating (1-5)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "16px", borderBottom: `1px solid ${C.border}` }}>
                <span style={{ fontSize: "13px", fontWeight: 700, color: C.textPrimary }}>Detailed Feedback Stats</span>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <TH>Instructor</TH>
                      <TH>Dept</TH>
                      <TH>Rating</TH>
                      <TH>Attendance Idx</TH>
                    </tr>
                  </thead>
                  <tbody>
                    {FACULTY_TABLE.map((row, idx) => (
                      <tr key={idx} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}>
                        <TD style={{ fontWeight: 600 }}>{row.name}</TD>
                        <TD>{row.dept}</TD>
                        <TD>
                          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            <StarRateOutlined style={{ color: "#D69E2E", width: "15px" }} />
                            <span style={{ fontWeight: 700 }}>{row.rating}</span>
                          </div>
                        </TD>
                        <TD style={{ color: C.textSecondary }}>{row.attendanceIdx}</TD>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "student" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Header Row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0, color: C.textPrimary }}>Student Performance & Placement Readiness</h2>
            <PrimaryBtn onClick={() => exportToCSV(STUDENT_TABLE, "students_grades_report.csv")} icon={FileDownloadOutlined}>Export CSV</PrimaryBtn>
          </div>

          {/* KPIs */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
            {[
              { label: "Avg Resume Score", value: STUDENT_SUMMARY.avgResume, icon: StarRateOutlined, color: C.warning },
              { label: "Avg Aptitude Score", value: STUDENT_SUMMARY.avgAptitude, icon: AssessmentOutlined, color: C.accent },
              { label: "Top Academic Performance", value: STUDENT_SUMMARY.topPerfomer, icon: SchoolOutlined, color: C.success },
              { label: "Already Placed", value: STUDENT_SUMMARY.placed, icon: CheckCircleOutlined, color: C.success }
            ].map((k) => (
              <Card key={k.label} style={{ padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k.label}</span>
                    <h3 style={{ fontSize: "24px", fontWeight: 800, margin: "4px 0 0", color: C.textPrimary }}>{k.value}</h3>
                  </div>
                  <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "#F0F4F8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <k.icon style={{ color: k.color, width: "18px" }} />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Chart & Table */}
          <Card style={{ padding: "16px" }}>
            <span style={{ fontSize: "13px", fontWeight: 700, color: C.textPrimary, display: "block", marginBottom: "14px" }}>Placement Readiness (Average Training Scores) by Batch</span>
            <div style={{ width: "100%", height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={STUDENT_CHART} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="batch" stroke={C.textSecondary} fontSize={11} tickLine={false} />
                  <YAxis domain={[50, 100]} stroke={C.textSecondary} fontSize={11} tickLine={false} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="aptitude" stroke="#1A5FA8" strokeWidth={2.5} name="Aptitude Avg" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="technical" stroke="#E53E3E" strokeWidth={2.5} name="Technical Avg" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="softskills" stroke="#38A169" strokeWidth={2.5} name="Soft Skills Avg" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="resume" stroke="#D69E2E" strokeWidth={2.5} name="Resume Score Avg" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <TH>Student</TH>
                    <TH>Batch</TH>
                    <TH>CGPA</TH>
                    <TH>Resume %</TH>
                    <TH>Aptitude %</TH>
                    <TH>Technical %</TH>
                    <TH>Mock Rating</TH>
                  </tr>
                </thead>
                <tbody>
                  {STUDENT_TABLE.map((row, idx) => (
                    <tr key={idx} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}>
                      <TD style={{ fontWeight: 600 }}>{row.name}</TD>
                      <TD>{row.batch}</TD>
                      <TD style={{ fontWeight: 700 }}>{row.cgpa}</TD>
                      <TD>{row.resume}%</TD>
                      <TD>{row.aptitude}%</TD>
                      <TD>{row.technical}%</TD>
                      <TD>
                        <span style={{
                          padding: "2px 8px", borderRadius: "10px", fontSize: "11px", fontWeight: 700,
                          background: row.mockRating.startsWith("A") ? "#F0FFF4" : "#FFFBEB", color: row.mockRating.startsWith("A") ? C.success : C.warning
                        }}>
                          {row.mockRating}
                        </span>
                      </TD>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "placements" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Header Row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0, color: C.textPrimary }}>Placement Statistics & Company Tracker</h2>
            <PrimaryBtn onClick={() => exportToCSV(PLACEMENT_TABLE, "placements_tracker.csv")} icon={FileDownloadOutlined}>Export CSV</PrimaryBtn>
          </div>

          {/* KPIs */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
            {[
              { label: "Overall Placement Rate", value: PLACEMENT_SUMMARY.rate, icon: AutoGraphOutlined, color: C.success },
              { label: "Highest Package Offered", value: PLACEMENT_SUMMARY.highest, icon: TrendingUpOutlined, color: C.success },
              { label: "Average Package", value: PLACEMENT_SUMMARY.average, icon: StarRateOutlined, color: C.warning },
              { label: "Recruiters Visited", value: PLACEMENT_SUMMARY.companies, icon: GroupOutlined, color: C.accent }
            ].map((k) => (
              <Card key={k.label} style={{ padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k.label}</span>
                    <h3 style={{ fontSize: "24px", fontWeight: 800, margin: "4px 0 0", color: C.textPrimary }}>{k.value}</h3>
                  </div>
                  <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "#F0F4F8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <k.icon style={{ color: k.color, width: "18px" }} />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Chart & Table */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: "14px" }}>
            <Card style={{ padding: "16px" }}>
              <span style={{ fontSize: "13px", fontWeight: 700, color: C.textPrimary, display: "block", marginBottom: "14px" }}>Offers Allocation by Industry Sector</span>
              <div style={{ width: "100%", height: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={PLACEMENT_CHART} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={3} dataKey="value" nameKey="name">
                      {PLACEMENT_CHART.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "16px", borderBottom: `1px solid ${C.border}` }}>
                <span style={{ fontSize: "13px", fontWeight: 700, color: C.textPrimary }}>Company-wise Recruitment Summary</span>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <TH>Recruiter</TH>
                      <TH>Sector</TH>
                      <TH>Package</TH>
                      <TH>Offers Made</TH>
                      <TH>Selection Rate</TH>
                    </tr>
                  </thead>
                  <tbody>
                    {PLACEMENT_TABLE.map((row, idx) => (
                      <tr key={idx} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}>
                        <TD style={{ fontWeight: 600 }}>{row.company}</TD>
                        <TD style={{ fontSize: "12px", color: C.textSecondary }}>{row.sector}</TD>
                        <TD style={{ fontWeight: 700 }}>{row.package}</TD>
                        <TD style={{ fontWeight: 700 }}>{row.offers}</TD>
                        <TD>{row.selectionRate}</TD>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
