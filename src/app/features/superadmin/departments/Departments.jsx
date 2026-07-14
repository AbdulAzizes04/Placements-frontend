import { useState, useMemo } from "react";
import {
  AddOutlined, SearchOutlined, EditOutlined, DeleteOutlined,
  VisibilityOutlined, CloseOutlined, AccountTreeOutlined, FilterListOutlined,
  GroupOutlined, CheckCircleOutlined, TrendingUpOutlined, TrendingDownOutlined,
} from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert, Tooltip } from "@mui/material";

/* ── Colors ──────────────────────────────────────────────────────────────── */
const C = {
  accent: "#1A5FA8", bg: "#F6F6F5", card: "#FFFFFF",
  textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec",
  btnSecondary: "#1A202C", danger: "#E53E3E", success: "#38A169",
};

/* ── Mock orgs (linked) ──────────────────────────────────────────────────── */
const ORGS = ["Alpha Corp", "Beta Ltd", "Gamma Inc", "Delta Group", "Epsilon Co"];

let DEPT_ID = 200;
const MOCK_DEPTS = [
  { id: 1, name: "Engineering",  org: "Alpha Corp",  head: "Raj Kumar",    employees: 48, code: "ENG01", desc: "Software & hardware engineering", status: "Active",   createdAt: "2024-01-20" },
  { id: 2, name: "Marketing",    org: "Alpha Corp",  head: "Priya Sharma", employees: 22, code: "MKT01", desc: "Brand & digital marketing",        status: "Active",   createdAt: "2024-02-10" },
  { id: 3, name: "HR & Admin",   org: "Beta Ltd",    head: "Anjali Singh", employees: 14, code: "HRA01", desc: "Human resources management",       status: "Active",   createdAt: "2024-02-25" },
  { id: 4, name: "Finance",      org: "Gamma Inc",   head: "Suresh Babu",  employees: 31, code: "FIN01", desc: "Accounts and financial reporting",  status: "Inactive", createdAt: "2024-03-15" },
  { id: 5, name: "Operations",   org: "Epsilon Co",  head: "Meena Nair",   employees: 55, code: "OPS01", desc: "Day-to-day operations",            status: "Active",   createdAt: "2024-05-01" },
  { id: 6, name: "Sales",        org: "Beta Ltd",    head: "Arjun Das",    employees: 40, code: "SAL01", desc: "Sales & business development",     status: "Active",   createdAt: "2024-03-30" },
];

const EMPTY_FORM = { name: "", org: ORGS[0], code: "", head: "", desc: "", status: "Active" };

/* ── Reusable UI ─────────────────────────────────────────────────────────── */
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
      <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: ok ? C.success : C.danger }} />
      {status}
    </span>
  );
}

function Field({ label, id, required, value, onChange, as, options }) {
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
      ) : as === "textarea" ? (
        <textarea id={id} value={value} onChange={onChange} rows={2} style={{ ...style, resize: "vertical" }} {...handlers} />
      ) : (
        <input id={id} type="text" required={required} value={value} onChange={onChange} placeholder={label} style={style} {...handlers} />
      )}
    </div>
  );
}

function iconBtnStyle(bg, color) {
  return { width: "28px", height: "28px", borderRadius: "7px", border: "none", background: bg, color, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "opacity 0.14s" };
}

