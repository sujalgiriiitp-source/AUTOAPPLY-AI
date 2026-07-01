"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

interface Scholarship {
  id: string;
  name: string;
  name_hindi?: string;
  provider: string;
  amount: string;
  deadline: string;
  categories: string[];
  max_income: number;
  min_percentage: number;
  levels: string[];
  states: string[];
  tags: string[];
  portal_url: string;
  is_central: boolean;
}

const SCHOLARSHIPS: Scholarship[] = [
  { id: "1", name: "Post Matric Scholarship for SC Students", provider: "Ministry of Social Justice", amount: "₹25,000/yr", deadline: "31 Oct 2026", categories: ["SC"], max_income: 250000, min_percentage: 40, levels: ["12th", "UG", "PG"], states: [], tags: ["NSP", "Central"], portal_url: "https://scholarships.gov.in", is_central: true },
  { id: "2", name: "Post Matric Scholarship for OBC Students", provider: "Ministry of Social Justice", amount: "₹15,000/yr", deadline: "31 Oct 2026", categories: ["OBC"], max_income: 100000, min_percentage: 50, levels: ["12th", "UG", "PG"], states: [], tags: ["NSP", "Central"], portal_url: "https://scholarships.gov.in", is_central: true },
  { id: "3", name: "Merit-cum-Means Scholarship for Minorities", provider: "Ministry of Minority Affairs", amount: "₹20,000/yr", deadline: "30 Nov 2026", categories: ["General", "SC", "ST", "OBC", "EWS"], max_income: 250000, min_percentage: 50, levels: ["UG", "PG"], states: [], tags: ["NSP", "Central", "Minority"], portal_url: "https://scholarships.gov.in", is_central: true },
  { id: "4", name: "Pragati Scholarship for Girls (AICTE)", provider: "AICTE", amount: "₹50,000/yr", deadline: "31 Dec 2026", categories: ["General", "SC", "ST", "OBC", "EWS"], max_income: 800000, min_percentage: 45, levels: ["UG"], states: [], tags: ["AICTE", "Girls Only"], portal_url: "https://www.aicte-india.org", is_central: true },
  { id: "5", name: "Saksham Scholarship for Divyang (AICTE)", provider: "AICTE", amount: "₹50,000/yr", deadline: "31 Dec 2026", categories: ["General", "SC", "ST", "OBC", "EWS"], max_income: 800000, min_percentage: 40, levels: ["UG", "PG"], states: [], tags: ["AICTE", "Divyang"], portal_url: "https://www.aicte-india.org", is_central: true },
  { id: "6", name: "National Means-cum-Merit Scholarship (NMMS)", provider: "MHRD", amount: "₹12,000/yr", deadline: "15 Jan 2027", categories: ["General", "SC", "ST", "OBC", "EWS"], max_income: 350000, min_percentage: 55, levels: ["12th"], states: [], tags: ["Central", "Merit"], portal_url: "https://scholarships.gov.in", is_central: true },
  { id: "7", name: "UP Scholarship — Post Matric (Other than Intermediate)", provider: "UP Govt", amount: "₹10,000/yr", deadline: "20 Nov 2026", categories: ["SC", "ST", "OBC", "EWS", "General"], max_income: 200000, min_percentage: 40, levels: ["UG", "PG"], states: ["Uttar Pradesh"], tags: ["State", "UP"], portal_url: "https://scholarship.up.gov.in", is_central: false },
  { id: "8", name: "Bihar Combined Scholarship", provider: "Bihar Govt", amount: "₹15,000/yr", deadline: "31 Oct 2026", categories: ["SC", "ST", "OBC", "EWS"], max_income: 150000, min_percentage: 45, levels: ["UG", "PG"], states: ["Bihar"], tags: ["State", "Bihar"], portal_url: "https://ccbnic.in", is_central: false },
  { id: "9", name: "MP Scholarship 2.0 — Gaon Ki Beti", provider: "MP Govt", amount: "₹5,000/yr", deadline: "15 Sep 2026", categories: ["General", "SC", "ST", "OBC"], max_income: 0, min_percentage: 60, levels: ["UG"], states: ["Madhya Pradesh"], tags: ["State", "MP", "Girls Only"], portal_url: "https://scholarshipportal.mp.nic.in", is_central: false },
  { id: "10", name: "Tata Capital Pankh Scholarship", provider: "Tata Capital", amount: "₹50,000/yr", deadline: "31 Mar 2027", categories: ["General", "SC", "ST", "OBC", "EWS"], max_income: 400000, min_percentage: 60, levels: ["12th", "UG", "PG"], states: [], tags: ["Private", "Tata"], portal_url: "https://www.buddy4study.com", is_central: false },
  { id: "11", name: "HDFC Bank Parivartan Scholarship", provider: "HDFC Bank", amount: "₹75,000/yr", deadline: "28 Feb 2027", categories: ["General", "SC", "ST", "OBC", "EWS"], max_income: 800000, min_percentage: 55, levels: ["UG", "PG"], states: [], tags: ["Private", "HDFC"], portal_url: "https://www.buddy4study.com", is_central: false },
  { id: "12", name: "Reliance Foundation Scholarship", provider: "Reliance Foundation", amount: "₹2,00,000/yr", deadline: "31 Dec 2026", categories: ["General", "SC", "ST", "OBC", "EWS"], max_income: 0, min_percentage: 60, levels: ["UG"], states: [], tags: ["Private", "Reliance", "Merit"], portal_url: "https://www.scholarships.reliancefoundation.org", is_central: false },
  { id: "13", name: "Pre-Matric Scholarship for ST Students", provider: "Ministry of Tribal Affairs", amount: "₹6,000/yr", deadline: "31 Oct 2026", categories: ["ST"], max_income: 200000, min_percentage: 0, levels: ["10th"], states: [], tags: ["NSP", "Central"], portal_url: "https://scholarships.gov.in", is_central: true },
  { id: "14", name: "Begum Hazrat Mahal Scholarship", provider: "Maulana Azad Education Foundation", amount: "₹12,000/yr", deadline: "30 Sep 2026", categories: ["General", "SC", "ST", "OBC", "EWS"], max_income: 200000, min_percentage: 50, levels: ["12th", "UG"], states: [], tags: ["Central", "Minority", "Girls Only"], portal_url: "https://bhmnsmaef.org", is_central: true },
  { id: "15", name: "Rajasthan Ambedkar DBT Scholarship", provider: "Rajasthan Govt", amount: "₹15,000/yr", deadline: "31 Dec 2026", categories: ["SC", "ST"], max_income: 250000, min_percentage: 50, levels: ["UG", "PG"], states: ["Rajasthan"], tags: ["State", "Rajasthan"], portal_url: "https://sje.rajasthan.gov.in", is_central: false },
];

