import { useState, useMemo } from "react";
import {
  AddOutlined, SearchOutlined, EditOutlined, DeleteOutlined,
  VisibilityOutlined, CloseOutlined, CampaignOutlined,
  CheckCircleOutlined, TrendingUpOutlined, BusinessOutlined,
  CalendarTodayOutlined, GroupOutlined,
} from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert, Tooltip } from "@mui/material";

const C = {
  accent: "#1A5FA8", card: "#FFFFFF", textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec", btnSecondary: "#1A202C",
  danger: "#E53E3E", success: "#38A169",
};

const CATEGORIES = ["IT", "Core Engineering", "Finance", "Management", "Others"];
const ELIGIBILITIES = ["CGPA ≥ 6.0", "CGPA ≥ 7.0", "CGPA ≥ 8.0", "All Students"];
const CRT_YEARS = ["All", "CRT-26", "CRT-27", "CRT-28"];

let ANN_ID = 100;
const MOCK_ANNOUNCEMENTS = [
  { id: 1, title: "TCS Hiring Drive 2024", company: "Tata Consultancy Services", category: "IT", role: "Software Engineer", ctc: "₹3.36 LPA", eligibility: "CGPA ≥ 6.0", crtYear: "CRT-26", deadline: "2024-07-20", status: "Active",  applications: 84, desc: "TCS is hiring freshers for the 2024 batch. Apply now via the portal." },
  { id: 2, title: "Infosys Campus Recruitment", company: "Infosys",              category: "IT", role: "Systems Engineer",  ctc: "₹3.6 LPA",  eligibility: "CGPA ≥ 7.0", crtYear: "CRT-26", deadline: "2024-07-25", status: "Active",  applications: 61, desc: "Infosys Systems Engineer role for CS/IT/ECE students." },
  { id: 3, title: "L&T Core Engineering",       company: "Larsen & Toubro",       category: "Core Engineering", role: "Graduate Engineer", ctc: "₹4.2 LPA", eligibility: "CGPA ≥ 8.0", crtYear: "CRT-26", deadline: "2024-07-15", status: "Closed", applications: 30, desc: "L&T is seeking bright mechanical and civil engineers." },
  { id: 4, title: "HDFC Bank Management Trainee", company: "HDFC Bank",           category: "Finance", role: "Management Trainee", ctc: "₹5.0 LPA", eligibility: "CGPA ≥ 7.0", crtYear: "CRT-27", deadline: "2024-08-01", status: "Active", applications: 42, desc: "Banking and finance roles for high performing students." },
];
const EMPTY_FORM = { title: "", company: "", category: CATEGORIES[0], role: "", ctc: "", eligibility: ELIGIBILITIES[0], crtYear: CRT_YEARS[1], deadline: "", desc: "", status: "Active" };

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
function StatusChip({ status }) {
  const map = { Active: { bg: "#F0FFF4", color: C.success }, Closed: { bg: "#FFF5F5", color: C.danger }, Draft: { bg: "#F7FAFC", color: "#718096" } };
  const m = map[status] || map.Active;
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
        <textarea id={id} value={value} onChange={onChange} rows={3} style={{ ...style, resize: "vertical" }} {...handlers} />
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

export default function Announcements() {
  const [announcements, setAnnouncements] = useState(MOCK_ANNOUNCEMENTS);
  const [search, setSearch]               = useState("");
  const [catFilter, setCatFilter]         = useState("All");
  const [statusFilter, setStatusF]        = useState("All");
  const [crtFilter, setCrtFilter]         = useState("All");
  const [formOpen, setFormOpen]           = useState(false);
  const [viewOpen, setViewOpen]           = useState(false);
  const [deleteOpen, setDeleteOpen]       = useState(false);
  const [editMode, setEditMode]           = useState(false);
  const [selected, setSelected]           = useState(null);
  const [form, setForm]                   = useState(EMPTY_FORM);
  const [snack, setSnack]                 = useState({ open: false, msg: "", sev: "success" });

  const total   = announcements.length;
  const active  = announcements.filter(a => a.status === "Active").length;
  const closed  = announcements.filter(a => a.status === "Closed").length;
  const totalApps = announcements.reduce((s, a) => s + a.applications, 0);

  const filtered = useMemo(() => announcements.filter((a) => {
    const matchSearch = [a.title, a.company, a.role].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchCat    = catFilter === "All" || a.category === catFilter;
    const matchStatus = statusFilter === "All" || a.status === statusFilter;
    const matchCrt    = crtFilter === "All" || a.crtYear === crtFilter;
    return matchSearch && matchCat && matchStatus && matchCrt;
  }), [announcements, search, catFilter, statusFilter, crtFilter]);

  const notify     = (msg, sev = "success") => setSnack({ open: true, msg, sev });
  const setField   = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const openCreate = () => { setForm(EMPTY_FORM); setEditMode(false); setFormOpen(true); };
  const openEdit   = (a) => { setSelected(a); setForm({ ...a }); setEditMode(true); setFormOpen(true); };
  const openView   = (a) => { setSelected(a); setViewOpen(true); };
  const openDelete = (a) => { setSelected(a); setDeleteOpen(true); };

  const handleSave = () => {
    if (!form.title.trim() || !form.company.trim() || !form.role.trim()) { notify("Please fill required fields.", "error"); return; }
    if (editMode) {
      setAnnouncements((prev) => prev.map((a) => a.id === selected.id ? { ...a, ...form } : a));
      notify("Announcement updated.");
    } else {
      setAnnouncements((prev) => [{ ...form, id: ++ANN_ID, applications: 0 }, ...prev]);
      notify("Announcement posted.");
    }
    setFormOpen(false);
  };
  const handleDelete = () => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== selected.id));
    setDeleteOpen(false);
    notify("Announcement deleted.", "warning");
  };

  const catColors = { IT: "#1A5FA8", "Core Engineering": "#38A169", Finance: "#D69E2E", Management: "#9B59B6", Others: "#718096" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>Announcements</h1>
          <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Post and manage job announcements for placement drives</p>
        </div>
        <PrimaryBtn onClick={openCreate} icon={AddOutlined}>Create Announcement</PrimaryBtn>
      </div>

      {/* KPI */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Total Announcements", value: total,     icon: CampaignOutlined,    accent: "#1A5FA8", light: "#EAF2FB" },
          { label: "Active Drives",       value: active,    icon: CheckCircleOutlined, accent: "#38A169", light: "#F0FFF4" },
          { label: "Closed Drives",       value: closed,    icon: BusinessOutlined,    accent: "#718096", light: "#F7FAFC" },
          { label: "Total Applications",  value: totalApps, icon: GroupOutlined,       accent: "#D69E2E", light: "#FFFBEB" },
        ].map(({ label, value, icon: Icon, accent, light }) => (
          <Card key={label} style={{ padding: "16px 18px", cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                <p style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.5px" }}>{value}</p>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <TrendingUpOutlined style={{ width: "13px", height: "13px", color: "#38A169" }} />
                  <span style={{ fontSize: "11.5px", fontWeight: 600, color: "#38A169" }}>+10%</span>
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
            <input type="text" placeholder="Search title, company, role…" value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
              onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} />
          </div>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", cursor: "pointer" }}>
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={crtFilter} onChange={(e) => setCrtFilter(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", cursor: "pointer" }}>
            <option value="All">All Target CRT Years</option>
            {CRT_YEARS.map((y) => <option key={y}>{y === "All" ? "All CRT Years" : y}</option>)}
          </select>
          <div style={{ display: "flex", gap: "5px" }}>
            {["All", "Active", "Closed", "Draft"].map((s) => (
              <button key={s} type="button" onClick={() => setStatusF(s)}
                style={{ padding: "6px 12px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 600, background: statusFilter === s ? C.btnPrimary : "transparent", color: statusFilter === s ? C.accent : C.textSecondary }}>
                {s}
              </button>
            ))}
          </div>
          <span style={{ marginLeft: "auto", fontSize: "12px", color: C.textSecondary }}>{filtered.length} drives</span>
        </div>
      </Card>

      {/* Table */}
      <Card style={{ overflow: "hidden", padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <TH>Announcement</TH>
                <TH>Category</TH>
                <TH>Target CRT Year</TH>
                <TH>Role & CTC</TH>
                <TH>Eligibility</TH>
                <TH>Applications</TH>
                <TH>Deadline</TH>
                <TH>Status</TH>
                <TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                  <CampaignOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />No announcements found
                </td></tr>
              ) : filtered.map((a, idx) => (
                <tr key={a.id} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                      <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "#EAF2FB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <BusinessOutlined style={{ width: "15px", height: "15px", color: C.accent }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: "13px" }}>{a.title}</p>
                        <p style={{ margin: 0, fontSize: "11px", color: C.textSecondary }}>{a.company}</p>
                      </div>
                    </div>
                  </TD>
                  <TD>
                    <span style={{ padding: "3px 9px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 600, background: (catColors[a.category] || "#718096") + "20", color: catColors[a.category] || "#718096" }}>
                      {a.category}
                    </span>
                  </TD>
                  <TD><code style={{ background: "#EAF2FB", color: C.accent, padding: "2px 7px", borderRadius: "5px", fontSize: "12px", fontWeight: 600 }}>{a.crtYear}</code></TD>
                  <TD>
                    <p style={{ margin: 0, fontSize: "12.5px", fontWeight: 600 }}>{a.role}</p>
                    <p style={{ margin: 0, fontSize: "11px", color: C.success, fontWeight: 700 }}>{a.ctc}</p>
                  </TD>
                  <TD style={{ fontSize: "12px" }}>{a.eligibility}</TD>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <GroupOutlined style={{ width: "13px", height: "13px", color: C.textSecondary }} />
                      <span style={{ fontWeight: 700 }}>{a.applications}</span>
                    </div>
                  </TD>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <CalendarTodayOutlined style={{ width: "12px", height: "12px", color: C.textSecondary }} />
                      <span style={{ fontSize: "12px" }}>{a.deadline}</span>
                    </div>
                  </TD>
                  <TD><StatusChip status={a.status} /></TD>
                  <TD>
                    <div style={{ display: "flex", gap: "4px" }}>
                      <Tooltip title="View" arrow><button type="button" onClick={() => openView(a)} style={iconBtn("#EAF2FB", C.accent)}><VisibilityOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Edit" arrow><button type="button" onClick={() => openEdit(a)} style={iconBtn("#FFFBEB", "#D69E2E")}><EditOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Delete" arrow><button type="button" onClick={() => openDelete(a)} style={iconBtn("#FFF5F5", C.danger)}><DeleteOutlined style={{ width: "15px" }} /></button></Tooltip>
                    </div>
                  </TD>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>{editMode ? "Edit Announcement" : "Create Announcement"}</span>
          <button type="button" onClick={() => setFormOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        <DialogContent style={{ padding: "20px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div style={{ gridColumn: "1/-1" }}><Field label="Announcement Title" id="atitle" required value={form.title} onChange={setField("title")} /></div>
            <Field label="Company Name" id="acomp" required value={form.company} onChange={setField("company")} />
            <Field label="Job Role" id="arole" required value={form.role} onChange={setField("role")} />
            <Field label="Category" id="acat" as="select" value={form.category} onChange={setField("category")} options={CATEGORIES} />
            <Field label="Target CRT Year" id="acrtyear" as="select" value={form.crtYear} onChange={setField("crtYear")} options={CRT_YEARS.slice(1)} />
            <Field label="CTC Package" id="actc" value={form.ctc} onChange={setField("ctc")} />
            <Field label="Eligibility Criteria" id="aelig" as="select" value={form.eligibility} onChange={setField("eligibility")} options={ELIGIBILITIES} />
            <Field label="Application Deadline" id="adeadline" type="date" value={form.deadline} onChange={setField("deadline")} />
            <Field label="Status" id="astatus" as="select" value={form.status} onChange={setField("status")} options={["Active", "Closed", "Draft"]} />
            <div style={{ gridColumn: "1/-1" }}><Field label="Job Description" id="adesc" as="textarea" value={form.desc} onChange={setField("desc")} /></div>
          </div>
        </DialogContent>
        <DialogActions style={{ padding: "12px 24px", borderTop: `1px solid ${C.border}`, gap: "8px" }}>
          <button type="button" onClick={() => setFormOpen(false)} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer", color: C.textSecondary }}>Cancel</button>
          <SecondaryBtn onClick={handleSave}>{editMode ? "Save Changes" : "Post Announcement"}</SecondaryBtn>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Announcement Details</span>
          <button type="button" onClick={() => setViewOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        {selected && (
          <DialogContent style={{ padding: "20px 24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {[["Title", selected.title], ["Company", selected.company], ["Role", selected.role], ["CTC", selected.ctc], ["Category", selected.category], ["Target CRT Year", selected.crtYear], ["Eligibility", selected.eligibility], ["Deadline", selected.deadline], ["Applications", selected.applications], ["Status", selected.status]].map(([k, v]) => (
                <div key={k}>
                  <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k}</p>
                  <p style={{ margin: "3px 0 0", fontSize: "13.5px", fontWeight: 600, color: C.textPrimary }}>{v || "—"}</p>
                </div>
              ))}
              <div style={{ gridColumn: "1/-1" }}>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>Description</p>
                <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textPrimary, lineHeight: 1.6 }}>{selected.desc || "—"}</p>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogContent style={{ padding: "24px", textAlign: "center" }}>
          <DeleteOutlined style={{ width: "40px", height: "40px", color: C.danger, marginBottom: "10px" }} />
          <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Delete Announcement</h3>
          <p style={{ margin: 0, fontSize: "13px", color: C.textSecondary }}>Are you sure you want to delete <strong>{selected?.title}</strong>?</p>
          <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginTop: "20px" }}>
            <button type="button" onClick={() => setDeleteOpen(false)} style={{ padding: "8px 18px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer" }}>Cancel</button>
            <SecondaryBtn onClick={handleDelete} danger>Delete</SecondaryBtn>
          </div>
        </DialogContent>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack((s) => ({ ...s, open: false }))} sx={{ borderRadius: "10px", fontSize: "13px" }}>{snack.msg}</Alert>
      </Snackbar>
    </div>
  );
}
