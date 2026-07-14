import { useState, useMemo } from "react";
import {
  AddOutlined, SearchOutlined, EditOutlined, DeleteOutlined,
  VisibilityOutlined, CloseOutlined, LayersOutlined,
  GroupOutlined, CheckCircleOutlined, TrendingUpOutlined,
} from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert, Tooltip } from "@mui/material";

const C = {
  accent: "#1A5FA8", card: "#FFFFFF", textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec", btnSecondary: "#1A202C",
  danger: "#E53E3E", success: "#38A169",
};

const DEPTS = ["CSE", "ECE", "MECH", "CIVIL", "IT"];
const CRITERIA_OPTS = ["CGPA ≥ 6.0", "CGPA ≥ 7.0", "CGPA ≥ 8.0", "Marks ≥ 60%", "Marks ≥ 70%", "Marks ≥ 75%", "All Students"];
const CRT_YEARS = ["CRT-26", "CRT-27", "CRT-28"];

let BATCH_ID = 100;
const MOCK_BATCHES = [
  { id: 1, name: "Batch A – CSE Elite",    dept: "CSE",  criteria: "CGPA ≥ 8.0",   crtYear: "CRT-26", students: 42, status: "Active",   createdAt: "2024-06-01", desc: "Top performers for premium company placements" },
  { id: 2, name: "Batch B – ECE Core",     dept: "ECE",  criteria: "CGPA ≥ 7.0",   crtYear: "CRT-26", students: 35, status: "Active",   createdAt: "2024-06-05", desc: "Core ECE students for electronics companies" },
  { id: 3, name: "Batch C – General Pool", dept: "CSE",  criteria: "Marks ≥ 60%",  crtYear: "CRT-26", students: 80, status: "Active",   createdAt: "2024-06-10", desc: "General pool for mass recruiters" },
  { id: 4, name: "Batch D – IT Premium",   dept: "IT",   criteria: "CGPA ≥ 8.0",   crtYear: "CRT-27", students: 28, status: "Inactive", createdAt: "2024-05-20", desc: "Premium IT students for product companies" },
  { id: 5, name: "Batch E – MECH Pool",    dept: "MECH", criteria: "Marks ≥ 70%",  crtYear: "CRT-27", students: 50, status: "Active",   createdAt: "2024-06-15", desc: "Mechanical engineering placement pool" },
];
const EMPTY_FORM = { name: "", dept: DEPTS[0], criteria: CRITERIA_OPTS[0], crtYear: CRT_YEARS[0], desc: "", status: "Active" };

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
function CriteriaChip({ criteria }) {
  return <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 600, background: "#EAF2FB", color: C.accent }}>{criteria}</span>;
}
function Field({ label, id, required, value, onChange, as, options }) {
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
        <textarea id={id} value={value} onChange={onChange} rows={2} style={{ ...style, resize: "vertical" }} {...handlers} />
      ) : (
        <input id={id} type="text" required={required} value={value} onChange={onChange} placeholder={label} style={style} {...handlers} />
      )}
    </div>
  );
}
function iconBtn(bg, color) {
  return { width: "28px", height: "28px", borderRadius: "7px", border: "none", background: bg, color, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" };
}
const TH = ({ children }) => <th style={{ padding: "10px 14px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", background: "#F4F8FC", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{children}</th>;
const TD = ({ children, style }) => <td style={{ padding: "11px 14px", fontSize: "13px", color: C.textPrimary, borderBottom: `1px solid ${C.border}`, verticalAlign: "middle", ...style }}>{children}</td>;

export default function Batches() {
  const [batches, setBatches]       = useState(MOCK_BATCHES);
  const [search, setSearch]         = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusF]  = useState("All");
  const [crtFilter, setCrtFilter]   = useState("All");
  const [formOpen, setFormOpen]     = useState(false);
  const [viewOpen, setViewOpen]     = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editMode, setEditMode]     = useState(false);
  const [selected, setSelected]     = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [snack, setSnack]           = useState({ open: false, msg: "", sev: "success" });

  const totalBatches    = batches.length;
  const activeBatches   = batches.filter(b => b.status === "Active").length;
  const totalStudents   = batches.reduce((s, b) => s + b.students, 0);
  const avgBatchSize    = totalBatches > 0 ? Math.round(totalStudents / totalBatches) : 0;

  const filtered = useMemo(() => batches.filter((b) => {
    const matchSearch = [b.name, b.dept, b.criteria].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchDept   = deptFilter === "All" || b.dept === deptFilter;
    const matchStatus = statusFilter === "All" || b.status === statusFilter;
    const matchCrt    = crtFilter === "All" || b.crtYear === crtFilter;
    return matchSearch && matchDept && matchStatus && matchCrt;
  }), [batches, search, deptFilter, statusFilter, crtFilter]);

  const notify     = (msg, sev = "success") => setSnack({ open: true, msg, sev });
  const setField   = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const openCreate = () => { setForm(EMPTY_FORM); setEditMode(false); setFormOpen(true); };
  const openEdit   = (b) => { setSelected(b); setForm({ ...b }); setEditMode(true); setFormOpen(true); };
  const openView   = (b) => { setSelected(b); setViewOpen(true); };
  const openDelete = (b) => { setSelected(b); setDeleteOpen(true); };

  const handleSave = () => {
    if (!form.name.trim()) { notify("Please fill required fields.", "error"); return; }
    if (editMode) {
      setBatches((prev) => prev.map((b) => b.id === selected.id ? { ...b, ...form } : b));
      notify("Batch updated.");
    } else {
      setBatches((prev) => [{ ...form, id: ++BATCH_ID, students: 0, createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
      notify("Batch created.");
    }
    setFormOpen(false);
  };
  const handleDelete = () => {
    setBatches((prev) => prev.filter((b) => b.id !== selected.id));
    setDeleteOpen(false);
    notify("Batch deleted.", "warning");
  };

  const batchColors = ["#1A5FA8", "#38A169", "#D69E2E", "#9B59B6", "#E53E3E"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>Batches</h1>
          <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Create and manage student batches based on criteria like CGPA, marks, and department</p>
        </div>
        <PrimaryBtn onClick={openCreate} icon={AddOutlined}>Create Batch</PrimaryBtn>
      </div>

      {/* KPI */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Total Batches",    value: totalBatches,  icon: LayersOutlined,      accent: "#1A5FA8", light: "#EAF2FB", growth: "+2%", up: true },
          { label: "Active Batches",   value: activeBatches, icon: CheckCircleOutlined, accent: "#38A169", light: "#F0FFF4", growth: "+1%", up: true },
          { label: "Total Students",   value: totalStudents, icon: GroupOutlined,        accent: "#D69E2E", light: "#FFFBEB", growth: "+8%", up: true },
          { label: "Avg Batch Size",   value: avgBatchSize,  icon: TrendingUpOutlined,  accent: "#9B59B6", light: "#F3E8FF", growth: "+5%", up: true },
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
            <input type="text" placeholder="Search batch name, dept, criteria…" value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
              onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", cursor: "pointer" }}>
            <option value="All">All Departments</option>
            {DEPTS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select value={crtFilter} onChange={(e) => setCrtFilter(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", cursor: "pointer" }}>
            <option value="All">All CRT Years</option>
            {CRT_YEARS.map((y) => <option key={y}>{y}</option>)}
          </select>
          <div style={{ display: "flex", gap: "5px" }}>
            {["All", "Active", "Inactive"].map((s) => (
              <button key={s} type="button" onClick={() => setStatusF(s)}
                style={{ padding: "6px 14px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 600, background: statusFilter === s ? C.btnPrimary : "transparent", color: statusFilter === s ? C.accent : C.textSecondary }}>
                {s}
              </button>
            ))}
          </div>
          <span style={{ marginLeft: "auto", fontSize: "12px", color: C.textSecondary }}>{filtered.length} batch{filtered.length !== 1 ? "es" : ""}</span>
        </div>
      </Card>

      {/* Table */}
      <Card style={{ overflow: "hidden", padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <TH>Batch Name</TH>
                <TH>Department</TH>
                <TH>CRT Year</TH>
                <TH>Criteria</TH>
                <TH>Students</TH>
                <TH>Status</TH>
                <TH>Created</TH>
                <TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                  <LayersOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />No batches found
                </td></tr>
              ) : filtered.map((b, idx) => (
                <tr key={b.id} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                      <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: batchColors[idx % batchColors.length] + "20", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <LayersOutlined style={{ width: "15px", height: "15px", color: batchColors[idx % batchColors.length] }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: "13px" }}>{b.name}</p>
                        <p style={{ margin: 0, fontSize: "11px", color: C.textSecondary }}>{b.desc}</p>
                      </div>
                    </div>
                  </TD>
                  <TD><code style={{ background: "#F0F4F8", padding: "2px 7px", borderRadius: "5px", fontSize: "12px" }}>{b.dept}</code></TD>
                  <TD><code style={{ background: "#EAF2FB", color: C.accent, padding: "2px 7px", borderRadius: "5px", fontSize: "12px", fontWeight: 600 }}>{b.crtYear}</code></TD>
                  <TD><CriteriaChip criteria={b.criteria} /></TD>
                  <TD><span style={{ fontWeight: 700 }}>{b.students}</span> <span style={{ fontSize: "11px", color: C.textSecondary }}>students</span></TD>
                  <TD><StatusChip status={b.status} /></TD>
                  <TD style={{ fontSize: "12px", color: C.textSecondary }}>{b.createdAt}</TD>
                  <TD>
                    <div style={{ display: "flex", gap: "4px" }}>
                      <Tooltip title="View" arrow><button type="button" onClick={() => openView(b)} style={iconBtn("#EAF2FB", C.accent)}><VisibilityOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Edit" arrow><button type="button" onClick={() => openEdit(b)} style={iconBtn("#FFFBEB", "#D69E2E")}><EditOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Delete" arrow><button type="button" onClick={() => openDelete(b)} style={iconBtn("#FFF5F5", C.danger)}><DeleteOutlined style={{ width: "15px" }} /></button></Tooltip>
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
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>{editMode ? "Edit Batch" : "Create Batch"}</span>
          <button type="button" onClick={() => setFormOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        <DialogContent style={{ padding: "20px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div style={{ gridColumn: "1/-1" }}><Field label="Batch Name" id="bname" required value={form.name} onChange={setField("name")} /></div>
            <Field label="Department" id="bdept" as="select" value={form.dept} onChange={setField("dept")} options={DEPTS} />
            <Field label="CRT Year" id="bcrtyear" as="select" value={form.crtYear} onChange={setField("crtYear")} options={CRT_YEARS} />
            <Field label="Eligibility Criteria" id="bcrit" as="select" value={form.criteria} onChange={setField("criteria")} options={CRITERIA_OPTS} />
            <Field label="Status" id="bstatus" as="select" value={form.status} onChange={setField("status")} options={["Active", "Inactive"]} />
            <div style={{ gridColumn: "1/-1" }}><Field label="Description" id="bdesc" as="textarea" value={form.desc} onChange={setField("desc")} /></div>
          </div>
          <div style={{ marginTop: "14px", padding: "12px 14px", borderRadius: "9px", background: "#EAF2FB", border: `1px solid rgba(26,95,168,0.2)` }}>
            <p style={{ margin: 0, fontSize: "12px", color: C.accent }}><strong>Note:</strong> Students will be auto-assigned to this batch based on the selected eligibility criteria.</p>
          </div>
        </DialogContent>
        <DialogActions style={{ padding: "12px 24px", borderTop: `1px solid ${C.border}`, gap: "8px" }}>
          <button type="button" onClick={() => setFormOpen(false)} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer", color: C.textSecondary }}>Cancel</button>
          <SecondaryBtn onClick={handleSave}>{editMode ? "Save Changes" : "Create Batch"}</SecondaryBtn>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Batch Details</span>
          <button type="button" onClick={() => setViewOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        {selected && (
          <DialogContent style={{ padding: "20px 24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {[["Batch Name", selected.name], ["Department", selected.dept], ["CRT Year", selected.crtYear], ["Criteria", selected.criteria], ["Students", selected.students], ["Status", selected.status], ["Created", selected.createdAt]].map(([k, v]) => (
                <div key={k}>
                  <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k}</p>
                  <p style={{ margin: "3px 0 0", fontSize: "13.5px", fontWeight: 600, color: C.textPrimary }}>{v}</p>
                </div>
              ))}
              <div style={{ gridColumn: "1/-1" }}>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>Description</p>
                <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textPrimary }}>{selected.desc || "—"}</p>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogContent style={{ padding: "24px", textAlign: "center" }}>
          <DeleteOutlined style={{ width: "40px", height: "40px", color: C.danger, marginBottom: "10px" }} />
          <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Delete Batch</h3>
          <p style={{ margin: 0, fontSize: "13px", color: C.textSecondary }}>Are you sure you want to delete <strong>{selected?.name}</strong>?</p>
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
