import {
  GroupOutlined,
  AccountTreeOutlined,
  SchoolOutlined,
  LayersOutlined,
  EventNoteOutlined,
  CampaignOutlined,
  AssignmentOutlined,
  TrendingUpOutlined,
  TrendingDownOutlined,
  CheckCircleOutlined,
  PersonOutlined,
  CalendarTodayOutlined,
  NotificationsActiveOutlined,
  QuestionAnswerOutlined,
} from "@mui/icons-material";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const C = {
  accent: "#1A5FA8", bg: "#F6F6F5", card: "#FFFFFF",
  textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)",
};

const PLACEMENT_TREND = [
  { month: "Jan", placed: 18 }, { month: "Feb", placed: 24 },
  { month: "Mar", placed: 30 }, { month: "Apr", placed: 22 },
  { month: "May", placed: 38 }, { month: "Jun", placed: 45 },
  { month: "Jul", placed: 52 }, { month: "Aug", placed: 48 },
  { month: "Sep", placed: 60 }, { month: "Oct", placed: 72 },
  { month: "Nov", placed: 65 }, { month: "Dec", placed: 80 },
];

const DEPT_PLACEMENT = [
  { dept: "CSE",  placed: 120 },
  { dept: "ECE",  placed: 85  },
  { dept: "MECH", placed: 60  },
  { dept: "CIVIL",placed: 40  },
  { dept: "IT",   placed: 95  },
];

const STUDENT_STATUS = [
  { name: "Placed",    value: 320, color: "#38A169" },
  { name: "Pending",   value: 180, color: "#D69E2E" },
  { name: "Not Eligible", value: 60, color: "#E53E3E" },
];

const STAT_CARDS = [
  { label: "Total Students",  value: "560",  growth: "+14%", up: true,  icon: SchoolOutlined,     accent: "#1A5FA8", light: "#EAF2FB" },
  { label: "Total Staff",     value: "28",   growth: "+3%",  up: true,  icon: PersonOutlined,     accent: "#38A169", light: "#F0FFF4" },
  { label: "Active Batches",  value: "12",   growth: "+5%",  up: true,  icon: LayersOutlined,     accent: "#D69E2E", light: "#FFFBEB" },
  { label: "Placements",      value: "320",  growth: "+21%", up: true,  icon: TrendingUpOutlined, accent: "#E53E3E", light: "#FFF5F5" },
];

const RECENT_ACTIVITIES = [
  { icon: CampaignOutlined,    color: "#1A5FA8", bg: "#EAF2FB", label: "Announcement Posted",   desc: "TCS Hiring Drive – 2024",        time: "10 min ago"  },
  { icon: LayersOutlined,      color: "#38A169", bg: "#F0FFF4", label: "Batch Created",          desc: "Batch B12 – CSE Final Year",    time: "1 hr ago"    },
  { icon: EventNoteOutlined,   color: "#D69E2E", bg: "#FFFBEB", label: "Class Scheduled",        desc: "Aptitude Training – Room 204",  time: "2 hr ago"    },
  { icon: AssignmentOutlined,  color: "#9B59B6", bg: "#F3E8FF", label: "Application Received",   desc: "Ravi Kumar applied to TCS",     time: "3 hr ago"    },
  { icon: QuestionAnswerOutlined,color:"#E53E3E",bg:"#FFF5F5",  label: "Student Query",           desc: "Placement query from Priya S.", time: "5 hr ago"    },
];

function Card({ children, style = {} }) {
  return (
    <div style={{ background: C.card, borderRadius: "12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(26,95,168,0.06)", padding: "18px 20px", ...style }}>
      {children}
    </div>
  );
}
function SectionTitle({ title, subtitle }) {
  return (
    <div style={{ marginBottom: "14px" }}>
      <h2 style={{ margin: 0, fontSize: "14.5px", fontWeight: 700, color: C.textPrimary }}>{title}</h2>
      {subtitle && <p style={{ margin: "2px 0 0", fontSize: "12px", color: C.textSecondary }}>{subtitle}</p>}
    </div>
  );
}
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

export default function AdminDashboard() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* Header */}
      <div>
        <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.3px" }}>Dashboard</h1>
        <p style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Welcome back, Admin. Here's your placement overview for today.</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {STAT_CARDS.map(({ label, value, growth, up, icon: Icon, accent, light }) => (
          <Card key={label} style={{ padding: "16px 18px", cursor: "default" }}>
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
              <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: light, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon style={{ width: "20px", height: "20px", color: accent }} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 0.7fr", gap: "14px" }}>
        <Card>
          <SectionTitle title="Monthly Placement Trend" subtitle="Students placed per month" />
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={PLACEMENT_TREND} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(216,230,244,0.6)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: C.textSecondary }} />
              <YAxis tick={{ fontSize: 11, fill: C.textSecondary }} />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="placed" name="Placed" stroke={C.accent} strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: C.accent }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <SectionTitle title="Placements by Department" subtitle="Current academic year" />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={DEPT_PLACEMENT} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(216,230,244,0.6)" />
              <XAxis dataKey="dept" tick={{ fontSize: 10, fill: C.textSecondary }} />
              <YAxis tick={{ fontSize: 11, fill: C.textSecondary }} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="placed" name="Placed" fill="#3B82F6" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <SectionTitle title="Student Status" />
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={STUDENT_STATUS} cx="50%" cy="50%" innerRadius={46} outerRadius={70} paddingAngle={3} dataKey="value">
                {STUDENT_STATUS.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "6px" }}>
            {STUDENT_STATUS.map((d) => (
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

      {/* Bottom row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: "14px" }}>
        {/* Quick Stats */}
        <Card>
          <SectionTitle title="Quick Overview" subtitle="Key metrics at a glance" />
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {[
              { label: "Departments", value: "8",    icon: AccountTreeOutlined, color: "#1A5FA8", bg: "#EAF2FB" },
              { label: "Scheduled Classes (This Week)", value: "14", icon: EventNoteOutlined, color: "#D69E2E", bg: "#FFFBEB" },
              { label: "Open Announcements", value: "5",  icon: CampaignOutlined, color: "#38A169", bg: "#F0FFF4" },
              { label: "Pending Queries", value: "9",  icon: QuestionAnswerOutlined, color: "#E53E3E", bg: "#FFF5F5" },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderRadius: "9px", background: "#F4F8FC", border: `1px solid ${C.border}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                  <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon style={{ width: "15px", height: "15px", color }} />
                  </div>
                  <span style={{ fontSize: "12.5px", color: C.textPrimary }}>{label}</span>
                </div>
                <span style={{ fontSize: "15px", fontWeight: 800, color: C.textPrimary }}>{value}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Activities */}
        <Card>
          <SectionTitle title="Recent Activities" subtitle="Latest events in your portal" />
          <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
            {RECENT_ACTIVITIES.map(({ icon: Icon, color, bg, label, desc, time }, idx) => (
              <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "12px", padding: "11px 0", borderBottom: idx < RECENT_ACTIVITIES.length - 1 ? `1px solid ${C.border}` : "none" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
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
