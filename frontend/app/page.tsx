"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

/* ─── Particle Background ─── */
function Particles() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="particles" />;

  return (
    <div className="particles">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="particle"
          style={{
            left: `${Math.random() * 100}%`,
            animationDuration: `${8 + Math.random() * 12}s`,
            animationDelay: `${Math.random() * 5}s`,
            width: `${2 + Math.random() * 4}px`,
            height: `${2 + Math.random() * 4}px`,
            background: i % 3 === 0
              ? "rgba(0, 194, 255, 0.3)"
              : i % 3 === 1
              ? "rgba(0, 229, 160, 0.25)"
              : "rgba(168, 85, 247, 0.2)",
          }}
        />
      ))}
    </div>
  );
}

/* ─── Stats Counter ─── */
function AnimatedCounter({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(target / 40);
    const interval = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(interval);
      } else {
        setCount(start);
      }
    }, 40);
    return () => clearInterval(interval);
  }, [target]);
  return <span>{count.toLocaleString("en-IN")}{suffix}</span>;
}

/* ─── Feature Card ─── */
function FeatureCard({
  icon, title, desc, delay,
}: {
  icon: string; title: string; desc: string; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="card"
      style={{ padding: "24px" }}
    >
      <div style={{ fontSize: "32px", marginBottom: "12px" }}>{icon}</div>
      <h3 style={{
        fontSize: "16px", fontWeight: 700, marginBottom: "6px",
        color: "var(--text-primary)",
      }}>
        {title}
      </h3>
      <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
        {desc}
      </p>
    </motion.div>
  );
}

