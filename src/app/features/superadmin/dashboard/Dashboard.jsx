import { useState } from "react";
import {
  BusinessOutlined,
  AccountTreeOutlined,
  GroupOutlined,
  PersonOutlined,
  TrendingUpOutlined,
  TrendingDownOutlined,
  CheckCircleOutlined,
  ErrorOutlined,
  StorageOutlined,
  MemoryOutlined,
  BackupOutlined,
  BusinessCenterOutlined,
  GroupAddOutlined,
  ConfirmationNumberOutlined,
  CheckOutlined,
} from "@mui/icons-material";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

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
};

/* ── Mock data ───────────────────────────────────────────────────────────── */
const MONTHLY_GROWTH = [
  { month: "Jan", users: 420 }, { month: "Feb", users: 540 },
  { month: "Mar", users: 610 }, { month: "Apr", users: 590 },
  { month: "May", users: 720 }, { month: "Jun", users: 860 },
  { month: "Jul", users: 910 }, { month: "Aug", users: 980 },
  { month: "Sep", users: 1050},{ month: "Oct", users: 1130 },
  { month: "Nov", users: 1240},{ month: "Dec", users: 1380 },
];

const USERS_PER_ORG = [
  { org: "Alpha Corp",  users: 240 },
  { org: "Beta Ltd",    users: 185 },
  { org: "Gamma Inc",   users: 310 },
  { org: "Delta Group", users: 95  },
  { org: "Epsilon Co",  users: 170 },
];

const USER_DISTRIBUTION = [
  { name: "Admins",    value: 42,  color: "#1A5FA8" },
  { name: "Managers",  value: 128, color: "#10B981" },
  { name: "Employees", value: 830, color: "#F59E0B" },
];

const RECENT_ACTIVITIES = [
  { icon: BusinessCenterOutlined, color: "#1A5FA8", bg: "#EAF2FB", label: "Organization Created",  desc: "Alpha Corp was registered",           time: "2 min ago"  },
  { icon: AccountTreeOutlined,    color: "#38A169", bg: "#F0FFF4", label: "Department Added",      desc: "Engineering dept under Gamma Inc",    time: "15 min ago" },
  { icon: GroupAddOutlined,       color: "#D69E2E", bg: "#FFFBEB", label: "User Registered",       desc: "john.doe@betaltd.com joined",          time: "1 hr ago"   },
  { icon: ConfirmationNumberOutlined, color: "#E53E3E", bg: "#FFF5F5", label: "Ticket Raised",    desc: "Ticket #1042 – Login issue",           time: "2 hr ago"   },
  { icon: CheckOutlined,          color: "#38A169", bg: "#F0FFF4", label: "Ticket Resolved",      desc: "Ticket #1038 marked resolved",         time: "5 hr ago"   },
];

/* ── Analytics cards config ─────────────────────────────────────────────── */
const STAT_CARDS = [
  { label: "Total Organizations", value: "24",   growth: "+12%", up: true,  icon: BusinessOutlined,    accent: "#1A5FA8", light: "#EAF2FB" },
  { label: "Total Departments",   value: "138",  growth: "+8%",  up: true,  icon: AccountTreeOutlined, accent: "#38A169", light: "#F0FFF4" },
  { label: "Total Users",         value: "1,380",growth: "+21%", up: true,  icon: GroupOutlined,       accent: "#D69E2E", light: "#FFFBEB" },
  { label: "Active Users",        value: "1,042",growth: "-3%",  up: false, icon: PersonOutlined,      accent: "#E53E3E", light: "#FFF5F5" },
];

/* ── Shared card wrapper ─────────────────────────────────────────────────── */
function Card({ children, style = {} }) {
  return (
    <div style={{
      background:   C.card,
      borderRadius: "12px",
      border:       `1px solid ${C.border}`,
      boxShadow:    "0 1px 4px rgba(26,95,168,0.06)",
      padding:      "18px 20px",
      ...style,
    }}>
      {children}
    </div>
  );
}

/* ── Section heading ─────────────────────────────────────────────────────── */
function SectionTitle({ title, subtitle }) {
  return (
    <div style={{ marginBottom: "14px" }}>
      <h2 style={{ margin: 0, fontSize: "14.5px", fontWeight: 700, color: C.textPrimary }}>{title}</h2>
      {subtitle && <p style={{ margin: "2px 0 0", fontSize: "12px", color: C.textSecondary }}>{subtitle}</p>}
    </div>
  );
}

/* ── System health data ──────────────────────────────────────────────────── */
const HEALTH = [
  { label: "Server Status",  status: "Operational",   ok: true  },
  { label: "API Status",     status: "Operational",   ok: true  },
  { label: "Database Status",status: "Operational",   ok: true  },
];
const USAGE = [
  { label: "Storage Usage", pct: 62, color: "#1A5FA8" },
  { label: "CPU Usage",     pct: 38, color: "#38A169" },
  { label: "Memory Usage",  pct: 74, color: "#D69E2E" },
];

/* ── Progress bar ────────────────────────────────────────────────────────── */
function ProgressBar({ pct, color }) {
  return (
    <div style={{ width: "100%", height: "6px", background: "#EEF4F9", borderRadius: "99px", overflow: "hidden" }}>
      <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: "99px", transition: "width 0.4s" }} />
    </div>
  );
}

