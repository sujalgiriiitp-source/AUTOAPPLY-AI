"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

/* ─── Bottom Navbar ─── */
function Navbar({ active }: { active: string }) {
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
      height: "var(--navbar-height)",
      paddingBottom: "env(safe-area-inset-bottom, 8px)",
      background: "rgba(8, 15, 26, 0.95)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderTop: "1px solid var(--border-default)",
      display: "flex", alignItems: "flex-start",
      justifyContent: "space-around", paddingTop: "8px",
      zIndex: 100,
    }}>
      {items.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            gap: "2px", textDecoration: "none", padding: "4px 12px",
            transition: "all 0.2s",
          }}
        >
          <span style={{
            fontSize: "20px", filter: active === item.id ? "none" : "grayscale(0.8) opacity(0.5)",
            transition: "all 0.2s",
          }}>
            {item.icon}
          </span>
          <span style={{
            fontSize: "10px", fontWeight: active === item.id ? 700 : 400,
            color: active === item.id ? "var(--accent-cyan)" : "var(--text-muted)",
            transition: "all 0.2s",
          }}>
            {item.label}
          </span>
          {active === item.id && (
            <motion.div
              layoutId="navbar-indicator"
              style={{
                width: "4px", height: "4px", borderRadius: "50%",
                background: "var(--accent-cyan)",
              }}
            />
          )}
        </Link>
      ))}
    </nav>
  );
}

/* ─── Quick Action Card ─── */
function QuickAction({
  icon, title, subtitle, href, gradient,
}: {
  icon: string; title: string; subtitle: string; href: string; gradient: string;
}) {
  return (
    <Link href={href} style={{ textDecoration: "none" }}>
      <motion.div
        whileTap={{ scale: 0.97 }}
        style={{
          padding: "18px", borderRadius: "var(--radius-lg)",
          background: gradient, border: "1px solid rgba(255,255,255,0.06)",
          cursor: "pointer",
        }}
      >
        <span style={{ fontSize: "28px", display: "block", marginBottom: "8px" }}>{icon}</span>
        <p style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", marginBottom: "2px" }}>
          {title}
        </p>
        <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.6)" }}>{subtitle}</p>
      </motion.div>
    </Link>
  );
}

