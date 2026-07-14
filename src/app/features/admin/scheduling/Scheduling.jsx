import { useState, useMemo } from "react";
import {
  AddOutlined, SearchOutlined, EditOutlined, DeleteOutlined,
  VisibilityOutlined, CloseOutlined, EventNoteOutlined,
  CheckCircleOutlined, TrendingUpOutlined, PersonOutlined,
  RoomOutlined, AccessTimeOutlined, GroupOutlined,
} from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert, Tooltip } from "@mui/material";

const C = {
  accent: "#1A5FA8", card: "#FFFFFF", textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec", btnSecondary: "#1A202C",
  danger: "#E53E3E", success: "#38A169",
};

const BATCHES = ["Batch A – CSE Elite", "Batch B – ECE Core", "Batch C – General Pool", "Batch D – IT Premium", "Batch E – MECH Pool"];
const FACULTY_LIST = ["Dr. Ramesh Kumar", "Dr. Priya Nair", "Mr. Anil Kumar", "Ms. Divya Menon", "Mr. Suresh Rao"];
const CLASS_TYPES = ["Aptitude Training", "Technical Skills", "Soft Skills", "Mock Interview", "Resume Writing", "Group Discussion"];
const ROOMS = ["Room 101", "Room 202", "Room 304", "Auditorium", "Online (Zoom)", "Lab 3"];
const CRT_YEARS = ["CRT-26", "CRT-27", "CRT-28"];

let SCH_ID = 100;
const MOCK_SCHEDULES = [
  { id: 1, title: "Aptitude Training", batch: "Batch A – CSE Elite", type: "Aptitude Training", faculty: "Dr. Ramesh Kumar", room: "Room 101", crtYear: "CRT-26", date: "2024-07-10", time: "09:00", duration: "2 hrs", status: "Scheduled", attendance: 0 },
  { id: 2, title: "Soft Skills Workshop", batch: "Batch C – General Pool", type: "Soft Skills", faculty: "Ms. Divya Menon", room: "Room 202", crtYear: "CRT-26", date: "2024-07-08", time: "14:00", duration: "3 hrs", status: "Completed", attendance: 78 },
  { id: 3, title: "Mock Interview Session", batch: "Batch B – ECE Core", type: "Mock Interview", faculty: "Mr. Anil Kumar", room: "Auditorium", crtYear: "CRT-26", date: "2024-07-12", time: "10:00", duration: "4 hrs", status: "Scheduled", attendance: 0 },
  { id: 4, title: "Resume Workshop", batch: "Batch D – IT Premium", type: "Resume Writing", faculty: "Dr. Priya Nair", room: "Online (Zoom)", crtYear: "CRT-27", date: "2024-07-05", time: "11:00", duration: "1.5 hrs", status: "Completed", attendance: 26 },
];
const EMPTY_FORM = { title: "", batch: BATCHES[0], type: CLASS_TYPES[0], faculty: FACULTY_LIST[0], room: ROOMS[0], crtYear: CRT_YEARS[0], date: "", time: "", duration: "", status: "Scheduled" };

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
  const map = { Scheduled: { bg: "#EAF2FB", color: C.accent }, Completed: { bg: "#F0FFF4", color: C.success }, Cancelled: { bg: "#FFF5F5", color: C.danger } };
  const m = map[status] || map.Scheduled;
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

