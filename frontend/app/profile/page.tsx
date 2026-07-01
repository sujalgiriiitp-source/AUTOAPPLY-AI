"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

type ProfileData = Record<string, string | number>;

const STEPS = [
  {
    id: "personal",
    title: "Personal Details",
    subtitle: "Basic identity information",
    icon: "👤",
    fields: [
      { key: "full_name", label: "Full Name / पूरा नाम", type: "text", placeholder: "Sujal Kumar", required: true },
      { key: "full_name_hindi", label: "Name in Hindi / हिंदी में नाम", type: "text", placeholder: "सुजल कुमार" },
      { key: "dob", label: "Date of Birth / जन्म तिथि", type: "date", required: true },
      { key: "gender", label: "Gender / लिंग", type: "select", options: ["Male", "Female", "Other"], required: true },
      { key: "category", label: "Category / वर्ग", type: "select", options: ["General", "SC", "ST", "OBC", "OBC-NCL", "EWS"], required: true },
      { key: "religion", label: "Religion / धर्म", type: "select", options: ["Hindu", "Muslim", "Christian", "Sikh", "Buddhist", "Jain", "Other"] },
      { key: "nationality", label: "Nationality", type: "text", placeholder: "Indian" },
    ],
  },
  {
    id: "family",
    title: "Family Details",
    subtitle: "Parents & income info",
    icon: "👨‍👩‍👦",
    fields: [
      { key: "father_name", label: "Father's Name / पिता का नाम", type: "text", placeholder: "Rajesh Kumar", required: true },
      { key: "mother_name", label: "Mother's Name / माता का नाम", type: "text", placeholder: "Sunita Devi" },
      { key: "guardian_name", label: "Guardian Name (if different)", type: "text", placeholder: "Optional" },
      { key: "father_occupation", label: "Father's Occupation", type: "text", placeholder: "Farmer / Teacher / Business" },
      { key: "annual_income", label: "Annual Family Income (₹)", type: "number", placeholder: "250000", required: true },
    ],
  },
  {
    id: "contact",
    title: "Contact & Address",
    subtitle: "Phone, email, address",
    icon: "📍",
    fields: [
      { key: "phone", label: "Mobile Number", type: "tel", placeholder: "9876543210", required: true },
      { key: "email", label: "Email ID", type: "email", placeholder: "sujal@email.com", required: true },
      { key: "address_line1", label: "Address / पता", type: "text", placeholder: "123, Shastri Nagar" },
      { key: "village_town", label: "Village / Town / City", type: "text", placeholder: "Prayagraj" },
      { key: "district", label: "District / जिला", type: "text", placeholder: "Prayagraj", required: true },
      { key: "state", label: "State / राज्य", type: "select", options: [
        "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
        "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
        "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
        "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
        "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
        "Delhi", "Jammu & Kashmir", "Ladakh", "Chandigarh", "Puducherry",
      ], required: true },
      { key: "pincode", label: "PIN Code / पिन कोड", type: "text", placeholder: "211001", required: true },
      { key: "domicile_state", label: "Domicile State", type: "text", placeholder: "Same as state if applicable" },
    ],
  },
  {
    id: "education",
    title: "Education Details",
    subtitle: "Academic info",
    icon: "🎓",
    fields: [
      { key: "institution_name", label: "Current Institution", type: "text", placeholder: "SIET Prayagraj", required: true },
      { key: "board_university", label: "Board / University", type: "text", placeholder: "AKTU / CBSE / UP Board" },
      { key: "course", label: "Course / Programme", type: "text", placeholder: "B.Tech Computer Science" },
      { key: "education_level", label: "Current Level", type: "select", options: ["10th", "12th", "Diploma", "UG (B.Tech/BA/BSc)", "PG (M.Tech/MA/MSc)", "PhD"] },
      { key: "percentage", label: "Percentage / CGPA", type: "number", placeholder: "82.5" },
      { key: "year_of_passing", label: "Year of Passing", type: "number", placeholder: "2026" },
      { key: "roll_number", label: "Roll Number / Enrollment No.", type: "text", placeholder: "Optional" },
    ],
  },
  {
    id: "bank",
    title: "Bank Details",
    subtitle: "For scholarship disbursement",
    icon: "🏦",
    fields: [
      { key: "bank_name", label: "Bank Name", type: "text", placeholder: "State Bank of India" },
      { key: "bank_branch", label: "Branch Name", type: "text", placeholder: "Prayagraj Main Branch" },
      { key: "ifsc_code", label: "IFSC Code (11 digit)", type: "text", placeholder: "SBIN0001234" },
      { key: "bank_account_last4", label: "Account Number (last 4 digits)", type: "text", placeholder: "1234" },
    ],
  },
];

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
          <span style={{ fontSize: "20px", filter: item.id === "profile" ? "none" : "grayscale(0.8) opacity(0.5)" }}>{item.icon}</span>
          <span style={{ fontSize: "10px", fontWeight: item.id === "profile" ? 700 : 400, color: item.id === "profile" ? "var(--accent-cyan)" : "var(--text-muted)" }}>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export default function ProfilePage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [profile, setProfile] = useState<ProfileData>({});
  const [saved, setSaved] = useState(false);

  // Load saved profile
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem("userProfile");
      if (savedProfile) setProfile(JSON.parse(savedProfile));
    } catch { /* empty */ }
  }, []);

  const updateField = (key: string, value: string | number) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const saveProfile = () => {
    localStorage.setItem("userProfile", JSON.stringify(profile));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const step = STEPS[currentStep];
  const totalFields = STEPS.flatMap((s) => s.fields.filter((f) => f.required)).length;
  const filledRequired = STEPS.flatMap((s) => s.fields.filter((f) => f.required && profile[f.key])).length;
  const completionPct = Math.round((filledRequired / totalFields) * 100);

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg-primary)",
      paddingBottom: "calc(var(--navbar-height) + 20px)",
    }}>
      {/* Header */}
      <div style={{
        padding: "14px 20px", borderBottom: "1px solid var(--border-default)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div>
          <h1 style={{ fontSize: "17px", fontWeight: 800 }}>My Profile</h1>
          <p style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
            Ek baar bharo, har form me use hoga
          </p>
        </div>
        <div className="badge badge-cyan" style={{ fontSize: "12px", fontWeight: 700 }}>
          {completionPct}%
        </div>
      </div>

      {/* Step Progress */}
      <div style={{
        display: "flex", gap: "4px", padding: "12px 20px",
        overflowX: "auto",
      }}>
        {STEPS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setCurrentStep(i)}
            style={{
              flex: "0 0 auto", padding: "8px 14px",
              borderRadius: "var(--radius-full)",
              background: i === currentStep ? "rgba(0,194,255,0.12)" : "var(--bg-card)",
              border: `1px solid ${i === currentStep ? "var(--accent-cyan)" : "var(--border-default)"}`,
              color: i === currentStep ? "var(--accent-cyan)" : "var(--text-muted)",
              fontSize: "12px", fontWeight: i === currentStep ? 700 : 400,
              cursor: "pointer", fontFamily: "inherit",
              display: "flex", alignItems: "center", gap: "4px",
              whiteSpace: "nowrap", transition: "all 0.2s",
            }}
          >
            <span>{s.icon}</span> {s.title}
          </button>
        ))}
      </div>

      {/* Form Fields */}
      <div style={{ padding: "0 20px" }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            style={{ display: "flex", flexDirection: "column", gap: "14px", paddingTop: "8px" }}
          >
            <div style={{ marginBottom: "4px" }}>
              <h2 style={{ fontSize: "18px", fontWeight: 800, marginBottom: "2px" }}>
                {step.icon} {step.title}
              </h2>
              <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{step.subtitle}</p>
            </div>

            {step.fields.map((field) => (
              <div key={field.key}>
                <label style={{
                  display: "block", fontSize: "12px", fontWeight: 600,
                  color: "var(--text-secondary)", marginBottom: "4px",
                }}>
                  {field.label}
                  {field.required && <span style={{ color: "var(--accent-red)" }}> *</span>}
                </label>

                {field.type === "select" ? (
                  <select
                    value={String(profile[field.key] || "")}
                    onChange={(e) => updateField(field.key, e.target.value)}
                    className="input"
                    style={{ appearance: "none" }}
                  >
                    <option value="">Select...</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type || "text"}
                    value={String(profile[field.key] || "")}
                    onChange={(e) => updateField(field.key, field.type === "number" ? Number(e.target.value) : e.target.value)}
                    placeholder={field.placeholder}
                    className="input"
                  />
                )}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div style={{
          display: "flex", gap: "10px", marginTop: "20px",
          paddingBottom: "16px",
        }}>
          {currentStep > 0 && (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="btn-secondary"
              style={{ flex: 1 }}
            >
              ← Back
            </button>
          )}

          {currentStep < STEPS.length - 1 ? (
            <button
              onClick={() => {
                saveProfile();
                setCurrentStep(currentStep + 1);
              }}
              className="btn-primary"
              style={{ flex: 1 }}
            >
              Save & Next →
            </button>
          ) : (
            <button
              onClick={saveProfile}
              className="btn-primary"
              style={{
                flex: 1, display: "flex", alignItems: "center",
                justifyContent: "center", gap: "6px",
              }}
            >
              {saved ? "✅ Saved!" : "💾 Save Profile"}
            </button>
          )}
        </div>
      </div>

      <Navbar />
    </div>
  );
}