/* ═══ DASHBOARD PAGE ═══ */
export default function DashboardPage() {
  const [profilePercent, setProfilePercent] = useState(35);
  const [userName, setUserName] = useState("Student");

  useEffect(() => {
    const saved = localStorage.getItem("userProfile");
    if (saved) {
      try {
        const p = JSON.parse(saved);
        setUserName(p.full_name?.split(" ")[0] || "Student");
        // Calculate completion
        const fields = ["full_name", "dob", "gender", "category", "father_name", "phone", "email", "state", "district", "pincode"];
        const filled = fields.filter((f) => p[f]).length;
        setProfilePercent(Math.round((filled / fields.length) * 100));
      } catch { /* empty */ }
    }
  }, []);

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg-primary)",
      paddingBottom: "calc(var(--navbar-height) + 20px)",
    }}>
      {/* Header */}
      <div style={{
        padding: "16px 20px", display: "flex", alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
            Namaste 🙏
          </p>
          <h1 style={{ fontSize: "22px", fontWeight: 800 }}>
            {userName}
          </h1>
        </div>
        <div style={{
          width: "40px", height: "40px", borderRadius: "50%",
          background: "var(--gradient-primary)", display: "flex",
          alignItems: "center", justifyContent: "center",
          fontSize: "18px", fontWeight: 800, color: "var(--bg-primary)",
        }}>
          {userName[0]?.toUpperCase()}
        </div>
      </div>

      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: "16px" }}>
        {/* Profile Completion Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Link href="/profile" style={{ textDecoration: "none" }}>
            <div className="card" style={{
              background: "linear-gradient(135deg, rgba(0,194,255,0.06), rgba(168,85,247,0.06))",
              border: "1px solid rgba(0,194,255,0.2)",
            }}>
              <div style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", marginBottom: "12px",
              }}>
                <div>
                  <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "2px" }}>
                    Profile Completion
                  </p>
                  <p style={{ fontSize: "24px", fontWeight: 800 }} className="gradient-text">
                    {profilePercent}%
                  </p>
                </div>
                <div style={{
                  padding: "6px 12px", borderRadius: "var(--radius-full)",
                  background: profilePercent >= 80 ? "rgba(0,229,160,0.12)" : "rgba(255,183,3,0.12)",
                  fontSize: "11px", fontWeight: 600,
                  color: profilePercent >= 80 ? "var(--accent-green)" : "var(--accent-amber)",
                }}>
                  {profilePercent >= 80 ? "Almost Done!" : "Complete Karo →"}
                </div>
              </div>
              <div className="progress-track">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${profilePercent}%` }}
                  transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                />
              </div>
            </div>
          </Link>
        </motion.div>

        {/* AI Agent CTA — The main action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Link href="/agent" style={{ textDecoration: "none" }}>
            <div style={{
              padding: "24px 20px", borderRadius: "var(--radius-xl)",
              background: "linear-gradient(135deg, #00347a 0%, #001a3a 100%)",
              border: "1px solid rgba(0,194,255,0.2)",
              position: "relative", overflow: "hidden",
              cursor: "pointer",
            }}>
              {/* Glow orb */}
              <div style={{
                position: "absolute", top: "-20px", right: "-20px",
                width: "120px", height: "120px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(0,194,255,0.15), transparent)",
              }} />

              <div style={{ position: "relative", zIndex: 1 }}>
                <span style={{ fontSize: "36px", display: "block", marginBottom: "12px" }}>🤖</span>
                <h2 style={{ fontSize: "18px", fontWeight: 800, marginBottom: "4px" }}>
                  AI se Form Fill Karwao
                </h2>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "16px" }}>
                  Koi bhi form link paste karo — AI 80% fill kar dega
                </p>
                <div className="btn-primary" style={{
                  display: "inline-flex", alignItems: "center", gap: "6px",
                  padding: "10px 20px", fontSize: "14px",
                }}>
                  Paste Link → Start
                </div>
              </div>
            </div>
          </Link>
        </motion.div>

        {/* Quick Actions Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}
        >
          <QuickAction
            icon="🎓"
            title="Scholarships"
            subtitle="Eligible schemes dekho"
            href="/scholarships"
            gradient="linear-gradient(135deg, rgba(0,229,160,0.08), rgba(0,229,160,0.02))"
          />
          <QuickAction
            icon="📁"
            title="Documents"
            subtitle="Upload & manage"
            href="/documents"
            gradient="linear-gradient(135deg, rgba(168,85,247,0.08), rgba(168,85,247,0.02))"
          />
          <QuickAction
            icon="📋"
            title="History"
            subtitle="Past applications"
            href="/history"
            gradient="linear-gradient(135deg, rgba(255,183,3,0.08), rgba(255,183,3,0.02))"
          />
          <QuickAction
            icon="📸"
            title="Photo Resize"
            subtitle="20KB, 50KB auto"
            href="/documents"
            gradient="linear-gradient(135deg, rgba(255,77,106,0.08), rgba(255,77,106,0.02))"
          />
        </motion.div>

        {/* Scholarship Matches Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "10px",
          }}>
            <h3 style={{ fontSize: "16px", fontWeight: 700 }}>
              Tumhare Liye Scholarships 🎓
            </h3>
            <Link href="/scholarships" style={{
              fontSize: "12px", color: "var(--accent-cyan)",
              textDecoration: "none",
            }}>
              See All →
            </Link>
          </div>

          {[
            {
              name: "Post Matric Scholarship (SC)",
              amount: "₹25,000/yr",
              deadline: "31 Oct 2026",
              tag: "NSP",
            },
            {
              name: "Merit-cum-Means Scholarship",
              amount: "₹12,000/yr",
              deadline: "15 Nov 2026",
              tag: "UGC",
            },
            {
              name: "Pragati Scholarship for Girls",
              amount: "₹50,000/yr",
              deadline: "31 Dec 2026",
              tag: "AICTE",
            },
          ].map((sch, i) => (
            <motion.div
              key={sch.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="card"
              style={{
                marginBottom: "8px", display: "flex",
                justifyContent: "space-between", alignItems: "center",
                padding: "14px 16px",
              }}
            >
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: "13px", fontWeight: 600, marginBottom: "4px" }}>
                  {sch.name}
                </p>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <span className="badge badge-green">{sch.amount}</span>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    Deadline: {sch.deadline}
                  </span>
                </div>
              </div>
              <span className="badge badge-cyan">{sch.tag}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <Navbar active="dashboard" />
    </div>
  );
}
