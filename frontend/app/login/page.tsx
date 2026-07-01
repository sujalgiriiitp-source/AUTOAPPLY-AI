"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Step = "phone" | "otp" | "success";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown timer for resend OTP
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendOTP = async () => {
    if (phone.length !== 10) {
      setError("10 digit mobile number daalo");
      return;
    }
    setLoading(true);
    setError("");

    // Demo mode: skip actual OTP
    await new Promise((r) => setTimeout(r, 1200));
    setStep("otp");
    setCountdown(30);
    setLoading(false);
    setTimeout(() => otpRefs.current[0]?.focus(), 300);
  };

  const handleOTPChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-advance
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    // Auto-verify when complete
    if (newOtp.every((d) => d) && newOtp.join("").length === 6) {
      handleVerifyOTP(newOtp.join(""));
    }
  };

  const handleOTPKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOTP = async (otpStr?: string) => {
    setLoading(true);
    setError("");

    // Demo mode: accept any 6-digit OTP
    await new Promise((r) => setTimeout(r, 1000));

    // Store demo token
    localStorage.setItem("token", "demo-jwt-token-" + Date.now());
    localStorage.setItem("phone", phone);
    localStorage.setItem("isLoggedIn", "true");

    setStep("success");
    setLoading(false);

    // Redirect after success animation
    setTimeout(() => router.push("/dashboard"), 1500);
  };

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg-primary)",
      display: "flex", flexDirection: "column",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", gap: "10px",
        padding: "16px 20px",
      }}>
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "24px" }}>🤖</span>
          <span style={{ fontWeight: 800, fontSize: "18px" }} className="gradient-text">
            AutoApply AI
          </span>
        </Link>
      </div>

      {/* Main Content */}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        justifyContent: "center", padding: "20px",
        maxWidth: "400px", margin: "0 auto", width: "100%",
      }}>
        <AnimatePresence mode="wait">
          {step === "phone" && (
            <motion.div
              key="phone"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{ display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <div>
                <h1 style={{
                  fontSize: "26px", fontWeight: 800, marginBottom: "6px",
                }}>
                  Welcome Back 👋
                </h1>
                <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
                  Apna mobile number daalo — OTP se login hoga
                </p>
              </div>

              <div>
                <label style={{
                  fontSize: "12px", fontWeight: 600,
                  color: "var(--text-secondary)", marginBottom: "6px",
                  display: "block",
                }}>
                  Mobile Number
                </label>
                <div style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  background: "var(--bg-card)", border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-md)", padding: "4px",
                }}>
                  <span style={{
                    padding: "8px 10px", fontSize: "14px",
                    color: "var(--text-secondary)", fontWeight: 600,
                    borderRight: "1px solid var(--border-default)",
                  }}>
                    🇮🇳 +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value.replace(/\D/g, ""));
                      setError("");
                    }}
                    placeholder="9876543210"
                    style={{
                      flex: 1, background: "transparent", border: "none",
                      outline: "none", color: "var(--text-primary)",
                      fontSize: "16px", padding: "8px", fontFamily: "inherit",
                      letterSpacing: "1px",
                    }}
                    autoFocus
                  />
                </div>
                {error && (
                  <p style={{ fontSize: "12px", color: "var(--accent-red)", marginTop: "6px" }}>
                    {error}
                  </p>
                )}
              </div>

              <button
                onClick={handleSendOTP}
                disabled={phone.length !== 10 || loading}
                className="btn-primary"
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
              >
                {loading ? (
                  <span className="spinner" style={{ width: 20, height: 20 }} />
                ) : (
                  <>📲 OTP Bhejo</>
                )}
              </button>

              <p style={{
                fontSize: "11px", color: "var(--text-muted)", textAlign: "center",
                lineHeight: 1.5,
              }}>
                By continuing, you agree to our Terms of Service & Privacy Policy
              </p>
            </motion.div>
          )}

          {step === "otp" && (
            <motion.div
              key="otp"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            >
              <div>
                <h2 style={{
                  fontSize: "22px", fontWeight: 800, marginBottom: "6px",
                }}>
                  OTP Verify Karo 🔐
                </h2>
                <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
                  +91 {phone} pe 6-digit code bheja hai
                </p>
              </div>

              {/* OTP Input Boxes */}
              <div style={{
                display: "flex", gap: "8px", justifyContent: "center",
              }}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { otpRefs.current[i] = el; }}
                    type="tel"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOTPChange(i, e.target.value)}
                    onKeyDown={(e) => handleOTPKeyDown(i, e)}
                    style={{
                      width: "48px", height: "56px", textAlign: "center",
                      fontSize: "22px", fontWeight: 700,
                      background: digit ? "rgba(0, 194, 255, 0.08)" : "var(--bg-card)",
                      border: `2px solid ${digit ? "var(--accent-cyan)" : "var(--border-default)"}`,
                      borderRadius: "var(--radius-md)", color: "var(--text-primary)",
                      outline: "none", fontFamily: "inherit",
                      transition: "all 0.2s",
                    }}
                  />
                ))}
              </div>

              {error && (
                <p style={{ fontSize: "12px", color: "var(--accent-red)", textAlign: "center" }}>
                  {error}
                </p>
              )}

              <button
                onClick={() => handleVerifyOTP()}
                disabled={otp.some((d) => !d) || loading}
                className="btn-primary"
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
              >
                {loading ? (
                  <span className="spinner" style={{ width: 20, height: 20 }} />
                ) : (
                  <>✅ Verify Karo</>
                )}
              </button>

              <div style={{
                display: "flex", justifyContent: "space-between",
                fontSize: "13px",
              }}>
                <button
                  onClick={() => setStep("phone")}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    color: "var(--text-secondary)", fontFamily: "inherit",
                  }}
                >
                  ← Change Number
                </button>
                <button
                  onClick={() => {
                    if (countdown <= 0) {
                      setCountdown(30);
                      // Re-send OTP
                    }
                  }}
                  disabled={countdown > 0}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    color: countdown > 0 ? "var(--text-muted)" : "var(--accent-cyan)",
                    fontFamily: "inherit",
                  }}
                >
                  {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
                </button>
              </div>
            </motion.div>
          )}

          {step === "success" && (
            <motion.div
              key="success"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{
                display: "flex", flexDirection: "column",
                alignItems: "center", gap: "16px", textAlign: "center",
              }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                style={{
                  width: "80px", height: "80px", borderRadius: "50%",
                  background: "rgba(0, 229, 160, 0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "40px",
                }}
              >
                ✅
              </motion.div>
              <h2 style={{ fontSize: "22px", fontWeight: 800 }}>
                Login Successful!
              </h2>
              <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
                Dashboard pe redirect ho raha hai...
              </p>
              <div className="spinner" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
