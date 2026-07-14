import { useState, useMemo } from "react";
import {
  AddOutlined, SearchOutlined, VisibilityOutlined, CloseOutlined, SendOutlined,
  ConfirmationNumberOutlined, CheckCircleOutlined, TrendingUpOutlined,
  AssignmentOutlined, CancelOutlined, PersonOutlined, CalendarTodayOutlined,
} from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert, Tooltip } from "@mui/material";

const C = {
  accent: "#1A5FA8", card: "#FFFFFF", textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec", btnSecondary: "#1A202C",
  danger: "#E53E3E", success: "#38A169",
};

const PRIORITY_META = {
  Low:      { bg: "#EBF8FF", color: "#2B6CB0" },
  Medium:   { bg: "#FFFBEB", color: "#B7791F" },
  High:     { bg: "#FFF5F5", color: "#C53030" },
  Critical: { bg: "#1A202C", color: "#FFFFFF" },
};
const STATUS_META = {
  Open:          { bg: "#EAF2FB", color: "#1A5FA8" },
  "In Progress": { bg: "#FFFBEB", color: "#B7791F" },
  Resolved:      { bg: "#F0FFF4", color: "#276749" },
  Closed:        { bg: "#F7FAFC", color: "#718096" },
};

let TKT_ID = 2000;
const MOCK_TICKETS = [
  { id: "TKT-2001", subject: "Dashboard data not loading",   priority: "High",     status: "Open",        createdAt: "2024-07-08", desc: "The dashboard charts are blank after the latest update.", messages: [] },
  { id: "TKT-2002", subject: "Bulk import CSV error",        priority: "Medium",   status: "In Progress", createdAt: "2024-07-06", desc: "CSV import fails for files over 200 rows.", messages: [{ from: "Super Admin", text: "We are looking into the CSV parsing issue.", time: "07/06 14:00" }] },
  { id: "TKT-2003", subject: "Cannot schedule batch class",  priority: "Low",      status: "Resolved",    createdAt: "2024-07-04", desc: "Scheduling page throws error when selecting certain rooms.", messages: [{ from: "Super Admin", text: "Fixed in latest release.", time: "07/05 10:00" }] },
];
const EMPTY_FORM = { subject: "", priority: "Medium", desc: "" };

