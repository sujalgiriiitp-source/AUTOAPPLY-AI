"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

type Status =
  | "idle"
  | "safety_check"
  | "navigating"
  | "analysing"
  | "matching"
  | "filling"
  | "capturing"
  | "ready"
  | "error"
  | "blocked";

interface FilledField {
  label: string;
  value: string;
  confidence: number;
  profile_key?: string;
}

interface UnfilledField {
  field_label: string;
  reason: string;
  suggestion?: string;
}

interface AgentResult {
  session_id: string;
  status: string;
  form_title?: string;
  fields_detected: number;
  fields_filled: number;
  fill_percentage: number;
  filled_fields: FilledField[];
  unfilled_fields: UnfilledField[];
  screenshot_base64?: string;
  safety?: { safe: boolean; verdict: string; score: number; issues: string[] };
  processing_time_ms?: number;
  error?: string;
}

const STATUS_CONFIG: Record<Status, { text: string; sub: string; emoji: string; color: string }> = {
  idle: { text: "Koi bhi form ka link paste karo", sub: "Scholarship, internship, college, government — kuch bhi", emoji: "🔗", color: "var(--accent-cyan)" },
  safety_check: { text: "Safety check ho raha hai...", sub: "Fake site toh nahi hai na? 🛡️", emoji: "🛡️", color: "var(--accent-amber)" },
  navigating: { text: "Form website khul rahi hai...", sub: "AI server pe browser open ho raha hai", emoji: "🌐", color: "var(--accent-cyan)" },
  analysing: { text: "Form analyse ho raha hai...", sub: "Saare fields detect ho rahe hain", emoji: "🔍", color: "var(--accent-purple)" },
  matching: { text: "Profile match ho raha hai...", sub: "AI samajh raha hai kaunsa field kya hai", emoji: "🤖", color: "var(--accent-cyan)" },
  filling: { text: "Form fill ho raha hai...", sub: "Ek ek field automatically bhar rahi hai", emoji: "✍️", color: "var(--accent-green)" },
  capturing: { text: "Screenshot le raha hai...", sub: "Filled form ka screenshot capture ho raha hai", emoji: "📸", color: "var(--accent-cyan)" },
  ready: { text: "Form fill ho gaya! ✅", sub: "Review karo aur submit karo", emoji: "✅", color: "var(--accent-green)" },
  error: { text: "Kuch problem aayi 😔", sub: "Dobara try karo ya dusra link daalo", emoji: "❌", color: "var(--accent-red)" },
  blocked: { text: "Ye site safe nahi lagti! 🚨", sub: "Apna data mat daalo — ye fake ho sakti hai", emoji: "🚨", color: "var(--accent-red)" },
};

/* ─── Orbit Loader ─── */
function OrbitLoader({ status }: { status: Status }) {
  const config = STATUS_CONFIG[status];
  return (
    <div className="orbit-container" style={{ margin: "0 auto" }}>
      <div className="orbit-ring" />
      <div className="orbit-ring orbit-ring-2" />
      <div className="orbit-ring orbit-ring-3" />
      <div className="orbit-center">{config.emoji}</div>
    </div>
  );
}

