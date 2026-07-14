import { useState, useMemo } from "react";
import {
  SearchOutlined, VisibilityOutlined, CloseOutlined, SendOutlined,
  QuestionAnswerOutlined, CheckCircleOutlined, TrendingUpOutlined,
  PersonOutlined, CalendarTodayOutlined, PendingOutlined,
} from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, Snackbar, Alert, Tooltip } from "@mui/material";

const C = {
  accent: "#1A5FA8", card: "#FFFFFF", textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec", btnSecondary: "#1A202C",
  danger: "#E53E3E", success: "#38A169",
};

const MOCK_QUERIES = [
  { id: "QRY-001", student: "Ravi Kumar",   rollNo: "CSE2021001", dept: "CSE", subject: "Placement eligibility criteria",          createdAt: "2024-07-06", status: "Pending",  priority: "High",   messages: [{ from: "Ravi Kumar",   text: "Can you clarify what the minimum CGPA is for TCS drive?", time: "07/06 09:15" }] },
  { id: "QRY-002", student: "Priya Sharma",  rollNo: "CSE2021002", dept: "CSE", subject: "Application form not submitting",          createdAt: "2024-07-07", status: "Resolved", priority: "Medium", messages: [{ from: "Priya Sharma",  text: "I keep getting an error when submitting my application.", time: "07/07 11:00" }, { from: "Admin", text: "Please clear your cache and try again in incognito mode.", time: "07/07 11:30" }] },
  { id: "QRY-003", student: "Ankit Das",     rollNo: "ECE2021001", dept: "ECE", subject: "Resume review request",                    createdAt: "2024-07-08", status: "Pending",  priority: "Low",    messages: [{ from: "Ankit Das",     text: "Could you please review my resume before the drive?", time: "07/08 14:00" }] },
  { id: "QRY-004", student: "Divya Menon",   rollNo: "IT2021001",  dept: "IT",  subject: "Interview schedule query",                 createdAt: "2024-07-09", status: "Pending",  priority: "High",   messages: [{ from: "Divya Menon",   text: "When will the Infosys interview schedule be announced?", time: "07/09 10:00" }] },
  { id: "QRY-005", student: "Lakshmi Iyer",  rollNo: "CSE2022001", dept: "CSE", subject: "How to apply for multiple companies?",     createdAt: "2024-07-05", status: "Resolved", priority: "Low",    messages: [{ from: "Lakshmi Iyer",  text: "Can I apply for more than one company at the same time?", time: "07/05 16:30" }, { from: "Admin", text: "Yes, you can apply for multiple companies as long as all eligibility criteria are met.", time: "07/05 17:00" }] },
];

const PRIORITY_META = {
  Low:    { bg: "#EBF8FF", color: "#2B6CB0" },
  Medium: { bg: "#FFFBEB", color: "#B7791F" },
  High:   { bg: "#FFF5F5", color: "#C53030" },
};

