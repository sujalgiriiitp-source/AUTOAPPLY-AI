"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

interface HistoryEntry {
  id: string;
  form_title: string;
  url: string;
  fill_percentage: number;
  fields_filled: number;
  fields_total: number;
  status: "completed" | "reviewed" | "submitted" | "failed";
  date: string;
  source: "web" | "extension" | "whatsapp";
}

const DEMO_HISTORY: HistoryEntry[] = [
  {
    id: "1", form_title: "NSP — Post Matric Scholarship 2026-27",
    url: "https://scholarships.gov.in", fill_percentage: 82,
    fields_filled: 14, fields_total: 17, status: "submitted",
    date: "18 Jun 2026", source: "web",
  },
  {
    id: "2", form_title: "Unstop — Evolothon 1.0 Registration",
    url: "https://unstop.com/hackathon/evolothon", fill_percentage: 90,
    fields_filled: 9, fields_total: 10, status: "completed",
    date: "15 Jun 2026", source: "web",
  },
  {
    id: "3", form_title: "SIET Prayagraj — Exam Form 2026",
    url: "https://sietprayagraj.ac.in", fill_percentage: 75,
    fields_filled: 12, fields_total: 16, status: "reviewed",
    date: "10 Jun 2026", source: "extension",
  },
  {
    id: "4", form_title: "UP Scholarship Portal — Renewal",
    url: "https://scholarship.up.gov.in", fill_percentage: 0,
    fields_filled: 0, fields_total: 15, status: "failed",
    date: "5 Jun 2026", source: "whatsapp",
  },
];

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  completed: { bg: "rgba(0,194,255,0.1)", color: "var(--accent-cyan)", label: "Filled" },
  reviewed: { bg: "rgba(255,183,3,0.1)", color: "var(--accent-amber)", label: "In Review" },
  submitted: { bg: "rgba(0,229,160,0.1)", color: "var(--accent-green)", label: "Submitted" },
  failed: { bg: "rgba(255,77,106,0.1)", color: "var(--accent-red)", label: "Failed" },
};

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
          <span style={{ fontSize: "20px", filter: "grayscale(0.8) opacity(0.5)" }}>{item.icon}</span>
          <span style={{ fontSize: "10px", color: "var(--text-muted)" }}>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export default function HistoryPage() {
  const [history] = useState<HistoryEntry[]>(DEMO_HISTORY);

  const stats = {
    total: history.length,
    submitted: history.filter((h) => h.status === "submitted").length,
    avgFill: Math.round(
      history.filter((h) => h.fill_percentage > 0).reduce((a, h) => a + h.fill_percentage, 0) /
      Math.max(history.filter((h) => h.fill_percentage > 0).length, 1)
    ),
  };

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg-primary)",
      paddingBottom: "calc(var(--navbar-height) + 20px)",
    }}>
      {/* Header */}
      <div style={{
        padding: "14px 20px", borderBottom: "1px solid var(--border-default)",
      }}>
        <h1 style={{ fontSize: "17px", fontWeight: 800 }}>📋 Application History</h1>
        <p style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
          Track all your AI-filled applications
        </p>
      </div>

      {/* Stats Row */}
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
        gap: "8px", padding: "12px 20px",
      }}>
        {[
          { value: stats.total, label: "Total Forms", color: "var(--accent-cyan)" },
          { value: stats.submitted, label: "Submitted", color: "var(--accent-green)" },
          { value: `${stats.avgFill}%`, label: "Avg Fill Rate", color: "var(--accent-purple)" },
        ].map((stat) => (
          <div key={stat.label} style={{
            textAlign: "center", padding: "12px 8px",
            borderRadius: "var(--radius-md)", background: "var(--bg-secondary)",
            border: "1px solid var(--border-default)",
          }}>
            <p style={{ fontSize: "20px", fontWeight: 800, color: stat.color }}>
              {stat.value}
            </p>
            <p style={{ fontSize: "10px", color: "var(--text-muted)" }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* History List */}
      <div style={{ padding: "4px 20px", display: "flex", flexDirection: "column", gap: "10px" }}>
        {history.map((entry, i) => {
          const statusStyle = STATUS_STYLES[entry.status];
          return (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="card"
              style={{ padding: "16px" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <p style={{ fontSize: "13px", fontWeight: 700, flex: 1, lineHeight: 1.3 }}>
                  {entry.form_title}
                </p>
                <span style={{
                  padding: "3px 8px", borderRadius: "var(--radius-full)",
                  background: statusStyle.bg, color: statusStyle.color,
                  fontSize: "10px", fontWeight: 600, whiteSpace: "nowrap",
                  alignSelf: "flex-start",
                }}>
                  {statusStyle.label}
                </span>
              </div>

              {entry.fill_percentage > 0 && (
                <div style={{ marginBottom: "8px" }}>
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    fontSize: "11px", color: "var(--text-muted)", marginBottom: "4px",
                  }}>
                    <span>{entry.fields_filled}/{entry.fields_total} fields</span>
                    <span>{entry.fill_percentage}%</span>
                  </div>
                  <div className="progress-track" style={{ height: "4px" }}>
                    <div className="progress-fill" style={{ width: `${entry.fill_percentage}%` }} />
                  </div>
                </div>
              )}

              <div style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", fontSize: "11px",
              }}>
                <span style={{ color: "var(--text-muted)" }}>
                  {entry.source === "web" ? "🌐" : entry.source === "extension" ? "🧩" : "💬"}{" "}
                  {entry.date}
                </span>
                {entry.status !== "failed" && (
                  <Link
                    href={`/agent?url=${encodeURIComponent(entry.url)}`}
                    style={{
                      color: "var(--accent-cyan)", textDecoration: "none",
                      fontWeight: 600,
                    }}
                  >
                    Retry →
                  </Link>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <Navbar />
    </div>
  );
}
