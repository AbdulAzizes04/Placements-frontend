import { useState, useMemo } from "react";
import {
  AddOutlined, SearchOutlined, EditOutlined, DeleteOutlined,
  VisibilityOutlined, CloseOutlined, CalendarMonthOutlined,
  CheckCircleOutlined, SchoolOutlined, Groups3Outlined
} from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert, Tooltip } from "@mui/material";

const C = {
  accent: "#1A5FA8", bg: "#F6F6F5", card: "#FFFFFF",
  textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec",
  btnSecondary: "#1A202C", danger: "#E53E3E", success: "#38A169",
};

let CRT_ID = 100;
const MOCK_CRTYEARS = [
  { id: 1, name: "CRT-26", batchRange: "2022 - 2026", status: "Active", studentCount: 180, createdAt: "2022-06-15" },
  { id: 2, name: "CRT-27", batchRange: "2023 - 2027", status: "Active", studentCount: 160, createdAt: "2023-06-15" },
  { id: 3, name: "CRT-28", batchRange: "2024 - 2028", status: "Inactive", studentCount: 150, createdAt: "2024-06-15" },
];

const EMPTY_FORM = { name: "", batchRange: "", status: "Active" };

function Card({ children, style = {} }) {
  return <div style={{ background: C.card, borderRadius: "12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(26,95,168,0.06)", ...style }}>{children}</div>;
}
function PrimaryBtn({ onClick, children, icon: Icon }) {
  return (
    <button type="button" onClick={onClick} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "9px 18px", borderRadius: "9px", border: "none", background: C.btnPrimary, color: C.accent, fontWeight: 700, fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap", transition: "background 0.14s" }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "#adc9e7"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = C.btnPrimary; }}>
      {Icon && <Icon style={{ width: "16px", height: "16px" }} />}
      {children}
    </button>
  );
}
function SecondaryBtn({ onClick, children, danger }) {
  return (
    <button type="button" onClick={onClick} style={{ padding: "7px 16px", borderRadius: "8px", border: "none", background: danger ? C.danger : C.btnSecondary, color: "#fff", fontWeight: 600, fontSize: "13px", cursor: "pointer", transition: "opacity 0.14s" }}
      onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.85"; }}
      onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}>
      {children}
    </button>
  );
}
function StatusChip({ status }) {
  const ok = status === "Active";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "3px 10px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 600, background: ok ? "#F0FFF4" : "#FFF5F5", color: ok ? C.success : C.danger }}>
      <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: ok ? C.success : C.danger }} />{status}
    </span>
  );
}
function Field({ label, id, required, value, onChange, as, options, placeholder }) {
  const style = { width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.9)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box", transition: "border-color 0.15s" };
  const handlers = {
    onFocus: (e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; },
    onBlur:  (e) => { e.target.style.borderColor = "rgba(216,230,244,0.9)"; e.target.style.background = "#F0F4F8"; },
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
      <label htmlFor={id} style={{ fontSize: "12px", fontWeight: 600, color: C.textPrimary }}>
        {label}{required && <span style={{ color: C.danger }}> *</span>}
      </label>
      {as === "select" ? (
        <select id={id} value={value} onChange={onChange} style={style} {...handlers}>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input id={id} type="text" required={required} value={value} onChange={onChange} placeholder={placeholder || label} style={style} {...handlers} />
      )}
    </div>
  );
}
function iconBtnStyle(bg, color) {
  return { width: "28px", height: "28px", borderRadius: "7px", border: "none", background: bg, color, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "opacity 0.14s" };
}
const TH = ({ children, style }) => <th style={{ padding: "10px 14px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", background: "#F4F8FC", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap", ...style }}>{children}</th>;
const TD = ({ children, style }) => <td style={{ padding: "11px 14px", fontSize: "13px", color: C.textPrimary, borderBottom: `1px solid ${C.border}`, verticalAlign: "middle", ...style }}>{children}</td>;

export default function CrtYears() {
  const [crtYears, setCrtYears]     = useState(MOCK_CRTYEARS);
  const [search, setSearch]         = useState("");
  const [statusFilter, setStatusF]  = useState("All");
  const [formOpen, setFormOpen]     = useState(false);
  const [viewOpen, setViewOpen]     = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editMode, setEditMode]     = useState(false);
  const [selected, setSelected]     = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [snack, setSnack]           = useState({ open: false, msg: "", sev: "success" });

  const totalYears    = crtYears.length;
  const activeYears   = crtYears.filter(y => y.status === "Active").length;
  const totalStudents = crtYears.reduce((s, y) => s + Number(y.studentCount || 0), 0);

  const filtered = useMemo(() => crtYears.filter((y) => {
    const matchSearch = [y.name, y.batchRange].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || y.status === statusFilter;
    return matchSearch && matchStatus;
  }), [crtYears, search, statusFilter]);

  const notify    = (msg, sev = "success") => setSnack({ open: true, msg, sev });
  const setField  = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const openCreate = () => { setForm(EMPTY_FORM); setEditMode(false); setFormOpen(true); };
  const openEdit   = (y)  => { setSelected(y); setForm({ ...y }); setEditMode(true); setFormOpen(true); };
  const openView   = (y)  => { setSelected(y); setViewOpen(true); };
  const openDelete = (y)  => { setSelected(y); setDeleteOpen(true); };

  const handleSave = () => {
    if (!form.name.trim() || !form.batchRange.trim()) { notify("Please fill required fields.", "error"); return; }
    if (editMode) {
      setCrtYears((prev) => prev.map((y) => y.id === selected.id ? { ...y, ...form } : y));
      notify("CRT Year details updated.");
    } else {
      setCrtYears((prev) => [{ ...form, id: ++CRT_ID, studentCount: 0, createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
      notify("New CRT Year added successfully.");
    }
    setFormOpen(false);
  };

  const handleDelete = () => {
    setCrtYears((prev) => prev.filter((y) => y.id !== selected.id));
    setDeleteOpen(false);
    notify("CRT Year deleted.", "warning");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>CRT Years</h1>
          <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Configure academic cohorts (CRT Years) to differ and filter students (e.g. CRT-26 for 2022-2026 graduating batch)</p>
        </div>
        <PrimaryBtn onClick={openCreate} icon={AddOutlined}>Add CRT Year</PrimaryBtn>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px" }}>
        {[
          { label: "Total CRT Years",   value: totalYears,    icon: CalendarMonthOutlined, accent: "#1A5FA8", light: "#EAF2FB" },
          { label: "Active Cohorts",    value: activeYears,   icon: CheckCircleOutlined,   accent: "#38A169", light: "#F0FFF4" },
          { label: "Tracked Students",  value: totalStudents, icon: Groups3Outlined,        accent: "#D69E2E", light: "#FFFBEB" },
        ].map(({ label, value, icon: Icon, accent, light }) => (
          <Card key={label} style={{ padding: "16px 18px", cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                <p style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.5px" }}>{value}</p>
                <span style={{ fontSize: "11px", color: C.textSecondary }}>Institution graduation cohorts</span>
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
          {/* Search bar */}
          <div style={{ position: "relative", flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <SearchOutlined style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", width: "15px", color: C.textSecondary, pointerEvents: "none" }} />
            <input type="text" placeholder="Search CRT Years, batch ranges…" value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
              onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} />
          </div>

          {/* Status filters */}
          <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
            <span style={{ fontSize: "12px", color: C.textSecondary, marginRight: "4px" }}>Status:</span>
            {["All", "Active", "Inactive"].map((s) => (
              <button key={s} type="button" onClick={() => setStatusF(s)}
                style={{ padding: "6px 14px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 600, background: statusFilter === s ? C.btnPrimary : "transparent", color: statusFilter === s ? C.accent : C.textSecondary, transition: "background 0.14s" }}>
                {s}
              </button>
            ))}
          </div>

          <span style={{ marginLeft: "auto", fontSize: "12px", color: C.textSecondary }}>{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
        </div>
      </Card>

      {/* Table */}
      <Card style={{ overflow: "hidden", padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <TH>CRT Year Name</TH>
                <TH>Graduating Batch Range</TH>
                <TH>Enrolled Students</TH>
                <TH>Created Date</TH>
                <TH>Status</TH>
                <TH style={{ textAlign: "center" }}>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                    <CalendarMonthOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />
                    No CRT Years found matching filters.
                  </td>
                </tr>
              ) : filtered.map((y, idx) => (
                <tr key={y.id} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                      <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "#EAF2FB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <CalendarMonthOutlined style={{ width: "15px", height: "15px", color: C.accent }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: "13px" }}>{y.name}</p>
                      </div>
                    </div>
                  </TD>
                  <TD>
                    <code style={{ background: "#F0F4F8", padding: "2px 7px", borderRadius: "5px", fontSize: "12px" }}>
                      {y.batchRange}
                    </code>
                  </TD>
                  <TD><span style={{ fontWeight: 700 }}>{y.studentCount}</span> students</TD>
                  <TD style={{ fontSize: "12px", color: C.textSecondary }}>{y.createdAt}</TD>
                  <TD><StatusChip status={y.status} /></TD>
                  <TD style={{ textAlign: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}>
                      <Tooltip title="View Details" arrow><button type="button" onClick={() => openView(y)} style={iconBtnStyle("#EAF2FB", C.accent)}><VisibilityOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Edit" arrow><button type="button" onClick={() => openEdit(y)} style={iconBtnStyle("#FFFBEB", "#D69E2E")}><EditOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Delete" arrow><button type="button" onClick={() => openDelete(y)} style={iconBtnStyle("#FFF5F5", C.danger)}><DeleteOutlined style={{ width: "15px" }} /></button></Tooltip>
                    </div>
                  </TD>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>{editMode ? "Edit CRT Cohort" : "Add CRT Cohort"}</span>
          <button type="button" onClick={() => setFormOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        <DialogContent style={{ padding: "20px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <Field label="CRT Year Name" id="yname" required value={form.name} onChange={setField("name")} placeholder="e.g. CRT-26" />
            <Field label="Batch Range Years" id="ybatchRange" required value={form.batchRange} onChange={setField("batchRange")} placeholder="e.g. 2022 - 2026" />
            <div style={{ gridColumn: "1/-1" }}>
              <Field label="Status" id="ystatus" as="select" value={form.status} onChange={setField("status")} options={["Active", "Inactive"]} />
            </div>
          </div>
        </DialogContent>
        <DialogActions style={{ padding: "12px 24px", borderTop: `1px solid ${C.border}`, gap: "8px" }}>
          <button type="button" onClick={() => setFormOpen(false)} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer", color: C.textSecondary }}>Cancel</button>
          <SecondaryBtn onClick={handleSave}>{editMode ? "Save Changes" : "Add CRT Year"}</SecondaryBtn>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>CRT Cohort Specifications</span>
          <button type="button" onClick={() => setViewOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        {selected && (
          <DialogContent style={{ padding: "20px 24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {[
                ["CRT Year Cohort", selected.name],
                ["Academic Batch Range", selected.batchRange],
                ["Tracked Students Count", `${selected.studentCount} Students`],
                ["Configured Status", selected.status],
                ["Created Date", selected.createdAt],
              ].map(([k, v]) => (
                <div key={k}>
                  <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k}</p>
                  <p style={{ margin: "3px 0 0", fontSize: "13.5px", fontWeight: 600, color: C.textPrimary }}>{v || "—"}</p>
                </div>
              ))}
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogContent style={{ padding: "24px", textAlign: "center" }}>
          <DeleteOutlined style={{ width: "40px", height: "40px", color: C.danger, marginBottom: "10px" }} />
          <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Remove CRT Cohort</h3>
          <p style={{ margin: 0, fontSize: "13px", color: C.textSecondary }}>Are you sure you want to delete the graduating cohort record <strong>{selected?.name}</strong>?</p>
          <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginTop: "20px" }}>
            <button type="button" onClick={() => setDeleteOpen(false)} style={{ padding: "8px 18px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer" }}>Cancel</button>
            <SecondaryBtn onClick={handleDelete} danger>Delete</SecondaryBtn>
          </div>
        </DialogContent>
      </Dialog>

      {/* Toast Notification */}
      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack((s) => ({ ...s, open: false }))} sx={{ borderRadius: "10px", fontSize: "13px" }}>{snack.msg}</Alert>
      </Snackbar>
    </div>
  );
}
