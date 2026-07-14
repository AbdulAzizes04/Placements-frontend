import { useState, useMemo } from "react";
import {
  AddOutlined, SearchOutlined, EditOutlined, DeleteOutlined,
  VisibilityOutlined, CloseOutlined, BusinessOutlined,
  FilterListOutlined, UploadFileOutlined,
  GroupOutlined, AccountTreeOutlined, CheckCircleOutlined,
  TrendingUpOutlined, TrendingDownOutlined,
} from "@mui/icons-material";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Snackbar, Alert, Tooltip,
} from "@mui/material";

/* ── Color palette ───────────────────────────────────────────────────────── */
const C = {
  accent:       "#1A5FA8",
  bg:           "#F6F6F5",
  card:         "#FFFFFF",
  textPrimary:  "#1A202C",
  textSecondary:"#718096",
  border:       "rgba(216,230,244,0.6)",
  btnPrimary:   "#b8d7ec",
  btnSecondary: "#1A202C",
  danger:       "#E53E3E",
  success:      "#38A169",
};

/* ── Mock data ───────────────────────────────────────────────────────────── */
let ORG_ID = 100;
const MOCK_ORGS = [
  { id: 1,  name: "Alpha Corp",   code: "ALP001", email: "admin@alpha.com",   phone: "9876543210", address: "123 MG Road, Bengaluru", website: "alpha.com",  gst: "29ABCDE1234F1Z5", departments: 12, users: 240, status: "Active",   createdAt: "2024-01-15" },
  { id: 2,  name: "Beta Ltd",     code: "BET002", email: "info@betaltd.com",  phone: "8765432109", address: "456 Linking Rd, Mumbai",   website: "beta.com",   gst: "27FGHIJ5678K2Z6", departments: 8,  users: 185, status: "Active",   createdAt: "2024-02-20" },
  { id: 3,  name: "Gamma Inc",    code: "GAM003", email: "hello@gamma.com",   phone: "7654321098", address: "789 Anna Salai, Chennai",  website: "gamma.com",  gst: "33LMNOP9012L3Z7", departments: 15, users: 310, status: "Active",   createdAt: "2024-03-10" },
  { id: 4,  name: "Delta Group",  code: "DEL004", email: "contact@delta.com", phone: "6543210987", address: "321 Connaught Pl, Delhi",  website: "delta.com",  gst: "07QRSTU3456M4Z8", departments: 4,  users: 95,  status: "Inactive", createdAt: "2024-04-05" },
  { id: 5,  name: "Epsilon Co",   code: "EPS005", email: "support@eps.com",   phone: "5432109876", address: "654 Park St, Kolkata",     website: "epsilon.com",gst: "19VWXYZ7890N5Z9", departments: 6,  users: 170, status: "Active",   createdAt: "2024-05-22" },
];

const EMPTY_FORM = {
  name: "", code: "", email: "", phone: "", address: "",
  website: "", gst: "", status: "Active", logo: null,
};

/* ── Reusable UI helpers ─────────────────────────────────────────────────── */
function Card({ children, style = {} }) {
  return (
    <div style={{
      background: C.card, borderRadius: "12px",
      border: `1px solid ${C.border}`,
      boxShadow: "0 1px 4px rgba(26,95,168,0.06)", ...style,
    }}>
      {children}
    </div>
  );
}

function PrimaryBtn({ onClick, children, icon: Icon, small }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display:     "flex",
        alignItems:  "center",
        gap:         "6px",
        padding:     small ? "7px 14px" : "9px 18px",
        borderRadius:"9px",
        border:      "none",
        background:  C.btnPrimary,
        color:       C.accent,
        fontWeight:  700,
        fontSize:    "13px",
        cursor:      "pointer",
        transition:  "background 0.14s",
        whiteSpace:  "nowrap",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "#adc9e7"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = C.btnPrimary; }}
    >
      {Icon && <Icon style={{ width: "16px", height: "16px" }} />}
      {children}
    </button>
  );
}

function SecondaryBtn({ onClick, children, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding:     "7px 16px",
        borderRadius:"8px",
        border:      "none",
        background:  danger ? C.danger : C.btnSecondary,
        color:       "#FFFFFF",
        fontWeight:  600,
        fontSize:    "13px",
        cursor:      "pointer",
        transition:  "opacity 0.14s",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.85"; }}
      onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
    >
      {children}
    </button>
  );
}

function StatusChip({ status }) {
  const ok = status === "Active";
  return (
    <span style={{
      display:      "inline-flex", alignItems: "center", gap: "5px",
      padding:      "3px 10px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 600,
      background:   ok ? "#F0FFF4" : "#FFF5F5",
      color:        ok ? C.success  : C.danger,
    }}>
      <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: ok ? C.success : C.danger }} />
      {status}
    </span>
  );
}

