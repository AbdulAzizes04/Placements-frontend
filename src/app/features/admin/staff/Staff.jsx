import { useState, useMemo } from "react";
import {
  AddOutlined, SearchOutlined, EditOutlined, DeleteOutlined,
  VisibilityOutlined, CloseOutlined, PersonOutlined,
  CheckCircleOutlined, TrendingUpOutlined, TrendingDownOutlined,
} from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert, Tooltip } from "@mui/material";

const C = {
  accent: "#1A5FA8", card: "#FFFFFF", textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec", btnSecondary: "#1A202C",
  danger: "#E53E3E", success: "#38A169",
};

const DEPTS = ["CSE", "ECE", "MECH", "CIVIL", "IT"];
const DESIGNATIONS = ["Faculty", "HOD", "Lab Instructor", "Placement Coordinator", "Administrative Staff"];

let STAFF_ID = 200;
const MOCK_STAFF = [
  { id: 1, name: "Dr. Ramesh Kumar",  email: "ramesh@portal.com",  phone: "9876543210", dept: "CSE",   designation: "HOD",                   joinDate: "2019-06-01", status: "Active"   },
  { id: 2, name: "Dr. Priya Nair",    email: "priya@portal.com",   phone: "9876543211", dept: "ECE",   designation: "HOD",                   joinDate: "2018-06-01", status: "Active"   },
  { id: 3, name: "Mr. Anil Kumar",    email: "anil@portal.com",    phone: "9876543212", dept: "CSE",   designation: "Faculty",               joinDate: "2020-07-15", status: "Active"   },
  { id: 4, name: "Ms. Divya Menon",   email: "divya@portal.com",   phone: "9876543213", dept: "IT",    designation: "Placement Coordinator", joinDate: "2021-01-10", status: "Active"   },
  { id: 5, name: "Mr. Suresh Rao",    email: "suresh@portal.com",  phone: "9876543214", dept: "MECH",  designation: "Lab Instructor",        joinDate: "2017-09-01", status: "Inactive" },
  { id: 6, name: "Ms. Lakshmi Iyer",  email: "lakshmi@portal.com", phone: "9876543215", dept: "CIVIL", designation: "Faculty",               joinDate: "2022-06-01", status: "Active"   },
];
const EMPTY_FORM = { name: "", email: "", phone: "", dept: DEPTS[0], designation: DESIGNATIONS[0], joinDate: "", status: "Active" };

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
  const ok = status === "Active";
  return <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "3px 10px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 600, background: ok ? "#F0FFF4" : "#FFF5F5", color: ok ? C.success : C.danger }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: ok ? C.success : C.danger }} />{status}</span>;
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