export default function Scheduling() {
  const [schedules, setSchedules]   = useState(MOCK_SCHEDULES);
  const [search, setSearch]         = useState("");
  const [statusFilter, setStatusF]  = useState("All");
  const [crtFilter, setCrtFilter]   = useState("All");
  const [formOpen, setFormOpen]     = useState(false);
  const [viewOpen, setViewOpen]     = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editMode, setEditMode]     = useState(false);
  const [selected, setSelected]     = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [snack, setSnack]           = useState({ open: false, msg: "", sev: "success" });

  const total     = schedules.length;
  const upcoming  = schedules.filter(s => s.status === "Scheduled").length;
  const completed = schedules.filter(s => s.status === "Completed").length;

  const filtered = useMemo(() => schedules.filter((s) => {
    const matchSearch = [s.title, s.batch, s.faculty, s.room].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    const matchCrt    = crtFilter === "All" || s.crtYear === crtFilter;
    return matchSearch && matchStatus && matchCrt;
  }), [schedules, search, statusFilter, crtFilter]);

  const notify     = (msg, sev = "success") => setSnack({ open: true, msg, sev });
  const setField   = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const openCreate = () => { setForm(EMPTY_FORM); setEditMode(false); setFormOpen(true); };
  const openEdit   = (s) => { setSelected(s); setForm({ ...s }); setEditMode(true); setFormOpen(true); };
  const openView   = (s) => { setSelected(s); setViewOpen(true); };
  const openDelete = (s) => { setSelected(s); setDeleteOpen(true); };

  const handleSave = () => {
    if (!form.title.trim() || !form.date) { notify("Please fill required fields.", "error"); return; }
    if (editMode) {
      setSchedules((prev) => prev.map((s) => s.id === selected.id ? { ...s, ...form } : s));
      notify("Schedule updated.");
    } else {
      setSchedules((prev) => [{ ...form, id: ++SCH_ID, attendance: 0 }, ...prev]);
      notify("Class scheduled successfully.");
    }
    setFormOpen(false);
  };
  const handleDelete = () => {
    setSchedules((prev) => prev.filter((s) => s.id !== selected.id));
    setDeleteOpen(false);
    notify("Schedule deleted.", "warning");
  };
  const markAttendance = (s) => {
    const att = Math.floor(Math.random() * 30) + 20;
    setSchedules((prev) => prev.map((sc) => sc.id === s.id ? { ...sc, status: "Completed", attendance: att } : sc));
    notify(`Attendance marked — ${att} students present.`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>Scheduling</h1>
          <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Schedule training classes for batches and assign faculty to take attendance</p>
        </div>
        <PrimaryBtn onClick={openCreate} icon={AddOutlined}>Schedule Class</PrimaryBtn>
      </div>

      {/* KPI */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Total Sessions",   value: total,     icon: EventNoteOutlined,   accent: "#1A5FA8", light: "#EAF2FB", growth: "+3%", up: true },
          { label: "Upcoming",         value: upcoming,  icon: AccessTimeOutlined,  accent: "#D69E2E", light: "#FFFBEB", growth: "+1%", up: true },
          { label: "Completed",        value: completed, icon: CheckCircleOutlined, accent: "#38A169", light: "#F0FFF4", growth: "+8%", up: true },
          { label: "Batches Covered",  value: [...new Set(schedules.map(s => s.batch))].length, icon: GroupOutlined, accent: "#9B59B6", light: "#F3E8FF", growth: "+1%", up: true },
        ].map(({ label, value, icon: Icon, accent, light, growth, up }) => (
          <Card key={label} style={{ padding: "16px 18px", cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                <p style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.5px" }}>{value}</p>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <TrendingUpOutlined style={{ width: "13px", height: "13px", color: "#38A169" }} />
                  <span style={{ fontSize: "11.5px", fontWeight: 600, color: "#38A169" }}>{growth}</span>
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
            <input type="text" placeholder="Search class title, batch, faculty…" value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
              onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} />
          </div>
          <select value={crtFilter} onChange={(e) => setCrtFilter(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", cursor: "pointer" }}>
            <option value="All">All CRT Years</option>
            {CRT_YEARS.map((y) => <option key={y}>{y}</option>)}
          </select>
          <div style={{ display: "flex", gap: "5px" }}>
            {["All", "Scheduled", "Completed", "Cancelled"].map((s) => (
              <button key={s} type="button" onClick={() => setStatusF(s)}
                style={{ padding: "6px 12px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 600, background: statusFilter === s ? C.btnPrimary : "transparent", color: statusFilter === s ? C.accent : C.textSecondary }}>
                {s}
              </button>
            ))}
          </div>
          <span style={{ marginLeft: "auto", fontSize: "12px", color: C.textSecondary }}>{filtered.length} session{filtered.length !== 1 ? "s" : ""}</span>
        </div>
      </Card>

      {/* Table */}
      <Card style={{ overflow: "hidden", padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <TH>Session</TH>
                <TH>Batch</TH>
                <TH>CRT Year</TH>
                <TH>Faculty</TH>
                <TH>Room</TH>
                <TH>Date & Time</TH>
                <TH>Attendance</TH>
                <TH>Status</TH>
                <TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                  <EventNoteOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />No sessions found
                </td></tr>
              ) : filtered.map((s, idx) => (
                <tr key={s.id} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                      <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "#EAF2FB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <EventNoteOutlined style={{ width: "15px", height: "15px", color: C.accent }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: "13px" }}>{s.title}</p>
                        <p style={{ margin: 0, fontSize: "11px", color: C.textSecondary }}>{s.type} • {s.duration}</p>
                      </div>
                    </div>
                  </TD>
                  <TD style={{ fontSize: "12.5px" }}>{s.batch}</TD>
                  <TD><code style={{ background: "#EAF2FB", color: C.accent, padding: "2px 7px", borderRadius: "5px", fontSize: "12px", fontWeight: 600 }}>{s.crtYear}</code></TD>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <PersonOutlined style={{ width: "13px", height: "13px", color: C.textSecondary }} />
                      <span style={{ fontSize: "12.5px" }}>{s.faculty}</span>
                    </div>
                  </TD>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                      <RoomOutlined style={{ width: "13px", height: "13px", color: C.textSecondary }} />
                      <span style={{ fontSize: "12px" }}>{s.room}</span>
                    </div>
                  </TD>
                  <TD>
                    <p style={{ margin: 0, fontSize: "12.5px", fontWeight: 600 }}>{s.date}</p>
                    <p style={{ margin: 0, fontSize: "11px", color: C.textSecondary }}>{s.time}</p>
                  </TD>
                  <TD>
                    {s.status === "Completed"
                      ? <span style={{ fontWeight: 700, color: C.success }}>{s.attendance} present</span>
                      : <span style={{ fontSize: "12px", color: C.textSecondary }}>—</span>
                    }
                  </TD>
                  <TD><StatusChip status={s.status} /></TD>
                  <TD>
                    <div style={{ display: "flex", gap: "4px" }}>
                      <Tooltip title="View" arrow><button type="button" onClick={() => openView(s)} style={iconBtn("#EAF2FB", C.accent)}><VisibilityOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Edit" arrow><button type="button" onClick={() => openEdit(s)} style={iconBtn("#FFFBEB", "#D69E2E")}><EditOutlined style={{ width: "15px" }} /></button></Tooltip>
                      {s.status === "Scheduled" && (
                        <Tooltip title="Mark Attendance" arrow><button type="button" onClick={() => markAttendance(s)} style={iconBtn("#F0FFF4", C.success)}><CheckCircleOutlined style={{ width: "15px" }} /></button></Tooltip>
                      )}
                      <Tooltip title="Delete" arrow><button type="button" onClick={() => openDelete(s)} style={iconBtn("#FFF5F5", C.danger)}><DeleteOutlined style={{ width: "15px" }} /></button></Tooltip>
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
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>{editMode ? "Edit Schedule" : "Schedule Class"}</span>
          <button type="button" onClick={() => setFormOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        <DialogContent style={{ padding: "20px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div style={{ gridColumn: "1/-1" }}><Field label="Session Title" id="stitle" required value={form.title} onChange={setField("title")} /></div>
            <Field label="Batch" id="sbatch" as="select" value={form.batch} onChange={setField("batch")} options={BATCHES} />
            <Field label="CRT Year" id="scrtyear" as="select" value={form.crtYear} onChange={setField("crtYear")} options={CRT_YEARS} />
            <Field label="Class Type" id="stype" as="select" value={form.type} onChange={setField("type")} options={CLASS_TYPES} />
            <Field label="Assign Faculty" id="sfac" as="select" value={form.faculty} onChange={setField("faculty")} options={FACULTY_LIST} />
            <Field label="Room / Venue" id="sroom" as="select" value={form.room} onChange={setField("room")} options={ROOMS} />
            <Field label="Date" id="sdate" required type="date" value={form.date} onChange={setField("date")} />
            <Field label="Time" id="stime" type="time" value={form.time} onChange={setField("time")} />
            <Field label="Duration" id="sdur" value={form.duration} onChange={setField("duration")} />
            <div style={{ gridColumn: "1/-1" }}>
              <Field label="Status" id="sstatus" as="select" value={form.status} onChange={setField("status")} options={["Scheduled", "Completed", "Cancelled"]} />
            </div>
          </div>
        </DialogContent>
        <DialogActions style={{ padding: "12px 24px", borderTop: `1px solid ${C.border}`, gap: "8px" }}>
          <button type="button" onClick={() => setFormOpen(false)} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer", color: C.textSecondary }}>Cancel</button>
          <SecondaryBtn onClick={handleSave}>{editMode ? "Save Changes" : "Schedule"}</SecondaryBtn>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Session Details</span>
          <button type="button" onClick={() => setViewOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        {selected && (
          <DialogContent style={{ padding: "20px 24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {[["Title", selected.title], ["Batch", selected.batch], ["CRT Year", selected.crtYear], ["Type", selected.type], ["Faculty", selected.faculty], ["Room", selected.room], ["Date", selected.date], ["Time", selected.time], ["Duration", selected.duration], ["Status", selected.status], ["Attendance", selected.status === "Completed" ? `${selected.attendance} present` : "Not yet"]].map(([k, v]) => (
                <div key={k}>
                  <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k}</p>
                  <p style={{ margin: "3px 0 0", fontSize: "13.5px", fontWeight: 600, color: C.textPrimary }}>{v || "—"}</p>
                </div>
              ))}
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogContent style={{ padding: "24px", textAlign: "center" }}>
          <DeleteOutlined style={{ width: "40px", height: "40px", color: C.danger, marginBottom: "10px" }} />
          <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Delete Schedule</h3>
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
