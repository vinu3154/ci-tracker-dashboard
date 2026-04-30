import { useState, useEffect, useRef } from "react";

const TODAY = new Date("2026-04-30");

interface Customer {
  id: number;
  sector: string;
  name: string;
  contact: string;
  phone: string;
  lastContact: string;
  remarks: string;
}

interface Status {
  label: string;
  bg: string;
  color: string;
}

interface Message {
  role: "ai" | "user";
  text: string;
}

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 1, sector: "Fertilizer", name: "IFFCO", contact: "Sh R K Sahoo", phone: "8130570809", lastContact: "2026-04-23", remarks: "Proposal submitted. Technical team will contact based on requirement." },
  { id: 2, sector: "Fertilizer", name: "KRIBCO", contact: "Sanjay Kansal", phone: "9899202110", lastContact: "2026-04-23", remarks: "Will take some time." },
  { id: 3, sector: "Fertilizer", name: "GNFC", contact: "N G Prajapati", phone: "9998798702", lastContact: "2026-04-23", remarks: "Proposal submitted. Will revert." },
  { id: 4, sector: "Dairy", name: "Banas Dairy", contact: "Sailesh Chaudhary", phone: "9408701943", lastContact: "2026-04-22", remarks: "Proposal under consideration of Chairman / MD. Follow up through NDDB." },
  { id: 5, sector: "Dairy", name: "Amul Dairy", contact: "Harsh Patel", phone: "9427724499", lastContact: "2026-04-22", remarks: "Proposal under discussion." },
  { id: 6, sector: "Artificial Diamond", name: "(Company)", contact: "Sanket Shah", phone: "8980811103", lastContact: "2026-04-24", remarks: "Proposal submitted to Director." },
  { id: 7, sector: "Oil & Gas", name: "IHB Ltd", contact: "Nitin", phone: "9462237432", lastContact: "2026-04-23", remarks: "Proposal sent." },
  { id: 8, sector: "Oil & Gas", name: "Petronet LNG", contact: "—", phone: "—", lastContact: "2026-04-21", remarks: "Tendering for 30 MW Power at Dahej." },
  { id: 9, sector: "Fertilizer", name: "HURL", contact: "—", phone: "—", lastContact: "", remarks: "No contact yet." },
  { id: 10, sector: "Oil & Gas", name: "Kochi Salem Pipeline", contact: "Sh Narender Babu", phone: "9840497956", lastContact: "2026-04-23", remarks: "Connected load is less than 1 MW." },
];

const SECTOR_COLORS: Record<string, string> = {
  Fertilizer: "#1D9E75",
  Dairy: "#378ADD",
  "Oil & Gas": "#EF9F27",
  "Artificial Diamond": "#7F77DD",
  Other: "#D85A30",
};

function daysSince(ds: string): number {
  if (!ds) return 999;
  return Math.floor((TODAY.getTime() - new Date(ds).getTime()) / 86400000);
}

function getStatus(remarks: string): Status {
  const r = remarks.toLowerCase();
  if (r.includes("less than 1") || r.includes("< 1")) return { label: "Low capacity", bg: "#FCEBEB", color: "#A32D2D" };
  if (r.includes("submit") || r.includes("sent")) return { label: "Proposal submitted", bg: "#E1F5EE", color: "#0F6E56" };
  if (r.includes("discussion") || r.includes("consideration")) return { label: "Under discussion", bg: "#E6F1FB", color: "#185FA5" };
  if (r.includes("tender")) return { label: "Tendering", bg: "#E6F1FB", color: "#185FA5" };
  if (r.includes("time") || r.includes("revert")) return { label: "Follow-up needed", bg: "#FAEEDA", color: "#854F0B" };
  return { label: "Pending", bg: "#F1EFE8", color: "#5F5E5A" };
}

// ─── Summary Card ────────────────────────────────────────────────
function SummaryCard({ label, value, sub }: { label: string; value: number; sub: string }) {
  return (
    <div style={{ background: "#f5f5f3", borderRadius: 8, padding: "1rem" }}>
      <div style={{ fontSize: 12, color: "#888780", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 500 }}>{value}</div>
      <div style={{ fontSize: 11, color: "#b4b2a9", marginTop: 4 }}>{sub}</div>
    </div>
  );
}

