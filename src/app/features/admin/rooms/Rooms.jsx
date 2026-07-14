import { useState, useMemo } from "react";
import {
  AddOutlined, SearchOutlined, EditOutlined, DeleteOutlined,
  VisibilityOutlined, CloseOutlined, MeetingRoomOutlined,
  CheckCircleOutlined, SchoolOutlined, ComputerOutlined, GroupsOutlined
} from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert, Tooltip } from "@mui/material";

const C = {
  accent: "#1A5FA8", bg: "#F6F6F5", card: "#FFFFFF",
  textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec",
  btnSecondary: "#1A202C", danger: "#E53E3E", success: "#38A169",
};

let ROOM_ID = 100;
const MOCK_ROOMS = [
  { id: 1, name: "Room 101", type: "Classroom", capacity: 60, department: "Common", status: "Active", facilities: "Projector, AC, Whiteboard" },
  { id: 2, name: "Room 202", type: "Classroom", capacity: 60, department: "Common", status: "Active", facilities: "Projector, Whiteboard" },
  { id: 3, name: "Room 304", type: "Classroom", capacity: 80, department: "Common", status: "Active", facilities: "Projector, AC, Sound System" },
  { id: 4, name: "Auditorium", type: "Classroom", capacity: 250, department: "Common", status: "Active", facilities: "Projector, AC, Sound System, Stage" },
  { id: 5, name: "Online (Zoom)", type: "Classroom", capacity: 500, department: "Common", status: "Active", facilities: "Virtual Link, Recording" },
  { id: 6, name: "Lab 3", type: "Laboratory", capacity: 45, department: "Computer Science & Engineering", status: "Active", facilities: "High-end PCs, Ethernet Ports, AC, Projector" },
  { id: 7, name: "Lab 1", type: "Laboratory", capacity: 40, department: "Electronics & Communication", status: "Active", facilities: "Oscilloscopes, AC, Projector, Lab Kits" },
  { id: 8, name: "Mechanical Workshop", type: "Laboratory", capacity: 30, department: "Mechanical Engineering", status: "Inactive", facilities: "Heavy Machineries, Safety Gears" },
];

