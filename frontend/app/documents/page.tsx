"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

interface Doc {
  id: string;
  name: string;
  type: string;
  size_kb: number;
  uploaded_at: string;
  preview?: string;
  status: "uploaded" | "processing" | "resized";
}

const DOC_TYPES = [
  { type: "photo", label: "Passport Photo", icon: "📸", sizeHint: "20-50 KB, JPEG" },
  { type: "signature", label: "Signature", icon: "✍️", sizeHint: "10-20 KB, JPEG" },
  { type: "aadhaar", label: "Aadhaar Card", icon: "🪪", sizeHint: "PDF or Image" },
  { type: "marksheet_10", label: "10th Marksheet", icon: "📄", sizeHint: "PDF or Image" },
  { type: "marksheet_12", label: "12th Marksheet", icon: "📄", sizeHint: "PDF or Image" },
  { type: "income_cert", label: "Income Certificate", icon: "📑", sizeHint: "PDF or Image" },
  { type: "caste_cert", label: "Caste Certificate", icon: "📑", sizeHint: "PDF or Image" },
  { type: "domicile", label: "Domicile Certificate", icon: "📑", sizeHint: "PDF or Image" },
  { type: "bank_passbook", label: "Bank Passbook", icon: "🏦", sizeHint: "PDF or Image" },
  { type: "other", label: "Other Document", icon: "📎", sizeHint: "Any format" },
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
          <span style={{ fontSize: "20px", filter: item.id === "documents" ? "none" : "grayscale(0.8) opacity(0.5)" }}>{item.icon}</span>
          <span style={{ fontSize: "10px", fontWeight: item.id === "documents" ? 700 : 400, color: item.id === "documents" ? "var(--accent-cyan)" : "var(--text-muted)" }}>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Doc[]>([]);
  const [resizeMode, setResizeMode] = useState(false);
  const [resizeResult, setResizeResult] = useState<{ original: number; resized: number; preview: string } | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [targetKb, setTargetKb] = useState(50);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const newDoc: Doc = {
        id: Date.now().toString(),
        name: file.name,
        type: selectedType || "other",
        size_kb: Math.round(file.size / 1024),
        uploaded_at: new Date().toLocaleDateString("en-IN"),
        preview: file.type.startsWith("image/") ? reader.result as string : undefined,
        status: "uploaded",
      };
      setDocuments((prev) => [...prev, newDoc]);
      setSelectedType(null);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handlePhotoResize = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const originalKb = Math.round(file.size / 1024);

    // Client-side resize using canvas
    const img = new Image();
    const reader = new FileReader();

    reader.onload = () => {
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;

        // Scale down
        const maxDim = 300;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, width, height);

        // Binary search on quality to hit target
        let lo = 0.1, hi = 0.95;
        let bestDataUrl = canvas.toDataURL("image/jpeg", 0.5);
        const targetBytes = targetKb * 1024;

        for (let i = 0; i < 10; i++) {
          const mid = (lo + hi) / 2;
          const dataUrl = canvas.toDataURL("image/jpeg", mid);
          const size = Math.round((dataUrl.length - "data:image/jpeg;base64,".length) * 0.75);

          if (size <= targetBytes) {
            bestDataUrl = dataUrl;
            lo = mid;
          } else {
            hi = mid;
          }
        }

        const finalSize = Math.round((bestDataUrl.length - "data:image/jpeg;base64,".length) * 0.75 / 1024);
        setResizeResult({ original: originalKb, resized: finalSize, preview: bestDataUrl });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const uploadedTypes = new Set(documents.map((d) => d.type));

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
          <h1 style={{ fontSize: "17px", fontWeight: 800 }}>📁 Document Vault</h1>
          <p style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
            Secure encrypted storage — upload once, use everywhere
          </p>
        </div>
        <span className="badge badge-green">{documents.length} uploaded</span>
      </div>

      <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: "16px" }}>
        {/* Photo Resize Tool */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
          style={{
            background: "linear-gradient(135deg, rgba(168,85,247,0.08), rgba(0,194,255,0.05))",
            border: "1px solid rgba(168,85,247,0.2)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
            <span style={{ fontSize: "28px" }}>📸</span>
            <div>
              <p style={{ fontSize: "14px", fontWeight: 700 }}>Photo Resize Tool</p>
              <p style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
                Any photo → exact KB requirement (20KB, 50KB, etc.)
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
            {[20, 50, 100].map((kb) => (
              <button
                key={kb}
                onClick={() => setTargetKb(kb)}
                style={{
                  padding: "6px 14px", borderRadius: "var(--radius-full)",
                  background: targetKb === kb ? "rgba(168,85,247,0.2)" : "var(--bg-card)",
                  border: `1px solid ${targetKb === kb ? "var(--accent-purple)" : "var(--border-default)"}`,
                  color: targetKb === kb ? "var(--accent-purple)" : "var(--text-muted)",
                  fontSize: "12px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                }}
              >
                {kb}KB
              </button>
            ))}
          </div>

          <label style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            gap: "6px", padding: "10px", borderRadius: "var(--radius-md)",
            border: "1px dashed var(--accent-purple)", cursor: "pointer",
            fontSize: "13px", color: "var(--accent-purple)", fontWeight: 600,
          }}>
            📤 Upload Photo to Resize
            <input type="file" accept="image/*" onChange={handlePhotoResize} style={{ display: "none" }} />
          </label>

          {/* Resize Result */}
          <AnimatePresence>
            {resizeResult && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                style={{ marginTop: "12px" }}
              >
                <div style={{
                  display: "flex", gap: "12px", alignItems: "center",
                  padding: "10px", background: "var(--bg-card)",
                  borderRadius: "var(--radius-md)",
                }}>
                  <img
                    src={resizeResult.preview}
                    alt="Resized photo"
                    style={{ width: 60, height: 75, objectFit: "cover", borderRadius: "var(--radius-sm)" }}
                  />
                  <div>
                    <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                      Original: <strong style={{ color: "var(--accent-red)" }}>{resizeResult.original}KB</strong>
                    </p>
                    <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                      Resized: <strong style={{ color: "var(--accent-green)" }}>{resizeResult.resized}KB ✅</strong>
                    </p>
                    <a
                      href={resizeResult.preview}
                      download={`photo_${targetKb}kb.jpg`}
                      className="badge badge-green"
                      style={{ marginTop: "6px", textDecoration: "none", display: "inline-block" }}
                    >
                      📥 Download
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Document Types Grid */}
        <div>
          <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "10px" }}>
            Required Documents
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {DOC_TYPES.map((dt) => {
              const isUploaded = uploadedTypes.has(dt.type);
              const doc = documents.find((d) => d.type === dt.type);

              return (
                <motion.div
                  key={dt.type}
                  whileTap={{ scale: 0.98 }}
                  className="card"
                  style={{
                    padding: "14px 16px", display: "flex",
                    alignItems: "center", gap: "12px",
                    cursor: "pointer",
                    background: isUploaded ? "rgba(0,229,160,0.04)" : "var(--bg-secondary)",
                    borderColor: isUploaded ? "rgba(0,229,160,0.2)" : "var(--border-default)",
                  }}
                  onClick={() => {
                    if (!isUploaded) {
                      setSelectedType(dt.type);
                      fileInputRef.current?.click();
                    }
                  }}
                >
                  <span style={{ fontSize: "24px" }}>{dt.icon}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: "13px", fontWeight: 600 }}>{dt.label}</p>
                    <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                      {isUploaded ? `${doc?.size_kb}KB • ${doc?.uploaded_at}` : dt.sizeHint}
                    </p>
                  </div>
                  {isUploaded ? (
                    <span className="badge badge-green">✓ Uploaded</span>
                  ) : (
                    <span style={{
                      padding: "6px 12px", borderRadius: "var(--radius-full)",
                      background: "rgba(0,194,255,0.1)",
                      border: "1px solid rgba(0,194,255,0.2)",
                      fontSize: "11px", color: "var(--accent-cyan)", fontWeight: 600,
                    }}>
                      Upload
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf"
          onChange={handleUpload}
          style={{ display: "none" }}
        />
      </div>

      <Navbar />
    </div>
  );
}