/* ─── How It Works Step ─── */
function HowStep({
  num, title, desc, delay,
}: {
  num: number; title: string; desc: string; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}
    >
      <div style={{
        minWidth: "40px", height: "40px", borderRadius: "50%",
        background: "var(--gradient-primary)", display: "flex",
        alignItems: "center", justifyContent: "center",
        fontWeight: 800, fontSize: "16px", color: "var(--bg-primary)",
      }}>
        {num}
      </div>
      <div>
        <h4 style={{
          fontSize: "15px", fontWeight: 700, marginBottom: "4px",
          color: "var(--text-primary)",
        }}>
          {title}
        </h4>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
          {desc}
        </p>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════
   LANDING PAGE
   ═══════════════════════════════════════ */
export default function LandingPage() {
  const [taglineIdx, setTaglineIdx] = useState(0);
  const taglines = [
    "Paste any form link. Let AI handle it.",
    "₹6,000 Cr scholarships unclaimed. Not anymore.",
    "One profile. Any form. Any device.",
    "India ka pehla Universal AI Form Agent.",
  ];

  useEffect(() => {
    const interval = setInterval(
      () => setTaglineIdx((i) => (i + 1) % taglines.length),
      3500
    );
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg-primary)",
      position: "relative", overflow: "hidden",
    }}>
      <Particles />

      {/* ─── HEADER ─── */}
      <header style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "16px 20px", position: "relative", zIndex: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "24px" }}>🤖</span>
          <span style={{ fontWeight: 800, fontSize: "18px" }} className="gradient-text">
            AutoApply AI
          </span>
        </div>
        <Link href="/login" style={{
          padding: "8px 20px", borderRadius: "var(--radius-full)",
          background: "rgba(0, 194, 255, 0.1)", border: "1px solid rgba(0, 194, 255, 0.3)",
          color: "var(--accent-cyan)", fontSize: "13px", fontWeight: 600,
          textDecoration: "none", transition: "all 0.2s",
        }}>
          Login →
        </Link>
      </header>

      {/* ─── HERO ─── */}
      <section style={{
        padding: "40px 20px 60px", textAlign: "center",
        position: "relative", zIndex: 5,
      }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          {/* Badge */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "6px",
            padding: "6px 14px", borderRadius: "var(--radius-full)",
            background: "rgba(0, 229, 160, 0.1)", border: "1px solid rgba(0, 229, 160, 0.3)",
            marginBottom: "20px", fontSize: "12px", color: "var(--accent-green)",
            fontWeight: 600,
          }}>
            <span style={{
              width: "6px", height: "6px", borderRadius: "50%",
              background: "var(--accent-green)",
            }} />
            Universal AI Application Agent
          </div>

          {/* Main Title */}
          <h1 style={{
            fontSize: "clamp(28px, 7vw, 48px)", fontWeight: 900,
            lineHeight: 1.1, marginBottom: "16px", maxWidth: "600px",
            margin: "0 auto 16px",
          }}>
            Koi Bhi Form.{" "}
            <span className="gradient-text-animated">AI Bharega.</span>
          </h1>

          {/* Rotating Tagline */}
          <div style={{ height: "24px", marginBottom: "32px", overflow: "hidden" }}>
            <AnimatePresence mode="wait">
              <motion.p
                key={taglineIdx}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={{ duration: 0.4 }}
                style={{
                  fontSize: "15px", color: "var(--text-secondary)",
                  fontWeight: 400,
                }}
              >
                {taglines[taglineIdx]}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* CTA Buttons */}
          <div style={{
            display: "flex", gap: "12px", justifyContent: "center",
            flexWrap: "wrap",
          }}>
            <Link href="/dashboard" className="btn-primary" style={{
              textDecoration: "none", fontSize: "15px",
              display: "inline-flex", alignItems: "center", gap: "8px",
            }}>
              🚀 Start Karo — Free
            </Link>
            <Link href="#how-it-works" className="btn-secondary" style={{
              textDecoration: "none", display: "inline-flex",
              alignItems: "center", gap: "6px",
            }}>
              ▶ Kaise kaam karta hai?
            </Link>
          </div>
        </motion.div>

        {/* ─── Floating Demo Preview ─── */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          style={{
            margin: "48px auto 0", maxWidth: "380px", borderRadius: "var(--radius-xl)",
            overflow: "hidden", border: "1px solid var(--border-default)",
            background: "var(--bg-secondary)", boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          }}
        >
          {/* Mock browser bar */}
          <div style={{
            padding: "10px 14px", background: "var(--bg-card)",
            borderBottom: "1px solid var(--border-default)",
            display: "flex", alignItems: "center", gap: "8px",
          }}>
            <div style={{ display: "flex", gap: "5px" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#FF5F57" }} />
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#FEBC2E" }} />
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#28C840" }} />
            </div>
            <div style={{
              flex: 1, padding: "4px 10px", borderRadius: "var(--radius-sm)",
              background: "var(--bg-primary)", fontSize: "11px",
              color: "var(--text-muted)",
            }}>
              scholarships.gov.in/nsp
            </div>
          </div>
          {/* Mock form */}
          <div style={{ padding: "16px" }}>
            {["Full Name", "Date of Birth", "Category", "State", "Annual Income"].map(
              (label, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 + i * 0.4 }}
                  style={{
                    marginBottom: "10px", padding: "8px 12px",
                    borderRadius: "var(--radius-sm)",
                    border: `1px solid ${i < 4 ? "rgba(0,229,160,0.4)" : "var(--border-default)"}`,
                    background: i < 4 ? "rgba(0,229,160,0.05)" : "var(--bg-card)",
                    display: "flex", justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                    {label}
                  </span>
                  {i < 4 ? (
                    <span style={{ fontSize: "12px", color: "var(--accent-green)", fontWeight: 600 }}>
                      ✓ AI Filled
                    </span>
                  ) : (
                    <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                  )}
                </motion.div>
              )
            )}
          </div>
        </motion.div>
      </section>

      {/* ─── STATS BAR ─── */}
      <section style={{
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
        padding: "24px 20px", gap: "8px",
      }}>
        {[
          { value: 40, suffix: " Cr+", label: "Indian Students" },
          { value: 6000, suffix: " Cr", label: "Unclaimed ₹" },
          { value: 80, suffix: "%", label: "Forms Auto-Filled" },
        ].map((stat) => (
          <div key={stat.label} style={{
            textAlign: "center", padding: "16px 8px",
            borderRadius: "var(--radius-md)", background: "var(--bg-secondary)",
            border: "1px solid var(--border-default)",
          }}>
            <div style={{
              fontSize: "22px", fontWeight: 800,
            }} className="gradient-text">
              <AnimatedCounter target={stat.value} suffix={stat.suffix} />
            </div>
            <div style={{
              fontSize: "11px", color: "var(--text-muted)", marginTop: "2px",
            }}>
              {stat.label}
            </div>
          </div>
        ))}
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" style={{
        padding: "48px 20px", position: "relative", zIndex: 5,
      }}>
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          style={{
            fontSize: "22px", fontWeight: 800, marginBottom: "28px",
            textAlign: "center",
          }}
        >
          Kaise Kaam Karta Hai? 🤔
        </motion.h2>

        <div style={{
          display: "flex", flexDirection: "column", gap: "24px",
          maxWidth: "500px", margin: "0 auto",
        }}>
          <HowStep
            num={1}
            title="Profile Banao (Sirf Ek Baar)"
            desc="Apna naam, address, education, documents — sab ek jagah save karo. Dubara kabhi fill nahi karna padega."
            delay={0}
          />
          <HowStep
            num={2}
            title="Form Link Paste Karo"
            desc="Koi bhi scholarship, internship, ya government form ka link paste karo. NSP, Unstop, college — kuch bhi."
            delay={0.15}
          />
          <HowStep
            num={3}
            title="AI Agent Kaam Pe Lag Jayega"
            desc="Humara AI server pe form kholega, fields detect karega, tumhara profile match karega, aur automatically fill karega."
            delay={0.3}
          />
          <HowStep
            num={4}
            title="Review Karo, Submit Karo"
            desc="Tumhe ek review screen milega. Check karo, CAPTCHA/OTP daalo, aur submit. Bas! 🎉"
            delay={0.45}
          />
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section style={{ padding: "24px 20px 48px" }}>
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          style={{
            fontSize: "22px", fontWeight: 800, marginBottom: "24px",
            textAlign: "center",
          }}
        >
          Super Powers ⚡
        </motion.h2>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(2, 1fr)",
          gap: "12px", maxWidth: "500px", margin: "0 auto",
        }}>
          <FeatureCard
            icon="🤖"
            title="AI Agent"
            desc="LLM-powered form analysis — Hindi + English dono samajhta hai"
            delay={0}
          />
          <FeatureCard
            icon="📸"
            title="Photo Resize"
            desc="20KB, 50KB — exact size pe auto compress. No more rejections."
            delay={0.1}
          />
          <FeatureCard
            icon="🛡️"
            title="Fraud Detection"
            desc="Fake scholarship sites detect karke warn karta hai"
            delay={0.2}
          />
          <FeatureCard
            icon="🎓"
            title="Smart Match"
            desc="50+ scholarships me se tumhare eligible wale dikhata hai"
            delay={0.3}
          />
          <FeatureCard
            icon="📱"
            title="Mobile First"
            desc="Phone pe bhi poora kaam karta hai — PWA + WhatsApp bot"
            delay={0.4}
          />
          <FeatureCard
            icon="🔒"
            title="Secure Vault"
            desc="Documents encrypted store hote hain. Tumhara data safe hai."
            delay={0.5}
          />
        </div>
      </section>

      {/* ─── CTA FOOTER ─── */}
      <section style={{
        padding: "40px 20px 60px", textAlign: "center",
        position: "relative", zIndex: 5,
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            padding: "32px 24px", borderRadius: "var(--radius-xl)",
            background: "linear-gradient(135deg, rgba(0,194,255,0.08), rgba(0,229,160,0.08))",
            border: "1px solid rgba(0,194,255,0.2)",
          }}
        >
          <h3 style={{ fontSize: "20px", fontWeight: 800, marginBottom: "8px" }}>
            Ready to Save Hours? ⏰
          </h3>
          <p style={{
            fontSize: "14px", color: "var(--text-secondary)",
            marginBottom: "20px",
          }}>
            Profile banao aur pehla form AI se fill karwao — completely free.
          </p>
          <Link href="/dashboard" className="btn-primary" style={{
            textDecoration: "none", display: "inline-flex",
            alignItems: "center", gap: "8px",
          }}>
            🤖 Shuru Karo
          </Link>
        </motion.div>

        <p style={{
          fontSize: "12px", color: "var(--text-muted)", marginTop: "24px",
        }}>
          Built with ❤️ by Team HackShield | Evolothon 1.0
        </p>
      </section>
    </div>
  );
}