// ─── Sector Bar Chart (pure CSS) ─────────────────────────────────
function SectorChart({ customers }: { customers: Customer[] }) {
  const sectorCount: Record<string, number> = {};
  customers.forEach((c) => { sectorCount[c.sector] = (sectorCount[c.sector] || 0) + 1; });
  const max = Math.max(...Object.values(sectorCount));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {Object.entries(sectorCount).map(([sector, count]) => (
        <div key={sector}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#5f5e5a", marginBottom: 4 }}>
            <span>{sector}</span><span style={{ fontWeight: 500 }}>{count}</span>
          </div>
          <div style={{ background: "#f1efe8", borderRadius: 4, height: 10 }}>
            <div style={{ width: `${(count / max) * 100}%`, background: SECTOR_COLORS[sector] ?? "#888", borderRadius: 4, height: 10, transition: "width 0.6s ease" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Alerts ──────────────────────────────────────────────────────
function Alerts({ customers }: { customers: Customer[] }) {
  const overdue = customers.filter((c) => daysSince(c.lastContact) > 7);
  if (overdue.length === 0)
    return <div style={{ fontSize: 13, color: "#888780" }}>All customers contacted recently.</div>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {overdue.map((c) => (
        <div key={c.id} style={{ padding: "10px 12px", background: "#faeeda44", borderRadius: 8, borderLeft: "3px solid #EF9F27" }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
          <div style={{ fontSize: 12, color: "#888780" }}>
            {c.sector} · {c.lastContact ? `${daysSince(c.lastContact)} days since contact` : "Never contacted"}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Add Customer Form ───────────────────────────────────────────
function AddForm({ onAdd, onCancel }: { onAdd: (data: Omit<Customer, "id">) => void; onCancel: () => void }) {
  const [form, setForm] = useState({ name: "", sector: "", contact: "", phone: "", remarks: "" });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = () => {
    if (!form.name || !form.sector) return alert("Company name and sector are required.");
    onAdd({ ...form, lastContact: TODAY.toISOString().split("T")[0] });
  };
  const inputStyle: React.CSSProperties = { width: "100%", fontSize: 13, padding: "6px 10px", border: "0.5px solid #d3d1c7", borderRadius: 6, outline: "none" };
  return (
    <div style={{ background: "#f5f5f3", borderRadius: 8, padding: "1rem", marginBottom: "1rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
        <input style={inputStyle} placeholder="Company name" value={form.name} onChange={set("name")} />
        <select style={inputStyle} value={form.sector} onChange={set("sector")}>
          <option value="">Select sector</option>
          {["Fertilizer", "Dairy", "Oil & Gas", "Artificial Diamond", "Other"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <input style={inputStyle} placeholder="Contact person" value={form.contact} onChange={set("contact")} />
        <input style={inputStyle} placeholder="Phone number" value={form.phone} onChange={set("phone")} />
        <input style={{ ...inputStyle, gridColumn: "span 2" }} placeholder="Remarks / status" value={form.remarks} onChange={set("remarks")} />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={submit} style={{ background: "#1D9E75", color: "#fff", border: "none", borderRadius: 6, padding: "6px 14px", fontSize: 13, cursor: "pointer" }}>Save</button>
        <button onClick={onCancel} style={{ background: "transparent", border: "0.5px solid #d3d1c7", borderRadius: 6, padding: "6px 14px", fontSize: 13, cursor: "pointer", color: "#5f5e5a" }}>Cancel</button>
      </div>
    </div>
  );
}

// ─── Customer Table ──────────────────────────────────────────────
function CustomerTable({ customers }: { customers: Customer[] }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr>
            {["#", "Customer", "Sector", "Contact", "Phone", "Last contact", "Status"].map((h) => (
              <th key={h} style={{ textAlign: "left", fontSize: 11, fontWeight: 500, color: "#888780", padding: "0 8px 8px 0", borderBottom: "0.5px solid #d3d1c7" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {customers.map((c) => {
            const st = getStatus(c.remarks);
            const overdue = daysSince(c.lastContact) > 7;
            return (
              <tr key={c.id} style={{ background: overdue ? "#faeeda22" : "transparent" }}>
                <td style={{ padding: "9px 8px 9px 0", borderBottom: "0.5px solid #f1efe8", color: "#b4b2a9" }}>{c.id}</td>
                <td style={{ padding: "9px 8px 9px 0", borderBottom: "0.5px solid #f1efe8", fontWeight: 500 }}>{c.name}</td>
                <td style={{ padding: "9px 8px 9px 0", borderBottom: "0.5px solid #f1efe8", color: "#5f5e5a" }}>{c.sector}</td>
                <td style={{ padding: "9px 8px 9px 0", borderBottom: "0.5px solid #f1efe8", color: "#5f5e5a" }}>{c.contact}</td>
                <td style={{ padding: "9px 8px 9px 0", borderBottom: "0.5px solid #f1efe8", color: "#5f5e5a", fontSize: 12 }}>{c.phone}</td>
                <td style={{ padding: "9px 8px 9px 0", borderBottom: "0.5px solid #f1efe8", color: "#5f5e5a", fontSize: 12 }}>{c.lastContact || "—"}</td>
                <td style={{ padding: "9px 8px 9px 0", borderBottom: "0.5px solid #f1efe8" }}>
                  <span style={{ background: st.bg, color: st.color, fontSize: 11, padding: "2px 8px", borderRadius: 20 }}>{st.label}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── AI Chat ─────────────────────────────────────────────────────
function AiChat({ customers }: { customers: Customer[] }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", text: "Hi! Ask me anything about the C&I pipeline — follow-ups, sector status, next actions, or specific customers." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const getContext = () =>
    `You are an AI assistant for Terra Clean Ltd's C&I customer pipeline. Today is April 30, 2026. Tracker data:\n\n` +
    customers.map((c) => `- ${c.name} (${c.sector}): Contact: ${c.contact}, Last contacted: ${c.lastContact || "never"}, Days since: ${daysSince(c.lastContact)}, Remarks: ${c.remarks}`).join("\n") +
    `\n\nAnswer concisely. Flag urgencies. Be specific on next actions.`;

  const send = async (q: string) => {
    if (!q.trim() || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: getContext(),
          messages: [{ role: "user", content: q }],
        }),
      });
      const data = await res.json();
      const reply = (data.content as Array<{ type: string; text: string }>)?.find((b) => b.type === "text")?.text ?? "No response.";
      setMessages((m) => [...m, { role: "ai", text: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "ai", text: "Connection error. Please try again." }]);
    }
    setLoading(false);
  };

  const quickBtns = [
    "Which customers need follow-up this week?",
    "Summarize pipeline by sector",
    "Which proposals are pending a decision?",
    "What are the next recommended actions?",
  ];

  return (
    <div style={{ border: "0.5px solid #d3d1c7", borderRadius: 12, overflow: "hidden" }}>
      <div style={{ padding: "12px 1.25rem", borderBottom: "0.5px solid #d3d1c7", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#1D9E75" }} />
        <span style={{ fontSize: 13, fontWeight: 500 }}>Ask about the pipeline</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "10px 1.25rem 6px" }}>
        {quickBtns.map((q) => (
          <button key={q} onClick={() => send(q)} style={{ fontSize: 12, padding: "4px 10px", border: "0.5px solid #d3d1c7", borderRadius: 20, background: "transparent", cursor: "pointer", color: "#5f5e5a" }}>
            {q.length > 30 ? q.slice(0, 30) + "…" : q} ↗
          </button>
        ))}
      </div>
      <div style={{ padding: "1rem 1.25rem", minHeight: 140, maxHeight: 260, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ maxWidth: "85%", alignSelf: m.role === "user" ? "flex-end" : "flex-start", background: m.role === "user" ? "#1D9E75" : "#f5f5f3", color: m.role === "user" ? "#fff" : "#2c2c2a", fontSize: 13, lineHeight: 1.6, padding: "8px 12px", borderRadius: 12, borderBottomRightRadius: m.role === "user" ? 3 : 12, borderBottomLeftRadius: m.role === "ai" ? 3 : 12 }}>
            {m.text}
          </div>
        ))}
        {loading && <div style={{ alignSelf: "flex-start", fontSize: 13, color: "#b4b2a9", fontStyle: "italic" }}>Thinking…</div>}
        <div ref={bottomRef} />
      </div>
      <div style={{ display: "flex", gap: 8, padding: "10px 1.25rem", borderTop: "0.5px solid #d3d1c7" }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
          placeholder="Ask about the pipeline…"
          style={{ flex: 1, fontSize: 13, padding: "6px 10px", border: "0.5px solid #d3d1c7", borderRadius: 6, outline: "none" }}
        />
        <button onClick={() => send(input)} style={{ background: "#1D9E75", color: "#fff", border: "none", borderRadius: 6, padding: "0 16px", fontSize: 13, cursor: "pointer", height: 36 }}>Send</button>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────
export default function App() {
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [showForm, setShowForm] = useState(false);

  const addCustomer = (data: Omit<Customer, "id">) => {
    setCustomers((prev) => [...prev, { id: prev.length + 1, ...data }]);
    setShowForm(false);
  };

  const total = customers.length;
  const submitted = customers.filter((c) => c.remarks.toLowerCase().includes("submit") || c.remarks.toLowerCase().includes("sent")).length;
  const overdue = customers.filter((c) => daysSince(c.lastContact) > 7).length;
  const sectors = [...new Set(customers.map((c) => c.sector))].length;

  const panelStyle: React.CSSProperties = { background: "#fff", border: "0.5px solid #d3d1c7", borderRadius: 12, padding: "1rem 1.25rem" };

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 900, margin: "0 auto", padding: "1.5rem 1rem", color: "#2c2c2a" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem", paddingBottom: "1rem", borderBottom: "0.5px solid #d3d1c7" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: "#1D9E75", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 500, fontSize: 14 }}>TC</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>Terra Clean Ltd</div>
            <div style={{ fontSize: 12, color: "#888780" }}>C&I Customer Pipeline</div>
          </div>
        </div>
        <span style={{ fontSize: 11, background: "#EAF3DE", color: "#3B6D11", padding: "3px 10px", borderRadius: 20 }}>Live Tracker</span>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10, marginBottom: "1.5rem" }}>
        <SummaryCard label="Total customers" value={total} sub="tracked" />
        <SummaryCard label="Proposals submitted" value={submitted} sub="awaiting response" />
        <SummaryCard label="Follow-up overdue" value={overdue} sub=">7 days no contact" />
        <SummaryCard label="Sectors covered" value={sectors} sub="industries" />
      </div>

      {/* Chart + Alerts */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: "1.5rem" }}>
        <div style={panelStyle}>
          <div style={{ fontSize: 11, fontWeight: 500, color: "#888780", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>Pipeline by sector</div>
          <SectorChart customers={customers} />
        </div>
        <div style={panelStyle}>
          <div style={{ fontSize: 11, fontWeight: 500, color: "#888780", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>Follow-up alerts</div>
          <Alerts customers={customers} />
        </div>
      </div>

      {/* Table */}
      <div style={{ ...panelStyle, marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 500, color: "#888780", textTransform: "uppercase", letterSpacing: "0.05em" }}>Customer table</div>
          <button onClick={() => setShowForm((v) => !v)} style={{ background: "#1D9E75", color: "#fff", border: "none", borderRadius: 6, padding: "5px 12px", fontSize: 13, cursor: "pointer" }}>
            {showForm ? "Cancel" : "+ Add customer"}
          </button>
        </div>
        {showForm && <AddForm onAdd={addCustomer} onCancel={() => setShowForm(false)} />}
        <CustomerTable customers={customers} />
      </div>

      {/* AI Chat */}
      <AiChat customers={customers} />
    </div>
  );
}