function Card({ children, style = {} }) {
  return <div style={{ background: C.card, borderRadius: "12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(26,95,168,0.06)", ...style }}>{children}</div>;
}
function StatusBadge({ status }) {
  const map = { Pending: { bg: "#EAF2FB", color: C.accent }, Resolved: { bg: "#F0FFF4", color: C.success }, Closed: { bg: "#F7FAFC", color: "#718096" } };
  const m = map[status] || map.Pending;
  return <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "3px 10px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 600, background: m.bg, color: m.color }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: m.color }} />{status}</span>;
}
function PriorityBadge({ priority }) {
  const m = PRIORITY_META[priority] || PRIORITY_META.Low;
  return <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 700, background: m.bg, color: m.color }}>{priority}</span>;
}
function iconBtn(bg, color) {
  return { width: "28px", height: "28px", borderRadius: "7px", border: "none", background: bg, color, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" };
}
const TH = ({ children }) => <th style={{ padding: "10px 14px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", background: "#F4F8FC", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{children}</th>;
const TD = ({ children, style }) => <td style={{ padding: "11px 14px", fontSize: "13px", color: C.textPrimary, borderBottom: `1px solid ${C.border}`, verticalAlign: "middle", ...style }}>{children}</td>;

export default function Query() {
  const [queries, setQueries]     = useState(MOCK_QUERIES);
  const [search, setSearch]       = useState("");
  const [statusFilter, setStatusF]= useState("All");
  const [detail, setDetail]       = useState(null);
  const [reply, setReply]         = useState("");
  const [snack, setSnack]         = useState({ open: false, msg: "", sev: "success" });

  const total    = queries.length;
  const pending  = queries.filter(q => q.status === "Pending").length;
  const resolved = queries.filter(q => q.status === "Resolved").length;

  const filtered = useMemo(() => queries.filter((q) => {
    const matchSearch = [q.student, q.rollNo, q.subject, q.dept].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || q.status === statusFilter;
    return matchSearch && matchStatus;
  }), [queries, search, statusFilter]);

  const notify = (msg, sev = "success") => setSnack({ open: true, msg, sev });

  const updateQuery = (id, patch) => {
    setQueries((prev) => prev.map((q) => q.id === id ? { ...q, ...patch } : q));
    if (detail?.id === id) setDetail((d) => ({ ...d, ...patch }));
  };

  const handleResolve = (q) => { updateQuery(q.id, { status: "Resolved" }); notify(`Query ${q.id} marked resolved.`); };

  const handleSendReply = () => {
    if (!reply.trim()) return;
    const msg = { from: "Admin", text: reply.trim(), time: new Date().toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit", month: "2-digit", day: "2-digit" }) };
    updateQuery(detail.id, { messages: [...detail.messages, msg], status: "Resolved" });
    setReply("");
    notify("Reply sent successfully.");
  };

  const avatarColors = ["#1A5FA8", "#38A169", "#D69E2E", "#9B59B6", "#E53E3E", "#2980B9"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Header */}
      <div>
        <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>Student Queries</h1>
        <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>View and reply to student queries and questions</p>
      </div>

      {/* KPI */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Total Queries",    value: total,    icon: QuestionAnswerOutlined, accent: "#1A5FA8", light: "#EAF2FB" },
          { label: "Pending",          value: pending,  icon: PendingOutlined,        accent: "#D69E2E", light: "#FFFBEB" },
          { label: "Resolved",         value: resolved, icon: CheckCircleOutlined,   accent: "#38A169", light: "#F0FFF4" },
          { label: "Avg Response Time",value: "2.4 hrs",icon: TrendingUpOutlined,    accent: "#9B59B6", light: "#F3E8FF" },
        ].map(({ label, value, icon: Icon, accent, light }) => (
          <Card key={label} style={{ padding: "16px 18px", cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                <p style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.5px" }}>{value}</p>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <TrendingUpOutlined style={{ width: "13px", height: "13px", color: "#38A169" }} />
                  <span style={{ fontSize: "11.5px", fontWeight: 600, color: "#38A169" }}>+5%</span>
                  <span style={{ fontSize: "11px", color: C.textSecondary }}>vs last month</span>
                </div>
              </div>
              <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: light, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon style={{ width: "20px", height: "20px", color: accent }} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <SearchOutlined style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", width: "15px", color: C.textSecondary, pointerEvents: "none" }} />
            <input type="text" placeholder="Search student, query subject…" value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
              onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} />
          </div>
          <div style={{ display: "flex", gap: "5px" }}>
            {["All", "Pending", "Resolved", "Closed"].map((s) => (
              <button key={s} type="button" onClick={() => setStatusF(s)}
                style={{ padding: "6px 14px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 600, background: statusFilter === s ? C.btnPrimary : "transparent", color: statusFilter === s ? C.accent : C.textSecondary }}>
                {s}
              </button>
            ))}
          </div>
          <span style={{ marginLeft: "auto", fontSize: "12px", color: C.textSecondary }}>{filtered.length} quer{filtered.length !== 1 ? "ies" : "y"}</span>
        </div>
      </Card>

      {/* Table */}
      <Card style={{ overflow: "hidden", padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <TH>Query ID</TH>
                <TH>Student</TH>
                <TH>Subject</TH>
                <TH>Priority</TH>
                <TH>Messages</TH>
                <TH>Created</TH>
                <TH>Status</TH>
                <TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                  <QuestionAnswerOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />No queries found
                </td></tr>
              ) : filtered.map((q, idx) => (
                <tr key={q.id} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}>
                  <TD><code style={{ background: "#F0F4F8", padding: "2px 7px", borderRadius: "5px", fontSize: "12px" }}>{q.id}</code></TD>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: avatarColors[idx % avatarColors.length], display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <span style={{ color: "#fff", fontSize: "10px", fontWeight: 700 }}>{q.student.split(" ").map(w => w[0]).join("").slice(0, 2)}</span>
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: "13px" }}>{q.student}</p>
                        <p style={{ margin: 0, fontSize: "11px", color: C.textSecondary }}>{q.rollNo} — {q.dept}</p>
                      </div>
                    </div>
                  </TD>
                  <TD>
                    <button type="button" onClick={() => setDetail(q)}
                      style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: 0, fontWeight: 600, fontSize: "13px", color: C.accent, textDecoration: "underline" }}>
                      {q.subject}
                    </button>
                  </TD>
                  <TD><PriorityBadge priority={q.priority} /></TD>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <QuestionAnswerOutlined style={{ width: "13px", height: "13px", color: C.textSecondary }} />
                      <span style={{ fontWeight: 700 }}>{q.messages.length}</span>
                    </div>
                  </TD>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <CalendarTodayOutlined style={{ width: "12px", height: "12px", color: C.textSecondary }} />
                      <span style={{ fontSize: "12px" }}>{q.createdAt}</span>
                    </div>
                  </TD>
                  <TD><StatusBadge status={q.status} /></TD>
                  <TD>
                    <div style={{ display: "flex", gap: "4px" }}>
                      <Tooltip title="View & Reply" arrow><button type="button" onClick={() => setDetail(q)} style={iconBtn("#EAF2FB", C.accent)}><VisibilityOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Mark Resolved" arrow><button type="button" onClick={() => handleResolve(q)} style={iconBtn("#F0FFF4", C.success)}><CheckCircleOutlined style={{ width: "15px" }} /></button></Tooltip>
                    </div>
                  </TD>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Detail & Reply Dialog */}
      <Dialog open={!!detail} onClose={() => setDetail(null)} maxWidth="md" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        {detail && (
          <>
            <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>{detail.subject}</span>
                <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                  <code style={{ fontSize: "11px", background: "#EAF2FB", padding: "2px 7px", borderRadius: "5px", color: C.accent }}>{detail.id}</code>
                  <PriorityBadge priority={detail.priority} />
                  <StatusBadge status={detail.status} />
                </div>
              </div>
              <button type="button" onClick={() => setDetail(null)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined /></button>
            </DialogTitle>

            <DialogContent style={{ padding: "20px 24px" }}>
              {/* Student info */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "18px" }}>
                {[
                  [PersonOutlined,       "Student",   detail.student   ],
                  [PersonOutlined,       "Roll No",   detail.rollNo    ],
                  [CalendarTodayOutlined,"Department",detail.dept      ],
                  [CalendarTodayOutlined,"Created",   detail.createdAt ],
                  [CheckCircleOutlined,  "Status",    detail.status    ],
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

              {/* Conversation */}
              <p style={{ margin: "0 0 10px", fontSize: "12px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Conversation ({detail.messages.length})
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "200px", overflowY: "auto", marginBottom: "12px", paddingRight: "4px" }}>
                {detail.messages.length === 0 ? (
                  <p style={{ fontSize: "13px", color: C.textSecondary, textAlign: "center", padding: "16px 0" }}>No messages yet.</p>
                ) : detail.messages.map((m, i) => {
                  const isAdmin = m.from === "Admin";
                  return (
                    <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: isAdmin ? "flex-end" : "flex-start" }}>
                      <div style={{ maxWidth: "80%", padding: "9px 13px", borderRadius: isAdmin ? "12px 12px 4px 12px" : "12px 12px 12px 4px", background: isAdmin ? "#EAF2FB" : "#F4F8FC", border: `1px solid ${C.border}` }}>
                        <p style={{ margin: 0, fontSize: "12px", fontWeight: 700, color: C.accent }}>{m.from}</p>
                        <p style={{ margin: "2px 0 0", fontSize: "13px", color: C.textPrimary }}>{m.text}</p>
                      </div>
                      <span style={{ fontSize: "10.5px", color: C.textSecondary, marginTop: "2px" }}>{m.time}</span>
                    </div>
                  );
                })}
              </div>

              {/* Reply box */}
              <div style={{ display: "flex", gap: "8px" }}>
                <input type="text" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Type your reply…" onKeyDown={(e) => e.key === "Enter" && handleSendReply()}
                  style={{ flex: 1, padding: "9px 13px", borderRadius: "9px", border: "1.5px solid rgba(216,230,244,0.9)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none" }}
                  onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
                  onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.9)"; e.target.style.background = "#F0F4F8"; }} />
                <button type="button" onClick={handleSendReply}
                  style={{ padding: "9px 16px", borderRadius: "9px", border: "none", background: C.btnPrimary, color: C.accent, fontWeight: 700, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}>
                  <SendOutlined style={{ width: "15px" }} /> Send
                </button>
              </div>

              {/* Action buttons */}
              <div style={{ display: "flex", gap: "8px", marginTop: "16px", paddingTop: "14px", borderTop: `1px solid ${C.border}` }}>
                <button type="button" onClick={() => { handleResolve(detail); }} style={{ flex: 1, padding: "9px", borderRadius: "9px", border: "none", background: "#F0FFF4", color: C.success, fontWeight: 700, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                  <CheckCircleOutlined style={{ width: "15px" }} /> Mark Resolved
                </button>
                <button type="button" onClick={() => { updateQuery(detail.id, { status: "Closed" }); setDetail(null); }} style={{ flex: 1, padding: "9px", borderRadius: "9px", border: "none", background: "#FFF5F5", color: C.danger, fontWeight: 700, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                  <CloseOutlined style={{ width: "15px" }} /> Close Query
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