const EMPTY_FORM = { name: "", type: "Classroom", capacity: 60, department: "Common", status: "Active", facilities: "" };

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
function Field({ label, id, required, value, onChange, as, options, type = "text" }) {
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
        <input id={id} type={type} required={required} value={value} onChange={onChange} placeholder={label} style={style} {...handlers} />
      )}
    </div>
  );
}
function iconBtnStyle(bg, color) {
  return { width: "28px", height: "28px", borderRadius: "7px", border: "none", background: bg, color, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "opacity 0.14s" };
}
const TH = ({ children, style }) => <th style={{ padding: "10px 14px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", background: "#F4F8FC", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap", ...style }}>{children}</th>;
const TD = ({ children, style }) => <td style={{ padding: "11px 14px", fontSize: "13px", color: C.textPrimary, borderBottom: `1px solid ${C.border}`, verticalAlign: "middle", ...style }}>{children}</td>;

export default function Rooms() {
  const [rooms, setRooms]           = useState(MOCK_ROOMS);
  const [search, setSearch]         = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusF]  = useState("All");
  const [formOpen, setFormOpen]     = useState(false);
  const [viewOpen, setViewOpen]     = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editMode, setEditMode]     = useState(false);
  const [selected, setSelected]     = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [snack, setSnack]           = useState({ open: false, msg: "", sev: "success" });

  const totalRooms    = rooms.length;
  const classrooms    = rooms.filter(r => r.type === "Classroom").length;
  const laboratories  = rooms.filter(r => r.type === "Laboratory").length;
  const totalCapacity = rooms.reduce((s, r) => s + Number(r.capacity || 0), 0);

  const filtered = useMemo(() => rooms.filter((r) => {
    const matchSearch = [r.name, r.department, r.facilities].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchType   = typeFilter === "All" || r.type === typeFilter;
    const matchStatus = statusFilter === "All" || r.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  }), [rooms, search, typeFilter, statusFilter]);

  const notify    = (msg, sev = "success") => setSnack({ open: true, msg, sev });
  const setField  = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const openCreate = () => { setForm(EMPTY_FORM); setEditMode(false); setFormOpen(true); };
  const openEdit   = (r)  => { setSelected(r); setForm({ ...r }); setEditMode(true); setFormOpen(true); };
  const openView   = (r)  => { setSelected(r); setViewOpen(true); };
  const openDelete = (r)  => { setSelected(r); setDeleteOpen(true); };

  const handleSave = () => {
    if (!form.name.trim() || !form.capacity) { notify("Please fill required fields.", "error"); return; }
    if (editMode) {
      setRooms((prev) => prev.map((r) => r.id === selected.id ? { ...r, ...form, capacity: Number(form.capacity) } : r));
      notify("Room details updated.");
    } else {
      setRooms((prev) => [{ ...form, id: ++ROOM_ID, capacity: Number(form.capacity) }, ...prev]);
      notify("New room added successfully.");
    }
    setFormOpen(false);
  };

  const handleDelete = () => {
    setRooms((prev) => prev.filter((r) => r.id !== selected.id));
    setDeleteOpen(false);
    notify("Room record deleted.", "warning");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>Rooms & Venues</h1>
          <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Manage classrooms, laboratories, and seminar halls with their seating capacities</p>
        </div>
        <PrimaryBtn onClick={openCreate} icon={AddOutlined}>Add Room</PrimaryBtn>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Total Rooms / Venues",  value: totalRooms,    icon: MeetingRoomOutlined,  accent: "#1A5FA8", light: "#EAF2FB" },
          { label: "Classrooms",            value: classrooms,    icon: SchoolOutlined,       accent: "#38A169", light: "#F0FFF4" },
          { label: "Laboratories",          value: laboratories,  icon: ComputerOutlined,     accent: "#D69E2E", light: "#FFFBEB" },
          { label: "Total Capacity",        value: totalCapacity,  icon: GroupsOutlined,       accent: "#E53E3E", light: "#FFF5F5" },
        ].map(({ label, value, icon: Icon, accent, light }) => (
          <Card key={label} style={{ padding: "16px 18px", cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                <p style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.5px" }}>{value}</p>
                <span style={{ fontSize: "11px", color: C.textSecondary }}>Institution-wide allocation</span>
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
            <input type="text" placeholder="Search rooms, facilities, dept…" value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
              onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} />
          </div>

          {/* Type filters */}
          <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
            <span style={{ fontSize: "12px", color: C.textSecondary, marginRight: "4px" }}>Type:</span>
            {["All", "Classroom", "Laboratory"].map((t) => (
              <button key={t} type="button" onClick={() => setTypeFilter(t)}
                style={{ padding: "6px 14px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 600, background: typeFilter === t ? C.btnPrimary : "transparent", color: typeFilter === t ? C.accent : C.textSecondary, transition: "background 0.14s" }}>
                {t}
              </button>
            ))}
          </div>

          {/* Divider */}
          <div style={{ width: "1px", height: "18px", background: C.border, margin: "0 6px" }} />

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
                <TH>Room / Venue Name</TH>
                <TH>Type</TH>
                <TH>Capacity</TH>
                <TH>Department / Allocation</TH>
                <TH>Facilities</TH>
                <TH>Status</TH>
                <TH style={{ textAlign: "center" }}>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                    <MeetingRoomOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />
                    No rooms found matching filters.
                  </td>
                </tr>
              ) : filtered.map((r, idx) => (
                <tr key={r.id} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                      <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "#EAF2FB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <MeetingRoomOutlined style={{ width: "15px", height: "15px", color: C.accent }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: "13px" }}>{r.name}</p>
                      </div>
                    </div>
                  </TD>
                  <TD>
                    <span style={{ fontSize: "12px", fontWeight: 600, color: r.type === "Laboratory" ? C.accent : "#4A5568" }}>
                      {r.type}
                    </span>
                  </TD>
                  <TD><span style={{ fontWeight: 700 }}>{r.capacity}</span> students</TD>
                  <TD style={{ fontSize: "12.5px" }}>{r.department}</TD>
                  <TD style={{ fontSize: "12px", color: C.textSecondary, maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {r.facilities || "—"}
                  </TD>
                  <TD><StatusChip status={r.status} /></TD>
                  <TD style={{ textAlign: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}>
                      <Tooltip title="View Details" arrow><button type="button" onClick={() => openView(r)} style={iconBtnStyle("#EAF2FB", C.accent)}><VisibilityOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Edit" arrow><button type="button" onClick={() => openEdit(r)} style={iconBtnStyle("#FFFBEB", "#D69E2E")}><EditOutlined style={{ width: "15px" }} /></button></Tooltip>
                      <Tooltip title="Delete" arrow><button type="button" onClick={() => openDelete(r)} style={iconBtnStyle("#FFF5F5", C.danger)}><DeleteOutlined style={{ width: "15px" }} /></button></Tooltip>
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
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>{editMode ? "Edit Room Details" : "Add New Room"}</span>
          <button type="button" onClick={() => setFormOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        <DialogContent style={{ padding: "20px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div style={{ gridColumn: "1/-1" }}>
              <Field label="Room / Venue Name" id="rname" required value={form.name} onChange={setField("name")} />
            </div>
            <Field label="Room Type" id="rtype" as="select" value={form.type} onChange={setField("type")} options={["Classroom", "Laboratory"]} />
            <Field label="Seating Capacity (Students)" id="rcapacity" required type="number" value={form.capacity} onChange={setField("capacity")} />
            <Field label="Department Allocation" id="rdepartment" as="select" value={form.department} onChange={setField("department")} options={["Common", "Computer Science & Engineering", "Electronics & Communication", "Mechanical Engineering", "Civil Engineering", "Information Technology"]} />
            <Field label="Status" id="rstatus" as="select" value={form.status} onChange={setField("status")} options={["Active", "Inactive"]} />
            <div style={{ gridColumn: "1/-1" }}>
              <Field label="Facilities (comma-separated list)" id="rfacilities" as="textarea" value={form.facilities} onChange={setField("facilities")} placeholder="e.g. Projector, AC, High-end PCs, Sound System" />
            </div>
          </div>
        </DialogContent>
        <DialogActions style={{ padding: "12px 24px", borderTop: `1px solid ${C.border}`, gap: "8px" }}>
          <button type="button" onClick={() => setFormOpen(false)} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "13px", cursor: "pointer", color: C.textSecondary }}>Cancel</button>
          <SecondaryBtn onClick={handleSave}>{editMode ? "Save Changes" : "Add Room"}</SecondaryBtn>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Room Specifications</span>
          <button type="button" onClick={() => setViewOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined style={{ width: "20px" }} /></button>
        </DialogTitle>
        {selected && (
          <DialogContent style={{ padding: "20px 24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {[
                ["Room / Venue Name", selected.name],
                ["Room Type", selected.type],
                ["Seating Capacity", `${selected.capacity} Students`],
                ["Department / Allocation", selected.department],
                ["Current Status", selected.status],
              ].map(([k, v]) => (
                <div key={k}>
                  <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k}</p>
                  <p style={{ margin: "3px 0 0", fontSize: "13.5px", fontWeight: 600, color: C.textPrimary }}>{v || "—"}</p>
                </div>
              ))}
              <div style={{ gridColumn: "1/-1" }}>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>Equipped Facilities</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "6px" }}>
                  {selected.facilities ? selected.facilities.split(",").map((f) => (
                    <span key={f} style={{ background: "#F0F4F8", padding: "4px 10px", borderRadius: "6px", fontSize: "12px", color: C.textPrimary, fontWeight: 500 }}>
                      {f.trim()}
                    </span>
                  )) : <span style={{ fontSize: "13px", color: C.textSecondary }}>No special facilities listed.</span>}
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        <DialogContent style={{ padding: "24px", textAlign: "center" }}>
          <DeleteOutlined style={{ width: "40px", height: "40px", color: C.danger, marginBottom: "10px" }} />
          <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>Remove Room Record</h3>
          <p style={{ margin: 0, fontSize: "13px", color: C.textSecondary }}>Are you sure you want to delete <strong>{selected?.name}</strong> from the allocation records?</p>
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
