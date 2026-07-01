-- ════════════════════════════════════════
-- AutoApply AI — Complete Database Schema
-- Run in Supabase SQL Editor or psql
-- ════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ═══ USERS ═══
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone VARCHAR(10) UNIQUE NOT NULL,
  email VARCHAR(255),
  language VARCHAR(5) DEFAULT 'hi',
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_active TIMESTAMPTZ DEFAULT NOW()
);

-- ═══ PROFILES ═══
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,

  -- Identity
  full_name VARCHAR(100),
  full_name_hindi VARCHAR(100),
  dob DATE,
  gender VARCHAR(10),
  category VARCHAR(20),
  religion VARCHAR(50),
  nationality VARCHAR(50) DEFAULT 'Indian',

  -- Family
  father_name VARCHAR(100),
  mother_name VARCHAR(100),
  guardian_name VARCHAR(100),
  father_occupation VARCHAR(100),
  annual_income INTEGER,

  -- Contact
  phone VARCHAR(10),
  email VARCHAR(255),
  aadhaar_last4 VARCHAR(4),

  -- Address
  address_line1 TEXT,
  address_line2 TEXT,
  village_town VARCHAR(100),
  district VARCHAR(100),
  state VARCHAR(50),
  pincode VARCHAR(6),
  domicile_state VARCHAR(50),

  -- Bank
  bank_name VARCHAR(100),
  account_last4 VARCHAR(4),
  ifsc_code VARCHAR(11),
  bank_branch VARCHAR(100),

  completion_percent INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ═══ EDUCATION ═══
CREATE TABLE IF NOT EXISTS education (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  level VARCHAR(20) NOT NULL,
  board_university VARCHAR(200),
  institution_name VARCHAR(300),
  year_of_passing INTEGER,
  percentage DECIMAL(5,2),
  marks_obtained INTEGER,
  total_marks INTEGER,
  roll_number VARCHAR(50),
  stream VARCHAR(50),
  is_current BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ═══ DOCUMENTS ═══
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  doc_type VARCHAR(50) NOT NULL,
  file_key VARCHAR(500) NOT NULL,
  file_size_kb INTEGER,
  mime_type VARCHAR(50),
  width_px INTEGER,
  height_px INTEGER,
  source VARCHAR(20) DEFAULT 'upload',
  extracted_data JSONB,
  is_verified BOOLEAN DEFAULT FALSE,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- ═══ AGENT SESSIONS ═══
CREATE TABLE IF NOT EXISTS agent_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  form_url TEXT NOT NULL,
  form_title VARCHAR(300),
  source VARCHAR(20) DEFAULT 'web',
  status VARCHAR(20) DEFAULT 'processing',
  fields_detected INTEGER DEFAULT 0,
  fields_filled INTEGER DEFAULT 0,
  fill_percentage INTEGER DEFAULT 0,
  filled_fields JSONB,
  unfilled_fields JSONB,
  screenshot_key VARCHAR(500),
  review_token VARCHAR(64) UNIQUE,
  review_expires_at TIMESTAMPTZ,
  user_reviewed BOOLEAN DEFAULT FALSE,
  submitted_at TIMESTAMPTZ,
  notes TEXT,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  processing_time_ms INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ═══ SCHOLARSHIPS ═══
CREATE TABLE IF NOT EXISTS scholarships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(400) NOT NULL,
  name_hindi VARCHAR(400),
  provider VARCHAR(200),
  portal_url TEXT,
  apply_url TEXT,
  amount_per_year INTEGER,
  amount_note TEXT,
  category_eligibility TEXT[] DEFAULT '{}',
  min_percentage DECIMAL(5,2),
  max_income INTEGER,
  applicable_states TEXT[] DEFAULT '{}',
  applicable_courses TEXT[] DEFAULT '{}',
  applicable_levels TEXT[] DEFAULT '{}',
  min_age INTEGER,
  max_age INTEGER,
  deadline DATE,
  is_recurring BOOLEAN DEFAULT TRUE,
  is_central_govt BOOLEAN DEFAULT FALSE,
  is_state_govt BOOLEAN DEFAULT FALSE,
  is_private BOOLEAN DEFAULT FALSE,
  tags TEXT[] DEFAULT '{}',
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ═══ APPLICATIONS ═══
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  scholarship_id UUID REFERENCES scholarships(id),
  agent_session_id UUID REFERENCES agent_sessions(id),
  status VARCHAR(30) DEFAULT 'draft',
  form_url TEXT,
  submitted_at TIMESTAMPTZ,
  result_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ═══ INDEXES ═══
CREATE INDEX IF NOT EXISTS idx_profiles_user ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_education_user ON education(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_user ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON agent_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON agent_sessions(status);
CREATE INDEX IF NOT EXISTS idx_applications_user ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_scholarships_deadline ON scholarships(deadline);

-- ═══ ROW LEVEL SECURITY ═══
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE education ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