function Navbar() {
  const items = [
    { id: "dashboard", icon: "🏠", label: "Home", href: "/dashboard" },
    { id: "agent", icon: "🤖", label: "AI Agent", href: "/agent" },
    { id: "documents", icon: "📁", label: "Docs", href: "/documents" },
    { id: "scholarships", icon: "🎓", label: "Scholarships", href: "/scholarships" },
    { id: "profile", icon: "👤", label: "Profile", href: "/profile" },
  ];
  return (
    <nav style={{
      position: "fixed", bottom: 0, left: 0, right: 0,
      height: "var(--navbar-height)", paddingBottom: "env(safe-area-inset-bottom, 8px)",
      background: "rgba(8, 15, 26, 0.95)", backdropFilter: "blur(20px)",
      borderTop: "1px solid var(--border-default)",
      display: "flex", alignItems: "flex-start",
      justifyContent: "space-around", paddingTop: "8px", zIndex: 100,
    }}>
      {items.map((item) => (
        <Link key={item.id} href={item.href} style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          gap: "2px", textDecoration: "none", padding: "4px 12px",
        }}>
          <span style={{ fontSize: "20px", filter: item.id === "scholarships" ? "none" : "grayscale(0.8) opacity(0.5)" }}>{item.icon}</span>
          <span style={{ fontSize: "10px", fontWeight: item.id === "scholarships" ? 700 : 400, color: item.id === "scholarships" ? "var(--accent-cyan)" : "var(--text-muted)" }}>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export default function ScholarshipsPage() {
  const [filter, setFilter] = useState<"all" | "eligible" | "central" | "state" | "private">("all");
  const [search, setSearch] = useState("");
  const [profile, setProfile] = useState<Record<string, string | number>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem("userProfile");
      if (saved) setProfile(JSON.parse(saved));
    } catch { /* empty */ }
  }, []);

  const isEligible = (sch: Scholarship) => {
    const cat = String(profile.category || "General");
    const income = Number(profile.annual_income || 0);
    const pct = Number(profile.percentage || 0);
    const state = String(profile.state || "");

    if (sch.categories.length > 0 && !sch.categories.includes(cat)) return false;
    if (sch.max_income > 0 && income > sch.max_income) return false;
    if (sch.min_percentage > 0 && pct > 0 && pct < sch.min_percentage) return false;
    if (sch.states.length > 0 && !sch.states.includes(state)) return false;
    return true;
  };

  const filtered = useMemo(() => {
    let list = SCHOLARSHIPS;

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) => s.name.toLowerCase().includes(q) || s.provider.toLowerCase().includes(q) || s.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    switch (filter) {
      case "eligible": list = list.filter(isEligible); break;
      case "central": list = list.filter((s) => s.is_central); break;
      case "state": list = list.filter((s) => !s.is_central && !s.tags.includes("Private")); break;
      case "private": list = list.filter((s) => s.tags.includes("Private")); break;
    }

    return list;
  }, [filter, search, profile]);

  const eligibleCount = SCHOLARSHIPS.filter(isEligible).length;

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg-primary)",
      paddingBottom: "calc(var(--navbar-height) + 20px)",
    }}>
      {/* Header */}
      <div style={{
        padding: "14px 20px", borderBottom: "1px solid var(--border-default)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <div>
            <h1 style={{ fontSize: "17px", fontWeight: 800 }}>🎓 Scholarships</h1>
            <p style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
              {SCHOLARSHIPS.length} scholarships • {eligibleCount} eligible for you
            </p>
          </div>
          <div className="badge badge-green" style={{ fontSize: "13px", fontWeight: 800 }}>
            {eligibleCount} Match
          </div>
        </div>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Search scholarships..."
          className="input"
          style={{ marginBottom: "10px" }}
        />

        {/* Filters */}
        <div style={{ display: "flex", gap: "6px", overflowX: "auto" }}>
          {([
            { key: "all", label: "All" },
            { key: "eligible", label: `✓ Eligible (${eligibleCount})` },
            { key: "central", label: "Central Govt" },
            { key: "state", label: "State Govt" },
            { key: "private", label: "Private" },
          ] as const).map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: "6px 14px", borderRadius: "var(--radius-full)",
                background: filter === f.key ? "rgba(0,194,255,0.12)" : "var(--bg-card)",
                border: `1px solid ${filter === f.key ? "var(--accent-cyan)" : "var(--border-default)"}`,
                color: filter === f.key ? "var(--accent-cyan)" : "var(--text-muted)",
                fontSize: "11px", fontWeight: filter === f.key ? 700 : 400,
                cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap",
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scholarship List */}
      <div style={{ padding: "12px 20px", display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <span style={{ fontSize: "48px" }}>🔍</span>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginTop: "12px" }}>
              Koi scholarship nahi mili. Filter change karo ya profile complete karo.
            </p>
          </div>
        ) : (
          filtered.map((sch, i) => {
            const eligible = isEligible(sch);
            return (
              <motion.div
                key={sch.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card"
                style={{
                  padding: "16px",
                  borderColor: eligible ? "rgba(0,229,160,0.2)" : "var(--border-default)",
                  background: eligible ? "rgba(0,229,160,0.03)" : "var(--bg-secondary)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <p style={{ fontSize: "14px", fontWeight: 700, flex: 1, lineHeight: 1.3 }}>
                    {sch.name}
                  </p>
                  {eligible && <span className="badge badge-green" style={{ alignSelf: "flex-start", whiteSpace: "nowrap" }}>✓ Eligible</span>}
                </div>

                <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "8px" }}>
                  {sch.provider}
                </p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}>
                  <span className="badge badge-cyan">{sch.amount}</span>
                  <span className="badge badge-amber">⏰ {sch.deadline}</span>
                  {sch.tags.slice(0, 2).map((t) => (
                    <span key={t} className="badge" style={{
                      background: "rgba(255,255,255,0.05)", color: "var(--text-muted)",
                    }}>{t}</span>
                  ))}
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <Link
                    href={`/agent?url=${encodeURIComponent(sch.portal_url)}`}
                    className="btn-primary"
                    style={{
                      flex: 1, padding: "8px", fontSize: "12px",
                      textDecoration: "none", textAlign: "center",
                    }}
                  >
                    🤖 AI se Apply
                  </Link>
                  <a
                    href={sch.portal_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                    style={{
                      padding: "8px 14px", fontSize: "12px",
                      textDecoration: "none",
                    }}
                  >
                    🌐 Visit
                  </a>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      <Navbar />
    </div>
  );
}