/* ── Custom tooltip for charts ───────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: "8px", padding: "8px 12px", fontSize: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
      <p style={{ margin: 0, fontWeight: 700, color: C.textPrimary }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ margin: "2px 0 0", color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
      ))}
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════════════ */
export default function Dashboard() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div>
        <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.3px" }}>
          Dashboard
        </h1>
        <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>
          Welcome back, Super Admin. Here's what's happening today.
        </p>
      </div>

      {/* ── Analytics cards ──────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {STAT_CARDS.map(({ label, value, growth, up, icon: Icon, accent, light }) => (
          <Card key={label} style={{ padding: "16px 18px", transition: "box-shadow 0.15s", cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                <p style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.5px" }}>{value}</p>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  {up
                    ? <TrendingUpOutlined   style={{ width: "13px", height: "13px", color: "#38A169" }} />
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

      {/* ── Charts row ───────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 0.7fr", gap: "14px" }}>

        {/* Line chart — Monthly growth */}
        <Card>
          <SectionTitle title="Monthly User Growth" subtitle="Jan – Dec cumulative" />
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={MONTHLY_GROWTH} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(216,230,244,0.6)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: C.textSecondary }} />
              <YAxis tick={{ fontSize: 11, fill: C.textSecondary }} />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone" dataKey="users" name="Users"
                stroke={C.accent} strokeWidth={2.5} dot={false}
                activeDot={{ r: 5, fill: C.accent }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Bar chart — Users per org */}
        <Card>
          <SectionTitle title="Users Per Organization" subtitle="Active user distribution" />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={USERS_PER_ORG} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(216,230,244,0.6)" />
              <XAxis dataKey="org" tick={{ fontSize: 10, fill: C.textSecondary }} />
              <YAxis tick={{ fontSize: 11, fill: C.textSecondary }} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="users" name="Users" fill="#3B82F6" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Pie chart — User distribution */}
        <Card>
          <SectionTitle title="User Distribution" />
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={USER_DISTRIBUTION}
                cx="50%" cy="50%"
                innerRadius={46} outerRadius={70}
                paddingAngle={3}
                dataKey="value"
              >
                {USER_DISTRIBUTION.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Legend */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "6px" }}>
            {USER_DISTRIBUTION.map((d) => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: d.color }} />
                  <span style={{ fontSize: "11.5px", color: C.textSecondary }}>{d.name}</span>
                </div>
                <span style={{ fontSize: "12px", fontWeight: 700, color: C.textPrimary }}>{d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── System health + Recent activities ────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: "14px" }}>

        {/* System Health card */}
        <Card>
          <SectionTitle title="System Health" subtitle="Live infrastructure status" />

          {/* Status chips */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}>
            {HEALTH.map(({ label, status, ok }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                  {ok
                    ? <CheckCircleOutlined style={{ width: "15px", height: "15px", color: "#38A169" }} />
                    : <ErrorOutlined       style={{ width: "15px", height: "15px", color: "#E53E3E" }} />
                  }
                  <span style={{ fontSize: "12.5px", color: C.textPrimary }}>{label}</span>
                </div>
                <span style={{
                  fontSize: "11px", fontWeight: 600, padding: "2px 9px", borderRadius: "20px",
                  background: ok ? "#F0FFF4" : "#FFF5F5",
                  color:      ok ? "#38A169" : "#E53E3E",
                }}>
                  {status}
                </span>
              </div>
            ))}
          </div>

          {/* Usage bars */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "16px" }}>
            {USAGE.map(({ label, pct, color }) => (
              <div key={label}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span style={{ fontSize: "12px", color: C.textSecondary, display: "flex", alignItems: "center", gap: "5px" }}>
                    {label === "Storage Usage"  && <StorageOutlined style={{ width: "13px" }} />}
                    {label === "CPU Usage"      && <MemoryOutlined  style={{ width: "13px" }} />}
                    {label === "Memory Usage"   && <MemoryOutlined  style={{ width: "13px" }} />}
                    {label}
                  </span>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: C.textPrimary }}>{pct}%</span>
                </div>
                <ProgressBar pct={pct} color={color} />
              </div>
            ))}
          </div>

          {/* Last backup */}
          <div style={{
            display: "flex", alignItems: "center", gap: "7px",
            padding: "9px 12px", borderRadius: "8px", background: "#F4F8FC",
            border: `1px solid ${C.border}`,
          }}>
            <BackupOutlined style={{ width: "14px", height: "14px", color: C.textSecondary }} />
            <span style={{ fontSize: "12px", color: C.textSecondary }}>Last Backup:</span>
            <span style={{ fontSize: "12px", fontWeight: 700, color: C.textPrimary }}>Today, 04:00 AM</span>
          </div>
        </Card>

        {/* Recent Activities card */}
        <Card>
          <SectionTitle title="Recent Activities" subtitle="Latest system events" />
          <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
            {RECENT_ACTIVITIES.map(({ icon: Icon, color, bg, label, desc, time }, idx) => (
              <div
                key={idx}
                style={{
                  display:      "flex",
                  alignItems:   "flex-start",
                  gap:          "12px",
                  padding:      "11px 0",
                  borderBottom: idx < RECENT_ACTIVITIES.length - 1 ? `1px solid ${C.border}` : "none",
                }}
              >
                <div style={{
                  width: "32px", height: "32px", borderRadius: "8px",
                  background: bg, display: "flex", alignItems: "center",
                  justifyContent: "center", flexShrink: 0,
                }}>
                  <Icon style={{ width: "15px", height: "15px", color }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: C.textPrimary }}>{label}</p>
                  <p style={{ margin: "2px 0 0", fontSize: "12px", color: C.textSecondary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{desc}</p>
                </div>
                <span style={{ fontSize: "11px", color: C.textSecondary, flexShrink: 0, marginTop: "2px" }}>{time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