function InputField({ label, id, required, value, onChange, type = "text", placeholder }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
      <label htmlFor={id} style={{ fontSize: "12px", fontWeight: 600, color: C.textPrimary }}>
        {label}{required && <span style={{ color: C.danger }}> *</span>}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder || label}
        style={{
          width: "100%", padding: "9px 12px", borderRadius: "8px",
          border: "1.5px solid rgba(216,230,244,0.9)", background: "#F0F4F8",
          fontSize: "13px", color: C.textPrimary, outline: "none",
          transition: "border-color 0.15s", boxSizing: "border-box",
        }}
        onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
        onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.9)"; e.target.style.background = "#F0F4F8"; }}
      />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════ */
export default function Organizations() {
  const [orgs, setOrgs]           = useState(MOCK_ORGS);
  const [search, setSearch]       = useState("");
  const [statusFilter, setFilter] = useState("All");
  const [formOpen, setFormOpen]   = useState(false);
  const [viewOpen, setViewOpen]   = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editMode, setEditMode]   = useState(false);
  const [selected, setSelected]   = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [formErr, setFormErr]     = useState({});
  const [snack, setSnack]         = useState({ open: false, msg: "", sev: "success" });

  const totalOrgs = orgs.length;
  const activeOrgs = orgs.filter(o => o.status === "Active").length;
  const totalDepts = orgs.reduce((sum, o) => sum + (o.departments || 0), 0);
  const totalUsers = orgs.reduce((sum, o) => sum + (o.users || 0), 0);

  /* ── Filtered list ─────────────────────────────────────────────────────── */
  const filtered = useMemo(() =>
    orgs.filter((o) => {
      const matchSearch = [o.name, o.code, o.email].join(" ").toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "All" || o.status === statusFilter;
      return matchSearch && matchStatus;
    }), [orgs, search, statusFilter]
  );

  /* ── Helpers ─────────────────────────────────────────────────────────────  */
  const notify = (msg, sev = "success") => setSnack({ open: true, msg, sev });
  const setField = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim())  errs.name  = "Required";
    if (!form.code.trim())  errs.code  = "Required";
    if (!form.email.trim()) errs.email = "Required";
    if (!form.phone.trim()) errs.phone = "Required";
    setFormErr(errs);
    return !Object.keys(errs).length;
  };

  const openCreate = () => { setForm(EMPTY_FORM); setFormErr({}); setEditMode(false); setFormOpen(true); };
  const openEdit   = (o)  => { setSelected(o); setForm({ ...o }); setFormErr({}); setEditMode(true); setFormOpen(true); };
  const openView   = (o)  => { setSelected(o); setViewOpen(true); };
  const openDelete = (o)  => { setSelected(o); setDeleteOpen(true); };

  const handleSave = () => {
    if (!validate()) return;
    if (editMode) {
      setOrgs((prev) => prev.map((o) => o.id === selected.id ? { ...o, ...form } : o));
      notify("Organization updated successfully.");
    } else {
      const newOrg = { ...form, id: ++ORG_ID, departments: 0, users: 0, createdAt: new Date().toISOString().slice(0, 10) };
      setOrgs((prev) => [newOrg, ...prev]);
      notify("Organization created successfully.");
    }
    setFormOpen(false);
  };

  const handleDelete = () => {
    setOrgs((prev) => prev.filter((o) => o.id !== selected.id));
    setDeleteOpen(false);
    notify("Organization deleted.", "warning");
  };

  /* ── Table columns ──────────────────────────────────────────────────────── */
  const TH = ({ children, style }) => (
    <th style={{
      padding: "10px 14px", textAlign: "left", fontSize: "11px", fontWeight: 700,
      color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em",
      background: "#F4F8FC", borderBottom: `1px solid ${C.border}`,
      whiteSpace: "nowrap", ...style,
    }}>{children}</th>
  );
  const TD = ({ children, style }) => (
    <td style={{
      padding: "11px 14px", fontSize: "13px", color: C.textPrimary,
      borderBottom: `1px solid ${C.border}`, verticalAlign: "middle", ...style,
    }}>{children}</td>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* ── Page header ────────────────────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>Organizations</h1>
          <p  style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Manage all registered organizations</p>
        </div>
        <PrimaryBtn onClick={openCreate} icon={AddOutlined}>Create Organization</PrimaryBtn>
      </div>

      {/* ── KPI Cards ─────────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Total Organizations", value: totalOrgs, icon: BusinessOutlined, accent: "#1A5FA8", light: "#EAF2FB", growth: "+12%", up: true },
          { label: "Active Organizations", value: activeOrgs, icon: CheckCircleOutlined, accent: "#38A169", light: "#F0FFF4", growth: "+8%", up: true },
          { label: "Total Users", value: totalUsers.toLocaleString(), icon: GroupOutlined, accent: "#D69E2E", light: "#FFFBEB", growth: "+21%", up: true },
          { label: "Total Departments", value: totalDepts, icon: AccountTreeOutlined, accent: "#E53E3E", light: "#FFF5F5", growth: "+5%", up: true }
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

      {/* ── Filters ────────────────────────────────────────────────────── */}
      <Card style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {/* Search */}
          <div style={{ position: "relative", flex: 1, maxWidth: "340px" }}>
            <SearchOutlined style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", width: "16px", color: C.textSecondary, pointerEvents: "none" }} />
            <input
              type="text"
              placeholder="Search by name, code or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%", padding: "8px 12px 8px 34px", borderRadius: "8px",
                border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8",
                fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box",
              }}
              onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }}
            />
          </div>

          {/* Status filter */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <FilterListOutlined style={{ width: "16px", color: C.textSecondary }} />
            {["All", "Active", "Inactive"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                style={{
                  padding: "6px 14px", borderRadius: "20px", border: "none", cursor: "pointer",
                  fontSize: "12px", fontWeight: 600, transition: "background 0.14s",
                  background: statusFilter === s ? C.btnPrimary : "transparent",
                  color:      statusFilter === s ? C.accent     : C.textSecondary,
                }}
              >
                {s}
              </button>
            ))}
          </div>

          <span style={{ marginLeft: "auto", fontSize: "12px", color: C.textSecondary }}>
            {filtered.length} {filtered.length === 1 ? "result" : "results"}
          </span>
        </div>
      </Card>

      {/* ── Table ──────────────────────────────────────────────────────── */}
      <Card style={{ overflow: "hidden", padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <TH>Organization</TH>
                <TH>Code</TH>
                <TH>Email</TH>
                <TH>Phone</TH>
                <TH>Depts</TH>
                <TH>Users</TH>
                <TH>Status</TH>
                <TH>Created</TH>
                <TH style={{ textAlign: "center" }}>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center", padding: "40px", color: C.textSecondary, fontSize: "14px" }}>
                    <BusinessOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />
                    No organizations found
                  </td>
                </tr>
              ) : filtered.map((o, idx) => (
                <tr
                  key={o.id}
                  style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}
                >
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                      <div style={{
                        width: "30px", height: "30px", borderRadius: "8px",
                        background: "#EAF2FB", display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        <BusinessOutlined style={{ width: "15px", height: "15px", color: C.accent }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: "13px" }}>{o.name}</p>
                        <p style={{ margin: 0, fontSize: "11px", color: C.textSecondary }}>{o.address}</p>
                      </div>
                    </div>
                  </TD>
                  <TD><code style={{ background: "#F0F4F8", padding: "2px 7px", borderRadius: "5px", fontSize: "12px" }}>{o.code}</code></TD>
                  <TD style={{ fontSize: "12px" }}>{o.email}</TD>
                  <TD style={{ fontSize: "12px" }}>{o.phone}</TD>
                  <TD><span style={{ fontWeight: 700 }}>{o.departments}</span></TD>
                  <TD><span style={{ fontWeight: 700 }}>{o.users}</span></TD>
                  <TD><StatusChip status={o.status} /></TD>
                  <TD style={{ fontSize: "12px", color: C.textSecondary }}>{o.createdAt}</TD>
                  <TD style={{ textAlign: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}>
                      <Tooltip title="View" arrow>
                        <button type="button" onClick={() => openView(o)} style={iconBtnStyle("#EAF2FB", C.accent)}>
                          <VisibilityOutlined style={{ width: "15px", height: "15px" }} />
                        </button>
                      </Tooltip>
                      <Tooltip title="Edit" arrow>
                        <button type="button" onClick={() => openEdit(o)} style={iconBtnStyle("#FFFBEB", "#D69E2E")}>
                          <EditOutlined style={{ width: "15px", height: "15px" }} />
                        </button>
                      </Tooltip>
                      <Tooltip title="Delete" arrow>
                        <button type="button" onClick={() => openDelete(o)} style={iconBtnStyle("#FFF5F5", C.danger)}>
                          <DeleteOutlined style={{ width: "15px", height: "15px" }} />
                        </button>
                      </Tooltip>
                    </div>
                  </TD>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ── Create / Edit Dialog ────────────────────────────────────────── */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ style: { borderRadius: "14px", padding: 0 } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>
            {editMode ? "Edit Organization" : "Create Organization"}
          </span>
          <button type="button" onClick={() => setFormOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}>
            <CloseOutlined style={{ width: "20px", height: "20px" }} />
          </button>
        </DialogTitle>

        <DialogContent style={{ padding: "20px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <InputField label="Organization Name" id="name"   required value={form.name}    onChange={setField("name")}    />
            <InputField label="Organization Code" id="code"   required value={form.code}    onChange={setField("code")}    />
            <InputField label="Email"             id="email"  required value={form.email}   onChange={setField("email")}   type="email" />
            <InputField label="Phone"             id="phone"  required value={form.phone}   onChange={setField("phone")}   type="tel"   />
            <InputField label="Website"           id="website"         value={form.website} onChange={setField("website")} />
            <InputField label="GST Number"        id="gst"             value={form.gst}     onChange={setField("gst")}     />
            <div style={{ gridColumn: "1/-1" }}>
              <InputField label="Address" id="address" value={form.address} onChange={setField("address")} />
            </div>
            {/* Status select */}
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <label style={{ fontSize: "12px", fontWeight: 600, color: C.textPrimary }}>Status</label>
              <select
                value={form.status}
                onChange={setField("status")}
                style={{
                  padding: "9px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.9)",
                  background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none",
                }}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
            {/* Logo upload */}
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <label style={{ fontSize: "12px", fontWeight: 600, color: C.textPrimary }}>Logo</label>
              <label style={{
                display: "flex", alignItems: "center", gap: "6px", padding: "9px 12px",
                borderRadius: "8px", border: "1.5px dashed rgba(216,230,244,0.9)",
                background: "#F0F4F8", cursor: "pointer", fontSize: "12px", color: C.textSecondary,
              }}>
                <UploadFileOutlined style={{ width: "15px" }} />
                {form.logo ? form.logo.name : "Upload logo (PNG/JPG)"}
                <input type="file" accept="image/*" hidden onChange={(e) => setForm((p) => ({ ...p, logo: e.target.files[0] }))} />
              </label>
            </div>
          </div>
          {/* Form errors */}
          {Object.keys(formErr).length > 0 && (
            <div style={{ marginTop: "10px", background: "#FFF5F5", borderRadius: "8px", padding: "8px 14px", fontSize: "12px", color: C.danger }}>
              Please fill in all required fields.
            </div>
          )}
        </DialogContent>

        <DialogActions style={{ padding: "12px 24px", borderTop: `1px solid ${C.border}`, gap: "8px" }}>
          <button type="button" onClick={() => setFormOpen(false)}
            style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer", color: C.textSecondary }}>
            Cancel
          </button>
          <SecondaryBtn onClick={handleSave}>{editMode ? "Save Changes" : "Create"}</SecondaryBtn>
        </DialogActions>
      </Dialog>

      {/* ── View Dialog ─────────────────────────────────────────────────── */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Organization Details</span>
          <button type="button" onClick={() => setViewOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}>
            <CloseOutlined style={{ width: "20px" }} />
          </button>
        </DialogTitle>
        {selected && (
          <DialogContent style={{ padding: "20px 24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {[
                ["Name",        selected.name],
                ["Code",        selected.code],
                ["Email",       selected.email],
                ["Phone",       selected.phone],
                ["Website",     selected.website],
                ["GST Number",  selected.gst],
                ["Departments", selected.departments],
                ["Users",       selected.users],
                ["Status",      selected.status],
                ["Created",     selected.createdAt],
              ].map(([k, v]) => (
                <div key={k}>
                  <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k}</p>
                  <p style={{ margin: "3px 0 0", fontSize: "13.5px", fontWeight: 600, color: C.textPrimary }}>{v || "—"}</p>
                </div>
              ))}
              <div style={{ gridColumn: "1/-1" }}>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>Address</p>
                <p style={{ margin: "3px 0 0", fontSize: "13.5px", fontWeight: 600, color: C.textPrimary }}>{selected.address}</p>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* ── Delete Confirm Dialog ───────────────────────────────────────── */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth
        PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogContent style={{ padding: "24px", textAlign: "center" }}>
          <DeleteOutlined style={{ width: "40px", height: "40px", color: C.danger, marginBottom: "10px" }} />
          <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Delete Organization</h3>
          <p style={{ margin: 0, fontSize: "13px", color: C.textSecondary }}>
            Are you sure you want to delete <strong>{selected?.name}</strong>? This action cannot be undone.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginTop: "20px" }}>
            <button type="button" onClick={() => setDeleteOpen(false)}
              style={{ padding: "8px 18px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer" }}>
              Cancel
            </button>
            <SecondaryBtn onClick={handleDelete} danger>Delete</SecondaryBtn>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Snackbar ───────────────────────────────────────────────────── */}
      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack((s) => ({ ...s, open: false }))}
          sx={{ borderRadius: "10px", fontSize: "13px" }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </div>
  );
}

/* ── icon button style helper ─────────────────────────────────────────────── */
function iconBtnStyle(bg, color) {
  return {
    width: "28px", height: "28px", borderRadius: "7px", border: "none",
    background: bg, color, cursor: "pointer", display: "flex",
    alignItems: "center", justifyContent: "center", transition: "opacity 0.14s",
  };
}