export default function Staff() {
  const [staff, setStaff]           = useState(MOCK_STAFF);
  const [search, setSearch]         = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusF]  = useState("All");
  const [formOpen, setFormOpen]     = useState(false);
  const [viewOpen, setViewOpen]     = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editMode, setEditMode]     = useState(false);
  const [selected, setSelected]     = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [snack, setSnack]           = useState({ open: false, msg: "", sev: "success" });

  const totalStaff  = staff.length;
  const activeStaff = staff.filter(s => s.status === "Active").length;
  const deptCount   = [...new Set(staff.map(s => s.dept))].length;
  const coordinators = staff.filter(s => s.designation === "Placement Coordinator").length;

  const filtered = useMemo(() => staff.filter((s) => {
    const matchSearch = [s.name, s.email, s.designation].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchDept   = deptFilter === "All" || s.dept === deptFilter;
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    return matchSearch && matchDept && matchStatus;
  }), [staff, search, deptFilter, statusFilter]);

  const notify     = (msg, sev = "success") => setSnack({ open: true, msg, sev });
  const setField   = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const openCreate = () => { setForm(EMPTY_FORM); setEditMode(false); setFormOpen(true); };
  const openEdit   = (s) => { setSelected(s); setForm({ ...s }); setEditMode(true); setFormOpen(true); };
  const openView   = (s) => { setSelected(s); setViewOpen(true); };
  const openDelete = (s) => { setSelected(s); setDeleteOpen(true); };

  const handleSave = () => {
    if (!form.name.trim() || !form.email.trim()) { notify("Please fill required fields.", "error"); return; }
    if (editMode) {
      setStaff((prev) => prev.map((s) => s.id === selected.id ? { ...s, ...form } : s));
      notify("Staff updated.");
    } else {
      setStaff((prev) => [{ ...form, id: ++STAFF_ID }, ...prev]);
      notify("Staff added.");
    }
    setFormOpen(false);
  };
  const handleDelete = () => {
    setStaff((prev) => prev.filter((s) => s.id !== selected.id));
    setDeleteOpen(false);
    notify("Staff removed.", "warning");
  };

  const avatarColors = ["#1A5FA8", "#38A169", "#D69E2E", "#E53E3E", "#9B59B6", "#2980B9"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>Staff</h1>
          <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Manage faculty and staff members</p>
        </div>
        <PrimaryBtn onClick={openCreate} icon={AddOutlined}>Add Staff</PrimaryBtn>
      </div>

      {/* KPI */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Total Staff",           value: totalStaff,   icon: PersonOutlined,      accent: "#1A5FA8", light: "#EAF2FB", growth: "+3%",  up: true },
          { label: "Active Staff",          value: activeStaff,  icon: CheckCircleOutlined, accent: "#38A169", light: "#F0FFF4", growth: "+2%",  up: true },
          { label: "Departments Covered",   value: deptCount,    icon: PersonOutlined,      accent: "#D69E2E", light: "#FFFBEB", growth: "0%",   up: true },
          { label: "Placement Coordinators",value: coordinators, icon: PersonOutlined,      accent: "#E53E3E", light: "#FFF5F5", growth: "+1%",  up: true },
        ].map(({ label, value, icon: Icon, accent, light, growth, up }) => (
          <Card key={label} style={{ padding: "16px 18px", cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                <p style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.5px" }}>{value}</p>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  {up ? <TrendingUpOutlined style={{ width: "13px", height: "13px", color: "#38A169" }} /> : <TrendingDownOutlined style={{ width: "13px", height: "13px", color: "#E53E3E" }} />}
                  <span style={{ fontSize: "11.5px", fontWeight: 600, color: up ? "#38A169" : "#E53E3E" }}>{growth}</span>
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
            <input type="text" placeholder="Search by name, email, designation…" value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
              onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", cursor: "pointer" }}>
            <option value="All">All Departments</option>
            {DEPTS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <div style={{ display: "flex", gap: "5px" }}>
            {["All", "Active", "Inactive"].map((s) => (
              <button key={s} type="button" onClick={() => setStatusF(s)}
                style={{ padding: "6px 14px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 600, background: statusFilter === s ? C.btnPrimary : "transparent", color: statusFilter === s ? C.accent : C.textSecondary }}>
                {s}
              </button>
            ))}
          </div>
          <span style={{ marginLeft: "auto", fontSize: "12px", color: C.textSecondary }}>{filtered.length} staff</span>
        </div>
      </Card>

      {/* Table */}
      <Card style={{ overflow: "hidden", padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <TH>Name</TH>
                <TH>Department</TH>
                <TH>Designation</TH>
                <TH>Email</TH>
                <TH>Phone</TH>
                <TH>Join Date</TH>
                <TH>Status</TH>
                <TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                  <PersonOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />No staff found
                </td></tr>
              ) : filtered.map((s, idx) => (
                <tr key={s.id} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                      <div style={{ width: "30px", height: "30px", borderRadius: "50%", background: avatarColors[idx % avatarColors.length], display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <span style={{ color: "#fff", fontSize: "11px", fontWeight: 700 }}>{s.name.split(" ").map(w => w[0]).join("").slice(0, 2)}</span>
                      </div>
                      <span style={{ fontWeight: 600, fontSize: "13px" }}>{s.name}</span>
                    </div>
                  </TD>
                  <TD><code style={{ background: "#F0F4F8", padding: "2px 7px", borderRadius: "5px", fontSize: "12px" }}>{s.dept}</code></TD>
                  <TD style={{ fontSize: "12.5px" }}>{s.designation}</TD>
                  <TD style={{ fontSize: "12px", color: C.textSecondary }}>{s.email}</TD>
                  <TD style={{ fontSize: "12px" }}>{s.phone}</TD>
                  <TD style={{ fontSize: "12px", color: C.textSecondary }}>{s.joinDate || "—"}</TD>
                  <TD><StatusChip status={s.status} /></TD>
                  <TD>
                    <div style={{ display: "flex", gap: "4px" }}>
                      <Tooltip title="View" arrow><button type="button" onClick={() => openView(s)} style={iconBtn("#EAF2FB", C.accent)}><VisibilityOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Edit" arrow><button type="button" onClick={() => openEdit(s)} style={iconBtn("#FFFBEB", "#D69E2E")}><EditOutlined style={{ width: "15px" }} /></button></Tooltip>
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
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>{editMode ? "Edit Staff" : "Add Staff"}</span>
          <button type="button" onClick={() => setFormOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        <DialogContent style={{ padding: "20px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div style={{ gridColumn: "1/-1" }}><Field label="Full Name" id="sname" required value={form.name} onChange={setField("name")} /></div>
            <Field label="Email" id="semail" required type="email" value={form.email} onChange={setField("email")} />
            <Field label="Phone" id="sphone" value={form.phone} onChange={setField("phone")} />
            <Field label="Department" id="sdept" as="select" value={form.dept} onChange={setField("dept")} options={DEPTS} />
            <Field label="Designation" id="sdesig" as="select" value={form.designation} onChange={setField("designation")} options={DESIGNATIONS} />
            <Field label="Join Date" id="sjoin" type="date" value={form.joinDate} onChange={setField("joinDate")} />
            <Field label="Status" id="sstatus" as="select" value={form.status} onChange={setField("status")} options={["Active", "Inactive"]} />
          </div>
        </DialogContent>
        <DialogActions style={{ padding: "12px 24px", borderTop: `1px solid ${C.border}`, gap: "8px" }}>
          <button type="button" onClick={() => setFormOpen(false)} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer", color: C.textSecondary }}>Cancel</button>
          <SecondaryBtn onClick={handleSave}>{editMode ? "Save Changes" : "Add Staff"}</SecondaryBtn>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Staff Details</span>
          <button type="button" onClick={() => setViewOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        {selected && (
          <DialogContent style={{ padding: "20px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "18px", padding: "14px", borderRadius: "10px", background: "#F4F8FC" }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: C.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ color: "#fff", fontSize: "16px", fontWeight: 700 }}>{selected.name.split(" ").map(w => w[0]).join("").slice(0, 2)}</span>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: "15px", fontWeight: 800, color: C.textPrimary }}>{selected.name}</p>
                <p style={{ margin: 0, fontSize: "12px", color: C.textSecondary }}>{selected.designation} — {selected.dept}</p>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {[["Email", selected.email], ["Phone", selected.phone], ["Department", selected.dept], ["Status", selected.status], ["Join Date", selected.joinDate || "—"]].map(([k, v]) => (
                <div key={k}>
                  <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k}</p>
                  <p style={{ margin: "3px 0 0", fontSize: "13.5px", fontWeight: 600, color: C.textPrimary }}>{v}</p>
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
          <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Remove Staff</h3>
          <p style={{ margin: 0, fontSize: "13px", color: C.textSecondary }}>Are you sure you want to remove <strong>{selected?.name}</strong>?</p>
          <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginTop: "20px" }}>
            <button type="button" onClick={() => setDeleteOpen(false)} style={{ padding: "8px 18px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer" }}>Cancel</button>
            <SecondaryBtn onClick={handleDelete} danger>Remove</SecondaryBtn>
          </div>
        </DialogContent>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack((s) => ({ ...s, open: false }))} sx={{ borderRadius: "10px", fontSize: "13px" }}>{snack.msg}</Alert>
      </Snackbar>
    </div>
  );
}