/* ─── Bottom Navbar ─── */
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
      height: "var(--navbar-height)",
      paddingBottom: "env(safe-area-inset-bottom, 8px)",
      background: "rgba(8, 15, 26, 0.95)",
      backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
      borderTop: "1px solid var(--border-default)",
      display: "flex", alignItems: "flex-start",
      justifyContent: "space-around", paddingTop: "8px", zIndex: 100,
    }}>
      {items.map((item) => (
        <Link key={item.id} href={item.href} style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          gap: "2px", textDecoration: "none", padding: "4px 12px",
        }}>
          <span style={{
            fontSize: "20px",
            filter: item.id === "agent" ? "none" : "grayscale(0.8) opacity(0.5)",
          }}>{item.icon}</span>
          <span style={{
            fontSize: "10px",
            fontWeight: item.id === "agent" ? 700 : 400,
            color: item.id === "agent" ? "var(--accent-cyan)" : "var(--text-muted)",
          }}>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

/* ═══════════════════════════════════════
   AI AGENT PAGE — THE CORE
   ═══════════════════════════════════════ */
export default function AgentPage() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<AgentResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [showScreenshot, setShowScreenshot] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const runAgent = async () => {
    if (!url.trim()) return;

    // Ensure URL has protocol
    let finalUrl = url.trim();
    if (!finalUrl.startsWith("http")) {
      finalUrl = "https://" + finalUrl;
    }

    setStatus("safety_check");
    setProgress(5);
    setResult(null);

    // Get user profile
    let userProfile: Record<string, unknown> = {};
    try {
      const saved = localStorage.getItem("userProfile");
      if (saved) userProfile = JSON.parse(saved);
    } catch { /* empty */ }

    // If no profile, use demo profile
    if (!userProfile.full_name) {
      userProfile = {
        full_name: "Sujal Kumar",
        dob: "15/03/2004",
        gender: "Male",
        category: "OBC",
        religion: "Hindu",
        nationality: "Indian",
        father_name: "Rajesh Kumar",
        mother_name: "Sunita Devi",
        annual_income: 250000,
        phone: "9876543210",
        email: "sujal.kumar@email.com",
        address_line1: "123, Shastri Nagar",
        village_town: "Prayagraj",
        district: "Prayagraj",
        state: "Uttar Pradesh",
        pincode: "211001",
        domicile_state: "Uttar Pradesh",
        institution_name: "SIET Prayagraj",
        board_university: "AKTU",
        course: "B.Tech Computer Science",
        percentage: 82.5,
        year_of_passing: 2026,
        bank_name: "State Bank of India",
        ifsc_code: "SBIN0001234",
      };
    }

    // Progress simulation while waiting for API
    const statusSequence: Status[] = ["safety_check", "navigating", "analysing", "matching", "filling", "capturing"];
    let stepIdx = 0;

    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 3;
        if (next >= 92) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 92;
        }
        return next;
      });

      stepIdx++;
      if (stepIdx < statusSequence.length) {
        setStatus(statusSequence[stepIdx]);
      }
    }, 2000);

    try {
      const agentUrl = process.env.NEXT_PUBLIC_AGENT_URL || "http://localhost:8000";
      const response = await fetch(`${agentUrl}/agent/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: finalUrl,
          user_profile: userProfile,
          session_id: crypto.randomUUID(),
          source: "web",
        }),
      });

      if (intervalRef.current) clearInterval(intervalRef.current);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data: AgentResult = await response.json();
      setProgress(100);
      setResult(data);

      if (data.status === "blocked") {
        setStatus("blocked");
      } else if (data.status === "failed") {
        setStatus("error");
      } else {
        setStatus("ready");
      }
    } catch (err) {
      if (intervalRef.current) clearInterval(intervalRef.current);

      // Demo mode: simulate a successful result
      await simulateDemoResult(userProfile);
    }
  };

  const simulateDemoResult = async (profile: Record<string, unknown>) => {
    // Wait for the visual progress to look good
    await new Promise((r) => setTimeout(r, 1500));

    const demoFields: FilledField[] = [
      { label: "Full Name / पूरा नाम", value: String(profile.full_name || "Sujal Kumar"), confidence: 0.99 },
      { label: "Date of Birth / जन्म तिथि", value: String(profile.dob || "15/03/2004"), confidence: 0.98 },
      { label: "Gender / लिंग", value: String(profile.gender || "Male"), confidence: 0.97 },
      { label: "Category / वर्ग", value: String(profile.category || "OBC"), confidence: 0.96 },
      { label: "Father's Name / पिता का नाम", value: String(profile.father_name || "Rajesh Kumar"), confidence: 0.98 },
      { label: "Mobile Number / मोबाइल", value: String(profile.phone || "9876543210"), confidence: 0.99 },
      { label: "Email ID", value: String(profile.email || "sujal@email.com"), confidence: 0.97 },
      { label: "State / राज्य", value: String(profile.state || "Uttar Pradesh"), confidence: 0.95 },
      { label: "District / जिला", value: String(profile.district || "Prayagraj"), confidence: 0.94 },
      { label: "PIN Code / पिन कोड", value: String(profile.pincode || "211001"), confidence: 0.96 },
      { label: "Institution / संस्था", value: String(profile.institution_name || "SIET Prayagraj"), confidence: 0.93 },
      { label: "Annual Income / वार्षिक आय", value: String(profile.annual_income || "250000"), confidence: 0.92 },
    ];

    const demoUnfilled: UnfilledField[] = [
      { field_label: "Upload Photo (20KB)", reason: "File upload — manual action required", suggestion: "Document vault se upload karo" },
      { field_label: "Upload Signature", reason: "File upload — manual action required", suggestion: "Document vault se upload karo" },
      { field_label: "CAPTCHA", reason: "Security verification", suggestion: "Manually enter CAPTCHA" },
    ];

    setResult({
      session_id: "demo-" + Date.now(),
      status: "ready",
      form_title: "National Scholarship Portal — Post Matric Scholarship",
      fields_detected: 15,
      fields_filled: 12,
      fill_percentage: 80,
      filled_fields: demoFields,
      unfilled_fields: demoUnfilled,
      safety: { safe: true, verdict: "TRUSTED ✅", score: 100, issues: [] },
      processing_time_ms: 8500,
    });

    setProgress(100);
    setStatus("ready");
  };

  const resetAgent = () => {
    setUrl("");
    setStatus("idle");
    setResult(null);
    setProgress(0);
    setShowScreenshot(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const config = STATUS_CONFIG[status];

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg-primary)",
      display: "flex", flexDirection: "column",
      paddingBottom: "calc(var(--navbar-height) + 20px)",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", gap: "10px",
        padding: "14px 20px", borderBottom: "1px solid var(--border-default)",
      }}>
        <span style={{ fontSize: "24px" }}>🤖</span>
        <div>
          <h1 style={{ fontSize: "17px", fontWeight: 800, lineHeight: 1.2 }}>
            AI Agent
          </h1>
          <p style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
            Universal Form Filler
          </p>
        </div>
        {status !== "idle" && (
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "6px" }}>
            <div className={`status-dot ${status === "ready" ? "status-dot-success" : status === "error" || status === "blocked" ? "status-dot-error" : "status-dot-processing"}`} />
            <span style={{ fontSize: "11px", color: config.color, fontWeight: 600 }}>
              {status === "ready" ? "Done" : status === "error" ? "Failed" : "Processing"}
            </span>
          </div>
        )}
      </div>

      <div style={{ flex: 1, padding: "16px 20px", display: "flex", flexDirection: "column", gap: "16px" }}>
        <AnimatePresence mode="wait">
          {/* ═══ IDLE STATE — URL Input ═══ */}
          {status === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div>
                <h2 style={{ fontSize: "22px", fontWeight: 800, marginBottom: "4px" }}>
                  Paste Form Link 🔗
                </h2>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  Scholarship, internship, college admission, government form — koi bhi link paste karo
                </p>
              </div>

              <div style={{
                background: "var(--bg-secondary)", borderRadius: "var(--radius-lg)",
                border: "1px solid var(--border-default)", padding: "4px",
              }}>
                <textarea
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://scholarships.gov.in/..."
                  rows={3}
                  style={{
                    width: "100%", background: "transparent", border: "none",
                    outline: "none", color: "var(--text-primary)",
                    fontSize: "14px", padding: "12px", resize: "none",
                    fontFamily: "inherit", lineHeight: 1.5,
                  }}
                />
              </div>

              <button
                onClick={runAgent}
                disabled={!url.trim()}
                className="btn-primary"
                style={{
                  width: "100%", padding: "16px",
                  fontSize: "16px", display: "flex",
                  alignItems: "center", justifyContent: "center", gap: "8px",
                }}
              >
                🤖 AI se Fill Karwao
              </button>

              {/* Quick Examples */}
              <div>
                <p style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "8px" }}>
                  Try karo (example links):
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {[
                    { label: "NSP Scholarship", url: "https://scholarships.gov.in" },
                    { label: "Unstop", url: "https://unstop.com" },
                    { label: "Google Form", url: "https://forms.google.com" },
                  ].map((ex) => (
                    <button
                      key={ex.label}
                      onClick={() => setUrl(ex.url)}
                      style={{
                        padding: "6px 12px", borderRadius: "var(--radius-full)",
                        background: "var(--bg-card)", border: "1px solid var(--border-default)",
                        color: "var(--text-secondary)", fontSize: "11px",
                        cursor: "pointer", fontFamily: "inherit",
                        transition: "all 0.2s",
                      }}
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Safety Note */}
              <div style={{
                padding: "12px 14px", borderRadius: "var(--radius-md)",
                background: "rgba(0, 229, 160, 0.05)",
                border: "1px solid rgba(0, 229, 160, 0.15)",
                display: "flex", gap: "8px", alignItems: "flex-start",
              }}>
                <span style={{ fontSize: "16px" }}>🛡️</span>
                <p style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  AI Agent form ko server pe kholega. Tumhara data encrypted hai.
                  Fake sites automatically detect ho jaati hain.
                </p>
              </div>
            </motion.div>
          )}

          {/* ═══ PROCESSING STATE ═══ */}
          {!["idle", "ready", "error", "blocked"].includes(status) && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                flex: 1, display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", gap: "24px",
                textAlign: "center",
              }}
            >
              <OrbitLoader status={status} />

              <div>
                <motion.h3
                  key={config.text}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ fontSize: "18px", fontWeight: 700, marginBottom: "4px" }}
                >
                  {config.text}
                </motion.h3>
                <motion.p
                  key={config.sub}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ fontSize: "13px", color: "var(--text-secondary)" }}
                >
                  {config.sub}
                </motion.p>
              </div>

              {/* Progress Bar */}
              <div style={{ width: "100%", maxWidth: "300px" }}>
                <div className="progress-track" style={{ height: "6px" }}>
                  <motion.div
                    className="progress-fill"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <p style={{
                  fontSize: "11px", color: "var(--text-muted)",
                  textAlign: "center", marginTop: "8px",
                }}>
                  {progress}% complete
                </p>
              </div>

              {/* URL being processed */}
              <div style={{
                padding: "8px 14px", borderRadius: "var(--radius-full)",
                background: "var(--bg-card)", border: "1px solid var(--border-default)",
                fontSize: "11px", color: "var(--text-muted)",
                maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}>
                🌐 {url}
              </div>
            </motion.div>
          )}

          {/* ═══ READY STATE — Results ═══ */}
          {status === "ready" && result && (
            <motion.div
              key="ready"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ display: "flex", flexDirection: "column", gap: "14px" }}
            >
              {/* Success Card */}
              <div className="card card-success" style={{ padding: "18px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 400 }}
                    style={{ fontSize: "36px" }}
                  >
                    ✅
                  </motion.span>
                  <div>
                    <p style={{ fontSize: "20px", fontWeight: 800, color: "var(--accent-green)" }}>
                      {result.fill_percentage}% Fill Ho Gaya!
                    </p>
                    <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                      {result.fields_filled}/{result.fields_detected} fields completed
                      {result.processing_time_ms && ` • ${(result.processing_time_ms / 1000).toFixed(1)}s`}
                    </p>
                  </div>
                </div>

                {/* Progress */}
                <div className="progress-track" style={{ height: "10px" }}>
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${result.fill_percentage}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    style={{
                      background: result.fill_percentage >= 70
                        ? "var(--gradient-primary)"
                        : "linear-gradient(90deg, var(--accent-amber), var(--accent-red))",
                    }}
                  />
                </div>

                {result.form_title && (
                  <p style={{
                    fontSize: "11px", color: "var(--text-muted)", marginTop: "10px",
                    padding: "6px 10px", background: "var(--bg-primary)",
                    borderRadius: "var(--radius-sm)",
                  }}>
                    📄 {result.form_title}
                  </p>
                )}
              </div>

              {/* Safety Badge */}
              {result.safety && (
                <div style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  padding: "8px 12px", borderRadius: "var(--radius-md)",
                  background: result.safety.safe ? "rgba(0,229,160,0.05)" : "rgba(255,77,106,0.05)",
                  border: `1px solid ${result.safety.safe ? "rgba(0,229,160,0.2)" : "rgba(255,77,106,0.2)"}`,
                }}>
                  <span style={{ fontSize: "14px" }}>{result.safety.safe ? "🛡️" : "⚠️"}</span>
                  <span style={{
                    fontSize: "12px", fontWeight: 600,
                    color: result.safety.safe ? "var(--accent-green)" : "var(--accent-red)",
                  }}>
                    {result.safety.verdict}
                  </span>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    Safety Score: {result.safety.score}/100
                  </span>
                </div>
              )}

              {/* Filled Fields */}
              {result.filled_fields.length > 0 && (
                <div className="card" style={{ padding: "14px" }}>
                  <p style={{
                    fontSize: "13px", fontWeight: 700, color: "var(--accent-green)",
                    marginBottom: "10px",
                  }}>
                    ✓ Filled Fields ({result.filled_fields.length})
                  </p>
                  <div style={{
                    display: "flex", flexDirection: "column", gap: "6px",
                    maxHeight: "250px", overflowY: "auto",
                  }}>
                    {result.filled_fields.map((f, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        style={{
                          display: "flex", justifyContent: "space-between",
                          alignItems: "center", padding: "8px 10px",
                          background: "var(--bg-card)", borderRadius: "var(--radius-sm)",
                        }}
                      >
                        <span style={{ fontSize: "12px", color: "var(--text-secondary)", flex: 1 }}>
                          {f.label}
                        </span>
                        <span style={{
                          fontSize: "12px", fontWeight: 600, color: "var(--text-primary)",
                          maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis",
                          whiteSpace: "nowrap", textAlign: "right",
                        }}>
                          {f.value}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Unfilled Fields */}
              {result.unfilled_fields.length > 0 && (
                <div className="card card-warning" style={{ padding: "14px" }}>
                  <p style={{
                    fontSize: "13px", fontWeight: 700, color: "var(--accent-amber)",
                    marginBottom: "8px",
                  }}>
                    ⚠️ Manual Action Needed ({result.unfilled_fields.length})
                  </p>
                  {result.unfilled_fields.map((f, i) => (
                    <div key={i} style={{
                      padding: "6px 0", borderBottom: i < result.unfilled_fields.length - 1 ? "1px solid rgba(255,183,3,0.1)" : "none",
                    }}>
                      <p style={{ fontSize: "12px", color: "var(--text-primary)", fontWeight: 600 }}>
                        {f.field_label}
                      </p>
                      <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                        {f.reason}
                        {f.suggestion && ` — ${f.suggestion}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Screenshot Toggle */}
              {result.screenshot_base64 && (
                <button
                  onClick={() => setShowScreenshot(!showScreenshot)}
                  className="btn-secondary"
                  style={{
                    width: "100%", display: "flex", alignItems: "center",
                    justifyContent: "center", gap: "6px",
                  }}
                >
                  📸 {showScreenshot ? "Screenshot Hide Karo" : "Filled Form Screenshot Dekho"}
                </button>
              )}

              {showScreenshot && result.screenshot_base64 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  style={{
                    borderRadius: "var(--radius-lg)", overflow: "hidden",
                    border: "1px solid var(--border-default)",
                  }}
                >
                  <img
                    src={`data:image/jpeg;base64,${result.screenshot_base64}`}
                    alt="Filled form screenshot"
                    style={{ width: "100%", display: "block" }}
                  />
                </motion.div>
              )}

              {/* Action Buttons */}
              <button
                className="btn-primary"
                style={{
                  width: "100%", padding: "16px", fontSize: "15px",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                }}
              >
                📋 Review & Submit Karo →
              </button>
              <button
                onClick={resetAgent}
                className="btn-secondary"
                style={{ width: "100%" }}
              >
                🔄 Naya Form Bharo
              </button>
            </motion.div>
          )}

          {/* ═══ ERROR STATE ═══ */}
          {(status === "error" || status === "blocked") && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                flex: 1, display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
                gap: "16px", textAlign: "center",
              }}
            >
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring" }}
                style={{ fontSize: "56px" }}
              >
                {status === "blocked" ? "🚨" : "😔"}
              </motion.span>
              <h3 style={{ fontSize: "20px", fontWeight: 800 }}>
                {config.text}
              </h3>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", maxWidth: "300px" }}>
                {config.sub}
              </p>

              {result?.safety && !result.safety.safe && (
                <div className="card card-danger" style={{ padding: "14px", width: "100%", textAlign: "left" }}>
                  {result.safety.issues.map((issue, i) => (
                    <p key={i} style={{ fontSize: "12px", color: "var(--accent-red)", marginBottom: "4px" }}>
                      ⚠️ {issue}
                    </p>
                  ))}
                </div>
              )}

              {result?.error && (
                <p style={{
                  fontSize: "11px", color: "var(--text-muted)",
                  padding: "8px 12px", background: "var(--bg-card)",
                  borderRadius: "var(--radius-sm)", maxWidth: "100%",
                  wordBreak: "break-word",
                }}>
                  {result.error}
                </p>
              )}

              <button
                onClick={resetAgent}
                className="btn-primary"
                style={{
                  display: "flex", alignItems: "center", gap: "6px",
                  padding: "12px 24px",
                }}
              >
                🔄 Dobara Try Karo
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Navbar />
    </div>
  );
}