const TH = ({ children, style }) => (
  <th style={{ padding: "10px 14px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", background: "#F4F8FC", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap", ...style }}>{children}</th>
);
const TD = ({ children, style }) => (
  <td style={{ padding: "11px 14px", fontSize: "13px", color: C.textPrimary, borderBottom: `1px solid ${C.border}`, verticalAlign: "middle", ...style }}>{children}</td>
);

/* ══════════════════════════════════════════════════════════════════════════ */
export default function Departments() {
  const [depts, setDepts]           = useState(MOCK_DEPTS);
  const [search, setSearch]         = useState("");
  const [orgFilter, setOrgFilter]   = useState("All");
  const [statusFilter, setStatusF]  = useState("All");
  const [formOpen, setFormOpen]     = useState(false);
  const [viewOpen, setViewOpen]     = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editMode, setEditMode]     = useState(false);
  const [selected, setSelected]     = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [snack, setSnack]           = useState({ open: false, msg: "", sev: "success" });

  const totalDepts = depts.length;
  const activeDepts = depts.filter(d => d.status === "Active").length;
  const totalEmployees = depts.reduce((sum, d) => sum + (d.employees || 0), 0);
  const avgEmployeesPerDept = totalDepts > 0 ? Math.round(totalEmployees / totalDepts) : 0;

  const filtered = useMemo(() => depts.filter((d) => {
    const matchSearch = [d.name, d.code, d.head].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchOrg    = orgFilter === "All" || d.org === orgFilter;
    const matchStatus = statusFilter === "All" || d.status === statusFilter;
    return matchSearch && matchOrg && matchStatus;
  }), [depts, search, orgFilter, statusFilter]);

  const notify = (msg, sev = "success") => setSnack({ open: true, msg, sev });
  const setField = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const openCreate = () => { setForm(EMPTY_FORM); setEditMode(false); setFormOpen(true); };
  const openEdit   = (d)  => { setSelected(d); setForm({ ...d }); setEditMode(true); setFormOpen(true); };
  const openView   = (d)  => { setSelected(d); setViewOpen(true); };
  const openDelete = (d)  => { setSelected(d); setDeleteOpen(true); };

  const handleSave = () => {
    if (!form.name.trim() || !form.code.trim() || !form.head.trim()) {
      notify("Please fill required fields.", "error"); return;
    }
    if (editMode) {
      setDepts((prev) => prev.map((d) => d.id === selected.id ? { ...d, ...form } : d));
      notify("Department updated.");
    } else {
      setDepts((prev) => [{ ...form, id: ++DEPT_ID, employees: 0, createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
      notify("Department created.");
    }
    setFormOpen(false);
  };

  const handleDelete = () => {
    setDepts((prev) => prev.filter((d) => d.id !== selected.id));
    setDeleteOpen(false);
    notify("Department deleted.", "warning");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>Departments</h1>
          <p  style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Manage departments across all organizations</p>
        </div>
        <PrimaryBtn onClick={openCreate} icon={AddOutlined}>Create Department</PrimaryBtn>
      </div>

      {/* ── KPI Cards ─────────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Total Departments", value: totalDepts, icon: AccountTreeOutlined, accent: "#1A5FA8", light: "#EAF2FB", growth: "+8%", up: true },
          { label: "Active Departments", value: activeDepts, icon: CheckCircleOutlined, accent: "#38A169", light: "#F0FFF4", growth: "+6%", up: true },
          { label: "Users Per Department (Avg)", value: avgEmployeesPerDept, icon: GroupOutlined, accent: "#D69E2E", light: "#FFFBEB", growth: "+12%", up: true },
          { label: "Total Department Members", value: totalEmployees.toLocaleString(), icon: GroupOutlined, accent: "#E53E3E", light: "#FFF5F5", growth: "+15%", up: true }
        ].map(({ label, value, icon: Icon, accent, light, growth, up }) => (
          <Card key={label} style={{ padding: "16px 18px", transition: "box-shadow 0.15s", cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                <p style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.5px" }}>{value}</p>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  {up
                    ? <TrendingUpOutlined style={{ width: "13px", height: "13px", color: "#38A169" }} />
                    : <TrendingDownOutlined style={{ width: "13px", height: "13px", color: "#E53E3E" }} />
                  }
                  <span style={{ fontSize: "11.5px", fontWeight: 600, color: up ? "#38A169" : "#E53E3E" }}>{growth}</span>
                  <span style={{ fontSize: "11px", color: C.textSecondary }}>vs last month</span>
                </div>
              </div>
              <div style={{
                width: "40px", height: "40px", borderRadius: "10px",
                background: light, display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Icon style={{ width: "20px", height: "20px", color: accent }} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          {/* Search */}
          <div style={{ position: "relative", flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <SearchOutlined style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", width: "15px", color: C.textSecondary, pointerEvents: "none" }} />
            <input type="text" placeholder="Search by name, code, head…" value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
              onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} />
          </div>

          {/* Org filter */}
          <select value={orgFilter} onChange={(e) => setOrgFilter(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", cursor: "pointer" }}>
            <option value="All">All Organizations</option>
            {ORGS.map((o) => <option key={o}>{o}</option>)}
          </select>

          {/* Status filter pills */}
          <div style={{ display: "flex", gap: "5px" }}>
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
                <TH>Department</TH>
                <TH>Organization</TH>
                <TH>Code</TH>
                <TH>Head</TH>
                <TH>Employees</TH>
                <TH>Status</TH>
                <TH>Created</TH>
                <TH style={{ textAlign: "center" }}>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                  <AccountTreeOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />
                  No departments found
                </td></tr>
              ) : filtered.map((d, idx) => (
                <tr key={d.id} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                      <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "#EAF2FB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <AccountTreeOutlined style={{ width: "15px", height: "15px", color: C.accent }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: "13px" }}>{d.name}</p>
                        <p style={{ margin: 0, fontSize: "11px", color: C.textSecondary }}>{d.desc}</p>
                      </div>
                    </div>
                  </TD>
                  <TD style={{ fontSize: "12.5px" }}>{d.org}</TD>
                  <TD><code style={{ background: "#F0F4F8", padding: "2px 7px", borderRadius: "5px", fontSize: "12px" }}>{d.code}</code></TD>
                  <TD style={{ fontSize: "12.5px" }}>{d.head}</TD>
                  <TD><span style={{ fontWeight: 700 }}>{d.employees}</span></TD>
                  <TD><StatusChip status={d.status} /></TD>
                  <TD style={{ fontSize: "12px", color: C.textSecondary }}>{d.createdAt}</TD>
                  <TD style={{ textAlign: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}>
                      <Tooltip title="View" arrow><button type="button" onClick={() => openView(d)} style={iconBtnStyle("#EAF2FB", C.accent)}><VisibilityOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Edit" arrow><button type="button" onClick={() => openEdit(d)} style={iconBtnStyle("#FFFBEB", "#D69E2E")}><EditOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Delete" arrow><button type="button" onClick={() => openDelete(d)} style={iconBtnStyle("#FFF5F5", C.danger)}><DeleteOutlined style={{ width: "15px" }} /></button></Tooltip>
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
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>{editMode ? "Edit Department" : "Create Department"}</span>
          <button type="button" onClick={() => setFormOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        <DialogContent style={{ padding: "20px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div style={{ gridColumn: "1/-1" }}>
              <Field label="Organization" id="org" required as="select" value={form.org} onChange={setField("org")} options={ORGS} />
            </div>
            <Field label="Department Name" id="dname" required value={form.name} onChange={setField("name")} />
            <Field label="Department Code" id="dcode" required value={form.code} onChange={setField("code")} />
            <Field label="Department Head" id="dhead" required value={form.head} onChange={setField("head")} />
            <Field label="Status" id="dstatus" as="select" value={form.status} onChange={setField("status")} options={["Active", "Inactive"]} />
            <div style={{ gridColumn: "1/-1" }}>
              <Field label="Description" id="ddesc" as="textarea" value={form.desc} onChange={setField("desc")} />
            </div>
          </div>
        </DialogContent>
        <DialogActions style={{ padding: "12px 24px", borderTop: `1px solid ${C.border}`, gap: "8px" }}>
          <button type="button" onClick={() => setFormOpen(false)} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer", color: C.textSecondary }}>Cancel</button>
          <SecondaryBtn onClick={handleSave}>{editMode ? "Save Changes" : "Create"}</SecondaryBtn>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Department Details</span>
          <button type="button" onClick={() => setViewOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        {selected && (
          <DialogContent style={{ padding: "20px 24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {[["Name", selected.name], ["Code", selected.code], ["Organization", selected.org], ["Head", selected.head], ["Employees", selected.employees], ["Status", selected.status], ["Created", selected.createdAt]].map(([k, v]) => (
                <div key={k}>
                  <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k}</p>
                  <p style={{ margin: "3px 0 0", fontSize: "13.5px", fontWeight: 600, color: C.textPrimary }}>{v || "—"}</p>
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
          <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Delete Department</h3>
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
