/**
 * AutoApply AI — Scholarship Routes
 * Search, filter, and eligibility matching for scholarships
 */

import { Router, Request, Response } from "express";

export const scholarshipRouter = Router();

// Seeded scholarship data (in production: from PostgreSQL)
const SCHOLARSHIPS = [
  { id: "1", name: "Post Matric Scholarship for SC Students", provider: "Ministry of Social Justice", portal_url: "https://scholarships.gov.in", amount_per_year: 25000, amount_note: "Up to ₹25,000/yr", category_eligibility: ["SC"], min_percentage: 40, max_income: 250000, applicable_states: [], applicable_levels: ["12th", "UG", "PG"], deadline: "2026-10-31", is_central_govt: true, tags: ["NSP", "Central"] },
  { id: "2", name: "Post Matric Scholarship for OBC Students", provider: "Ministry of Social Justice", portal_url: "https://scholarships.gov.in", amount_per_year: 15000, amount_note: "Up to ₹15,000/yr", category_eligibility: ["OBC", "OBC-NCL"], min_percentage: 50, max_income: 100000, applicable_states: [], applicable_levels: ["12th", "UG", "PG"], deadline: "2026-10-31", is_central_govt: true, tags: ["NSP", "Central"] },
  { id: "3", name: "Merit-cum-Means Scholarship for Minorities", provider: "Ministry of Minority Affairs", portal_url: "https://scholarships.gov.in", amount_per_year: 20000, amount_note: "Up to ₹20,000/yr", category_eligibility: ["General", "SC", "ST", "OBC", "EWS"], min_percentage: 50, max_income: 250000, applicable_states: [], applicable_levels: ["UG", "PG"], deadline: "2026-11-30", is_central_govt: true, tags: ["NSP", "Central", "Minority"] },
  { id: "4", name: "Pragati Scholarship for Girls (AICTE)", provider: "AICTE", portal_url: "https://www.aicte-india.org", amount_per_year: 50000, amount_note: "₹50,000/yr", category_eligibility: ["General", "SC", "ST", "OBC", "EWS"], min_percentage: 45, max_income: 800000, applicable_states: [], applicable_levels: ["UG"], deadline: "2026-12-31", is_central_govt: true, tags: ["AICTE", "Girls Only"] },
  { id: "5", name: "UP Post Matric Scholarship", provider: "UP Govt", portal_url: "https://scholarship.up.gov.in", amount_per_year: 10000, amount_note: "Up to ₹10,000/yr", category_eligibility: ["SC", "ST", "OBC", "EWS"], min_percentage: 40, max_income: 200000, applicable_states: ["Uttar Pradesh"], applicable_levels: ["UG", "PG"], deadline: "2026-11-20", is_central_govt: false, tags: ["State", "UP"] },
  { id: "6", name: "Tata Capital Pankh Scholarship", provider: "Tata Capital", portal_url: "https://www.buddy4study.com", amount_per_year: 50000, amount_note: "₹50,000/yr", category_eligibility: ["General", "SC", "ST", "OBC", "EWS"], min_percentage: 60, max_income: 400000, applicable_states: [], applicable_levels: ["12th", "UG", "PG"], deadline: "2027-03-31", is_central_govt: false, tags: ["Private", "Tata"] },
  { id: "7", name: "HDFC Bank Parivartan Scholarship", provider: "HDFC Bank", portal_url: "https://www.buddy4study.com", amount_per_year: 75000, amount_note: "₹75,000/yr", category_eligibility: ["General", "SC", "ST", "OBC", "EWS"], min_percentage: 55, max_income: 800000, applicable_states: [], applicable_levels: ["UG", "PG"], deadline: "2027-02-28", is_central_govt: false, tags: ["Private", "HDFC"] },
  { id: "8", name: "Reliance Foundation Scholarship", provider: "Reliance Foundation", portal_url: "https://www.scholarships.reliancefoundation.org", amount_per_year: 200000, amount_note: "Up to ₹2,00,000/yr", category_eligibility: ["General", "SC", "ST", "OBC", "EWS"], min_percentage: 60, max_income: 0, applicable_states: [], applicable_levels: ["UG"], deadline: "2026-12-31", is_central_govt: false, tags: ["Private", "Reliance", "Merit"] },
];

// ─── Get All Scholarships ───
scholarshipRouter.get("/", (_req: Request, res: Response) => {
  return res.json({ success: true, count: SCHOLARSHIPS.length, scholarships: SCHOLARSHIPS });
});

// ─── Search Scholarships ───
scholarshipRouter.get("/search", (req: Request, res: Response) => {
  const q = String(req.query.q || "").toLowerCase();
  const filtered = SCHOLARSHIPS.filter(
    (s) => s.name.toLowerCase().includes(q) || s.provider.toLowerCase().includes(q) || s.tags.some((t) => t.toLowerCase().includes(q))
  );
  return res.json({ success: true, count: filtered.length, scholarships: filtered });
});

// ─── Get Eligible Scholarships ───
scholarshipRouter.post("/eligible", (req: Request, res: Response) => {
  const { category, annual_income, percentage, state, education_level } = req.body;

  const eligible = SCHOLARSHIPS.filter((sch) => {
    if (sch.category_eligibility.length > 0 && category && !sch.category_eligibility.includes(category)) return false;
    if (sch.max_income > 0 && annual_income && annual_income > sch.max_income) return false;
    if (sch.min_percentage > 0 && percentage && percentage < sch.min_percentage) return false;
    if (sch.applicable_states.length > 0 && state && !sch.applicable_states.includes(state)) return false;
    if (sch.applicable_levels.length > 0 && education_level && !sch.applicable_levels.includes(education_level)) return false;
    return true;
  });

  return res.json({
    success: true,
    total_scholarships: SCHOLARSHIPS.length,
    eligible_count: eligible.length,
    scholarships: eligible,
  });
});

// ─── Get Single Scholarship ───
scholarshipRouter.get("/:id", (req: Request, res: Response) => {
  const sch = SCHOLARSHIPS.find((s) => s.id === req.params.id);
  if (!sch) return res.status(404).json({ error: "Scholarship not found" });
  return res.json({ success: true, scholarship: sch });
});