function Card({ children, style = {} }) {
  return <div style={{ background: C.card, borderRadius: "12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(26,95,168,0.06)", ...style }}>{children}</div>;
}
function PrimaryBtn({ onClick, children, icon: Icon }) {
  return (
    <button type="button" onClick={onClick} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "9px 18px", borderRadius: "9px", border: "none", background: C.btnPrimary, color: C.accent, fontWeight: 700, fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap" }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "#adc9e7"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = C.btnPrimary; }}>
      {Icon && <Icon style={{ width: "16px", height: "16px" }} />}{children}
    </button>
  );
}
function SecondaryBtn({ onClick, children, danger }) {
  return (
    <button type="button" onClick={onClick} style={{ padding: "7px 16px", borderRadius: "8px", border: "none", background: danger ? C.danger : C.btnSecondary, color: "#fff", fontWeight: 600, fontSize: "13px", cursor: "pointer" }}
      onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.85"; }}
      onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}>
      {children}
    </button>
  );
}
function PriorityBadge({ priority }) {
  const m = PRIORITY_META[priority] || PRIORITY_META.Low;
  return <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 700, background: m.bg, color: m.color }}>{priority}</span>;
}
function StatusBadge({ status }) {
  const m = STATUS_META[status] || STATUS_META.Open;
  return <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "3px 10px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 600, background: m.bg, color: m.color }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: m.color }} />{status}</span>;
}
function Field({ label, id, required, value, onChange, as, options, type = "text" }) {
  const style = { width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.9)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" };
  const handlers = {
    onFocus: (e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; },
    onBlur:  (e) => { e.target.style.borderColor = "rgba(216,230,244,0.9)"; e.target.style.background = "#F0F4F8"; },
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
      <label htmlFor={id} style={{ fontSize: "12px", fontWeight: 600, color: C.textPrimary }}>{label}{required && <span style={{ color: C.danger }}> *</span>}</label>
      {as === "select" ? (
        <select id={id} value={value} onChange={onChange} style={style} {...handlers}>{options.map((o) => <option key={o}>{o}</option>)}</select>
      ) : as === "textarea" ? (
        <textarea id={id} value={value} onChange={onChange} rows={4} style={{ ...style, resize: "vertical" }} {...handlers} />
      ) : (
        <input id={id} type={type} required={required} value={value} onChange={onChange} placeholder={label} style={style} {...handlers} />
      )}
    </div>
  );
}
function iconBtn(bg, color) {
  return { width: "28px", height: "28px", borderRadius: "7px", border: "none", background: bg, color, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" };
}
const TH = ({ children }) => <th style={{ padding: "10px 14px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", background: "#F4F8FC", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{children}</th>;
const TD = ({ children, style }) => <td style={{ padding: "11px 14px", fontSize: "13px", color: C.textPrimary, borderBottom: `1px solid ${C.border}`, verticalAlign: "middle", ...style }}>{children}</td>;

export default function AdminSupport() {
  const [tickets, setTickets]     = useState(MOCK_TICKETS);
  const [search, setSearch]       = useState("");
  const [statusFilter, setStatusF]= useState("All");
  const [formOpen, setFormOpen]   = useState(false);
  const [detail, setDetail]       = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [reply, setReply]         = useState("");
  const [snack, setSnack]         = useState({ open: false, msg: "", sev: "success" });

  const total    = tickets.length;
  const open     = tickets.filter(t => t.status === "Open").length;
  const inProg   = tickets.filter(t => t.status === "In Progress").length;
  const resolved = tickets.filter(t => t.status === "Resolved").length;

  const filtered = useMemo(() => tickets.filter((t) => {
    const matchSearch = [t.id, t.subject].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || t.status === statusFilter;
    return matchSearch && matchStatus;
  }), [tickets, search, statusFilter]);

  const notify   = (msg, sev = "success") => setSnack({ open: true, msg, sev });
  const setField = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleRaise = () => {
    if (!form.subject.trim() || !form.desc.trim()) { notify("Please fill required fields.", "error"); return; }
    const newTicket = {
      ...form,
      id: `TKT-${++TKT_ID}`,
      status: "Open",
      createdAt: new Date().toISOString().slice(0, 10),
      messages: [],
    };
    setTickets((prev) => [newTicket, ...prev]);
    setFormOpen(false);
    setForm(EMPTY_FORM);
    notify("Support ticket raised to Super Admin.");
  };

  const updateTicket = (id, patch) => {
    setTickets((prev) => prev.map((t) => t.id === id ? { ...t, ...patch } : t));
    if (detail?.id === id) setDetail((d) => ({ ...d, ...patch }));
  };

  const handleSendReply = () => {
    if (!reply.trim()) return;
    const msg = { from: "Admin", text: reply.trim(), time: new Date().toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit", month: "2-digit", day: "2-digit" }) };
    updateTicket(detail.id, { messages: [...detail.messages, msg] });
    setReply("");
    notify("Message sent.");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>Support</h1>
          <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Raise and track support tickets to the Super Admin</p>
        </div>
        <PrimaryBtn onClick={() => setFormOpen(true)} icon={AddOutlined}>Raise Ticket</PrimaryBtn>
      </div>

      {/* KPI */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Total Tickets",  value: total,    icon: ConfirmationNumberOutlined, accent: "#1A5FA8", light: "#EAF2FB" },
          { label: "Open",           value: open,     icon: AssignmentOutlined,         accent: "#D69E2E", light: "#FFFBEB" },
          { label: "In Progress",    value: inProg,   icon: TrendingUpOutlined,         accent: "#9B59B6", light: "#F3E8FF" },
          { label: "Resolved",       value: resolved, icon: CheckCircleOutlined,        accent: "#38A169", light: "#F0FFF4" },
        ].map(({ label, value, icon: Icon, accent, light }) => (
          <Card key={label} style={{ padding: "16px 18px", cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                <p style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.5px" }}>{value}</p>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <TrendingUpOutlined style={{ width: "13px", height: "13px", color: "#38A169" }} />
                  <span style={{ fontSize: "11.5px", fontWeight: 600, color: "#38A169" }}>+2%</span>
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
            <input type="text" placeholder="Search ticket ID, subject…" value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
              onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} />
          </div>
          <div style={{ display: "flex", gap: "5px" }}>
            {["All", "Open", "In Progress", "Resolved", "Closed"].map((s) => (
              <button key={s} type="button" onClick={() => setStatusF(s)}
                style={{ padding: "5px 12px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 600, background: statusFilter === s ? C.btnPrimary : "transparent", color: statusFilter === s ? C.accent : C.textSecondary }}>
                {s}
              </button>
            ))}
          </div>
          <span style={{ marginLeft: "auto", fontSize: "12px", color: C.textSecondary }}>{filtered.length} ticket{filtered.length !== 1 ? "s" : ""}</span>
        </div>
      </Card>

      {/* Table */}
      <Card style={{ overflow: "hidden", padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <TH>Ticket ID</TH>
                <TH>Subject</TH>
                <TH>Priority</TH>
                <TH>Status</TH>
                <TH>Created</TH>
                <TH>Messages</TH>
                <TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                  <ConfirmationNumberOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />No tickets found
                </td></tr>
              ) : filtered.map((t, idx) => (
                <tr key={t.id} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}>
                  <TD><code style={{ background: "#F0F4F8", padding: "2px 7px", borderRadius: "5px", fontSize: "12px" }}>{t.id}</code></TD>
                  <TD>
                    <button type="button" onClick={() => setDetail(t)}
                      style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: 0, fontWeight: 600, fontSize: "13px", color: C.accent, textDecoration: "underline" }}>
                      {t.subject}
                    </button>
                  </TD>
                  <TD><PriorityBadge priority={t.priority} /></TD>
                  <TD><StatusBadge status={t.status} /></TD>
                  <TD style={{ fontSize: "12px", color: C.textSecondary }}>{t.createdAt}</TD>
                  <TD><span style={{ fontWeight: 700 }}>{t.messages.length}</span></TD>
                  <TD>
                    <div style={{ display: "flex", gap: "4px" }}>
                      <Tooltip title="View & Reply" arrow><button type="button" onClick={() => setDetail(t)} style={iconBtn("#EAF2FB", C.accent)}><VisibilityOutlined style={{ width: "15px" }} /></button></Tooltip>
                    </div>
                  </TD>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Raise Ticket Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Raise Support Ticket</span>
          <button type="button" onClick={() => setFormOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        <DialogContent style={{ padding: "20px 24px" }}>
          <div style={{ marginBottom: "14px", padding: "12px 14px", borderRadius: "9px", background: "#EAF2FB", border: `1px solid rgba(26,95,168,0.2)` }}>
            <p style={{ margin: 0, fontSize: "12px", color: C.accent }}><strong>Note:</strong> This ticket will be sent directly to the Super Admin team for resolution.</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <Field label="Subject" id="tsubject" required value={form.subject} onChange={setField("subject")} />
            <Field label="Priority" id="tpriority" as="select" value={form.priority} onChange={setField("priority")} options={["Low", "Medium", "High", "Critical"]} />
            <Field label="Description" id="tdesc" required as="textarea" value={form.desc} onChange={setField("desc")} />
          </div>
        </DialogContent>
        <DialogActions style={{ padding: "12px 24px", borderTop: `1px solid ${C.border}`, gap: "8px" }}>
          <button type="button" onClick={() => setFormOpen(false)} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer", color: C.textSecondary }}>Cancel</button>
          <SecondaryBtn onClick={handleRaise}>Raise Ticket</SecondaryBtn>
        </DialogActions>
      </Dialog>

      {/* Detail / Reply Dialog */}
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
              {/* Ticket info */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "18px" }}>
                {[
                  [CalendarTodayOutlined, "Created",   detail.createdAt ],
                  [PersonOutlined,        "Raised By", "Admin User"      ],
                  [AssignmentOutlined,    "Status",    detail.status     ],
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

              {/* Description */}
              <div style={{ marginBottom: "18px", padding: "12px 16px", borderRadius: "9px", background: "#F0F4F8", border: `1px solid ${C.border}` }}>
                <p style={{ margin: "0 0 4px", fontSize: "11px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase" }}>Description</p>
                <p style={{ margin: 0, fontSize: "13.5px", color: C.textPrimary, lineHeight: 1.6 }}>{detail.desc}</p>
              </div>

              {/* Conversation */}
              <p style={{ margin: "0 0 10px", fontSize: "12px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Conversation ({detail.messages.length})
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "180px", overflowY: "auto", marginBottom: "12px", paddingRight: "4px" }}>
                {detail.messages.length === 0 ? (
                  <p style={{ fontSize: "13px", color: C.textSecondary, textAlign: "center", padding: "16px 0" }}>No messages yet. The Super Admin will respond shortly.</p>
                ) : detail.messages.map((m, i) => {
                  const isMe = m.from === "Admin";
                  return (
                    <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: isMe ? "flex-end" : "flex-start" }}>
                      <div style={{ maxWidth: "80%", padding: "9px 13px", borderRadius: isMe ? "12px 12px 4px 12px" : "12px 12px 12px 4px", background: isMe ? "#EAF2FB" : "#F0FFF4", border: `1px solid ${C.border}` }}>
                        <p style={{ margin: 0, fontSize: "12px", fontWeight: 700, color: isMe ? C.accent : C.success }}>{m.from}</p>
                        <p style={{ margin: "2px 0 0", fontSize: "13px", color: C.textPrimary }}>{m.text}</p>
                      </div>
                      <span style={{ fontSize: "10.5px", color: C.textSecondary, marginTop: "2px" }}>{m.time}</span>
                    </div>
                  );
                })}
              </div>

              {/* Reply box */}
              <div style={{ display: "flex", gap: "8px" }}>
                <input type="text" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Add message to Super Admin…" onKeyDown={(e) => e.key === "Enter" && handleSendReply()}
                  style={{ flex: 1, padding: "9px 13px", borderRadius: "9px", border: "1.5px solid rgba(216,230,244,0.9)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none" }}
                  onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
                  onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.9)"; e.target.style.background = "#F0F4F8"; }} />
                <button type="button" onClick={handleSendReply}
                  style={{ padding: "9px 16px", borderRadius: "9px", border: "none", background: C.btnPrimary, color: C.accent, fontWeight: 700, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}>
                  <SendOutlined style={{ width: "15px" }} /> Send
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
