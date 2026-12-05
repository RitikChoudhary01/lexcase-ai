-- ==============================================================================
-- AI-Assisted Smart Legal Case & Document Management System
-- Database Schema & Demo Seed Script for Supabase (PostgreSQL)
-- Compatible with FastAPI + SQLAlchemy backend models and React frontend
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. CLEANUP (Drop tables if re-running script)
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS summaries CASCADE;
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS hearings CASCADE;
DROP TABLE IF EXISTS cases CASCADE;
DROP TABLE IF EXISTS clients CASCADE;
DROP TABLE IF EXISTS users CASCADE;

DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS case_type CASCADE;
DROP TYPE IF EXISTS case_status CASCADE;
DROP TYPE IF EXISTS hearing_status CASCADE;

-- 3. CUSTOM ENUM TYPES
CREATE TYPE user_role AS ENUM (
    'admin',
    'lawyer',
    'client'
);

CREATE TYPE case_type AS ENUM (
    'civil',
    'criminal',
    'family',
    'corporate',
    'immigration',
    'property',
    'intellectual_property',
    'labor',
    'other'
);

CREATE TYPE case_status AS ENUM (
    'open',
    'in_progress',
    'pending',
    'closed',
    'won',
    'lost'
);

CREATE TYPE hearing_status AS ENUM (
    'scheduled',
    'completed',
    'adjourned',
    'cancelled'
);

-- 4. TABLE DEFINITIONS

-- (a) Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'lawyer',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- (b) Clients Table
CREATE TABLE clients (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(200) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    phone VARCHAR(30),
    address TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- (c) Cases Table
CREATE TABLE cases (
    id SERIAL PRIMARY KEY,
    case_number VARCHAR(60) UNIQUE NOT NULL,
    title VARCHAR(300) NOT NULL,
    description TEXT,
    case_type case_type NOT NULL DEFAULT 'civil',
    status case_status NOT NULL DEFAULT 'open',
    court_name VARCHAR(250),
    judge_name VARCHAR(150),
    filing_date TIMESTAMPTZ,
    closing_date TIMESTAMPTZ,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    lawyer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- (d) Hearings Table
CREATE TABLE hearings (
    id SERIAL PRIMARY KEY,
    title VARCHAR(250) NOT NULL,
    purpose TEXT,
    court_name VARCHAR(250),
    court_room VARCHAR(60),
    judge_name VARCHAR(150),
    hearing_date TIMESTAMPTZ NOT NULL,
    status hearing_status NOT NULL DEFAULT 'scheduled',
    notes TEXT,
    reminder_sent BOOLEAN NOT NULL DEFAULT FALSE,
    case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- (e) Documents Table
CREATE TABLE documents (
    id SERIAL PRIMARY KEY,
    original_filename VARCHAR(300) NOT NULL,
    stored_filename VARCHAR(300) NOT NULL,
    storage_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(20),
    file_size BIGINT,
    version INTEGER NOT NULL DEFAULT 1,
    description TEXT,
    tags VARCHAR(500),
    case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    uploaded_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- (f) Summaries Table (AI document summary & verification)
CREATE TABLE summaries (
    id SERIAL PRIMARY KEY,
    document_type VARCHAR(100),
    summary_text TEXT NOT NULL,
    key_points JSONB NOT NULL DEFAULT '[]'::jsonb,
    important_dates JSONB NOT NULL DEFAULT '[]'::jsonb,
    parties JSONB NOT NULL DEFAULT '[]'::jsonb,
    action_items JSONB NOT NULL DEFAULT '[]'::jsonb,
    ai_model VARCHAR(100),
    ai_generated BOOLEAN NOT NULL DEFAULT TRUE,
    human_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    verification_notes TEXT,
    document_id INTEGER UNIQUE NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- (g) Audit Logs Table
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    action VARCHAR(200) NOT NULL,
    resource_type VARCHAR(100),
    resource_id INTEGER,
    details TEXT,
    ip_address VARCHAR(50),
    user_agent VARCHAR(300),
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. INDEXES (Optimized for REST APIs, Calendar & Analytics Dashboards)
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_clients_name ON clients(full_name);

CREATE INDEX idx_cases_case_number ON cases(case_number);
CREATE INDEX idx_cases_client_id ON cases(client_id);
CREATE INDEX idx_cases_lawyer_id ON cases(lawyer_id);
CREATE INDEX idx_cases_status ON cases(status);
CREATE INDEX idx_cases_type ON cases(case_type);

CREATE INDEX idx_hearings_case_id ON hearings(case_id);
CREATE INDEX idx_hearings_date ON hearings(hearing_date);
CREATE INDEX idx_hearings_status ON hearings(status);

CREATE INDEX idx_documents_case_id ON documents(case_id);
CREATE INDEX idx_documents_uploaded_by ON documents(uploaded_by);

CREATE INDEX idx_summaries_document_id ON summaries(document_id);
CREATE INDEX idx_summaries_verified ON summaries(human_verified);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- 6. AUTOMATIC updated_at TRIGGER FUNCTION
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_modtime BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_clients_modtime BEFORE UPDATE ON clients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cases_modtime BEFORE UPDATE ON cases FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_hearings_modtime BEFORE UPDATE ON hearings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_documents_modtime BEFORE UPDATE ON documents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_summaries_modtime BEFORE UPDATE ON summaries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==============================================================================
-- 7. DEMO SEED DATA
-- Passwords:
--   admin@lawfirm.com          -> admin123
--   sarah.jenkins@lawfirm.com  -> password123
--   rajesh.sharma@lawfirm.com  -> password123
--   alex.mercer@apexcorp.com   -> password123
-- ==============================================================================

-- (a) Users
INSERT INTO users (id, full_name, email, password_hash, role, is_active, created_at)
VALUES
    (1, 'System Administrator', 'admin@lawfirm.com', '$2b$12$b98DyqP4hjoQTg/Asc7WDePOC20OVqNoQZ.0VJ7N/XyomMr3/J7HS', 'admin', TRUE, NOW() - INTERVAL '60 days'),
    (2, 'Adv. Sarah Jenkins', 'sarah.jenkins@lawfirm.com', '$2b$12$kJnr3LIMStCCquXPEth.bODppHqlFJGU4mIlrqSoA./seRW71fGRa', 'lawyer', TRUE, NOW() - INTERVAL '55 days'),
    (3, 'Adv. Rajesh Sharma', 'rajesh.sharma@lawfirm.com', '$2b$12$kJnr3LIMStCCquXPEth.bODppHqlFJGU4mIlrqSoA./seRW71fGRa', 'lawyer', TRUE, NOW() - INTERVAL '45 days'),
    (4, 'Alex Mercer', 'alex.mercer@apexcorp.com', '$2b$12$kJnr3LIMStCCquXPEth.bODppHqlFJGU4mIlrqSoA./seRW71fGRa', 'client', TRUE, NOW() - INTERVAL '30 days');

SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

-- (b) Clients
INSERT INTO clients (id, full_name, email, phone, address, notes, created_at)
VALUES
    (1, 'Apex Global Logistics Ltd.', 'legal@apexlogistics.com', '+1 (555) 234-5678', '450 Harbor Way, Suite 1200, New York, NY 10004', 'Key corporate client. Retainer contract renewed January 2026.', NOW() - INTERVAL '40 days'),
    (2, 'Elena Rostova', 'elena.rostova@gmail.com', '+1 (555) 876-5432', '742 Evergreen Terrace, Chicago, IL 60601', 'Referred by Illinois State Bar. Family estate probate & asset division.', NOW() - INTERVAL '35 days'),
    (3, 'Horizon Infrastructure Developers', 'contracts@horizoninfra.org', '+1 (555) 345-9876', '1200 Skyline Boulevard, Austin, TX 78701', 'Commercial land zoning dispute and municipal arbitration matter.', NOW() - INTERVAL '25 days'),
    (4, 'Dr. Vikram Mehta', 'vmehta@medtechlabs.io', '+1 (555) 901-2345', '88 Innovation Plaza, Cambridge, MA 02142', 'Founder of MedTech Labs. Patent infringement defence against BioCorp.', NOW() - INTERVAL '20 days');

SELECT setval('clients_id_seq', (SELECT MAX(id) FROM clients));

-- (c) Cases
INSERT INTO cases (id, case_number, title, description, case_type, status, court_name, judge_name, filing_date, closing_date, client_id, lawyer_id, created_at)
VALUES
    (
        1,
        'LC-2026-001',
        'Apex Logistics vs. TransOcean Shipping Co.',
        'Breach of maritime charter agreement and damage to cold-chain pharmaceutical cargo during transit across North Atlantic route.',
        'corporate',
        'in_progress',
        'High Court Commercial Division',
        'Hon. Justice S. Venkatesh',
        NOW() - INTERVAL '30 days',
        NULL,
        1,
        2,
        NOW() - INTERVAL '30 days'
    ),
    (
        2,
        'LC-2026-002',
        'Estate of Rostova: Probate & Asset Partition',
        'Testamentary partition of real estate parcels, investment holdings, and validation of updated codicil.',
        'family',
        'open',
        'Cook County Probate Court',
        'Hon. Judge Miriam Vance',
        NOW() - INTERVAL '15 days',
        NULL,
        2,
        3,
        NOW() - INTERVAL '15 days'
    ),
    (
        3,
        'LC-2026-003',
        'Horizon Infra vs. State Urban Development Board',
        'Judicial review of unilateral cancellation of industrial park environmental and development permit.',
        'property',
        'pending',
        'State Administrative Appellate Tribunal',
        'Hon. Justice A. K. Banerjee',
        NOW() - INTERVAL '10 days',
        NULL,
        3,
        2,
        NOW() - INTERVAL '10 days'
    ),
    (
        4,
        'LC-2026-004',
        'MedTech Labs vs. BioCorp Diagnostics Inc.',
        'Patent infringement claim regarding non-invasive spectroscopic glucose monitoring sensor (Patent US-988421).',
        'intellectual_property',
        'won',
        'US District Court for the District of Massachusetts',
        'Hon. Judge Cheryl Davis',
        NOW() - INTERVAL '120 days',
        NOW() - INTERVAL '5 days',
        4,
        3,
        NOW() - INTERVAL '120 days'
    );

SELECT setval('cases_id_seq', (SELECT MAX(id) FROM cases));

-- (d) Hearings
INSERT INTO hearings (id, title, purpose, court_name, court_room, judge_name, hearing_date, status, notes, reminder_sent, case_id, created_at)
VALUES
    (
        1,
        'Preliminary Injunction Hearing',
        'Hearing on plaintiff application to freeze escrow collateral pending cargo inspection report.',
        'High Court Commercial Division',
        'Courtroom 4B',
        'Hon. Justice S. Venkatesh',
        NOW() + INTERVAL '3 days 4 hours',
        'scheduled',
        'Prepare lead maritime surveyor witness statement before hearing date.',
        FALSE,
        1,
        NOW() - INTERVAL '10 days'
    ),
    (
        2,
        'Cross-Examination of Cargo Inspector',
        'Defense cross-examination of independent temperature log auditor.',
        'High Court Commercial Division',
        'Courtroom 4B',
        'Hon. Justice S. Venkatesh',
        NOW() + INTERVAL '17 days',
        'scheduled',
        'Review auditor calibration certificates and container seal logs.',
        FALSE,
        1,
        NOW() - INTERVAL '5 days'
    ),
    (
        3,
        'Probate Reconciliation & Mediation',
        'Mandatory judicial mediation session between prospective heirs.',
        'Cook County Probate Court',
        'Chamber 204',
        'Hon. Judge Miriam Vance',
        NOW() + INTERVAL '6 days 2 hours',
        'scheduled',
        'Present updated forensic valuation schedule prepared by accounting firm.',
        FALSE,
        2,
        NOW() - INTERVAL '8 days'
    ),
    (
        4,
        'Stay Order Arguments',
        'Oral arguments seeking urgent stay against municipal demolition notice.',
        'State Administrative Appellate Tribunal',
        'Bench II',
        'Hon. Justice A. K. Banerjee',
        NOW() + INTERVAL '12 days',
        'scheduled',
        'Submit gazette notifications and environmental clearance clearance letters.',
        FALSE,
        3,
        NOW() - INTERVAL '3 days'
    ),
    (
        5,
        'Final Pronouncement of Judgment',
        'Delivery of final verdict and decree in patent dispute.',
        'US District Court for the District of Massachusetts',
        'Courtroom 3A',
        'Hon. Judge Cheryl Davis',
        NOW() - INTERVAL '5 days',
        'completed',
        'Court ruled 100% in favor of client. Preliminary injunction made permanent with $1.4M damages award.',
        TRUE,
        4,
        NOW() - INTERVAL '25 days'
    );

SELECT setval('hearings_id_seq', (SELECT MAX(id) FROM hearings));

-- (e) Documents
INSERT INTO documents (id, original_filename, stored_filename, storage_url, file_type, file_size, version, description, tags, case_id, uploaded_by, created_at)
VALUES
    (
        1,
        'Master_Maritime_Charter_Party_Agreement.pdf',
        'doc_case1_charter_party_20260210.pdf',
        '/uploads/doc_case1_charter_party_20260210.pdf',
        'pdf',
        2541800,
        1,
        'Executed charter party contract detailing refrigeration obligations and liquidated delay damages.',
        'contract, freight, maritime, charter',
        1,
        2,
        NOW() - INTERVAL '28 days'
    ),
    (
        2,
        'Independent_Temperature_Data_Log_Report.pdf',
        'doc_case1_temp_logs_20260218.pdf',
        '/uploads/doc_case1_temp_logs_20260218.pdf',
        'pdf',
        4182900,
        1,
        'Certified IoT sensor telemetry proving reefer unit failure between Day 4 and Day 9 of voyage.',
        'evidence, audit, telemetry, damage',
        1,
        2,
        NOW() - INTERVAL '20 days'
    ),
    (
        3,
        'Last_Will_and_Testament_with_Codicil.pdf',
        'doc_case2_will_and_codicil.pdf',
        '/uploads/doc_case2_will_and_codicil.pdf',
        'pdf',
        1342100,
        1,
        'Formal testamentary document notarized November 2024 with 2025 codicil.',
        'will, estate, codicil, probate',
        2,
        3,
        NOW() - INTERVAL '14 days'
    ),
    (
        4,
        'Zoning_Board_Cancellation_Notice.pdf',
        'doc_case3_zoning_revocation.pdf',
        '/uploads/doc_case3_zoning_revocation.pdf',
        'pdf',
        984320,
        1,
        'Official municipal order purporting to cancel sector 4 zoning approval.',
        'government, zoning, revocation, order',
        3,
        2,
        NOW() - INTERVAL '9 days'
    ),
    (
        5,
        'District_Court_Final_Decree_Injunction.pdf',
        'doc_case4_final_decree.pdf',
        '/uploads/doc_case4_final_decree.pdf',
        'pdf',
        3128400,
        1,
        'Certified copy of signed judgment granting permanent injunction and statutory damages.',
        'judgment, decree, injunction, patent',
        4,
        3,
        NOW() - INTERVAL '4 days'
    );

SELECT setval('documents_id_seq', (SELECT MAX(id) FROM documents));

-- (f) Summaries (AI Document Summaries)
INSERT INTO summaries (
    id,
    document_type,
    summary_text,
    key_points,
    important_dates,
    parties,
    action_items,
    ai_model,
    ai_generated,
    human_verified,
    verified_by,
    verification_notes,
    document_id,
    created_at
)
VALUES
    (
        1,
        'Commercial Charter Party Agreement',
        'This contract between Apex Global Logistics and TransOcean Shipping Co. establishes terms for chartering vessel MV Atlantic Star. Under Clause 14(b), the carrier warrants maintaining continuous cargo bay temperatures between 2°C and 8°C. Failure triggers liquidated compensation capped at $2,500,000.',
        '["Carrier is strictly liable for failure of onboard auxiliary generators.", "Cargo temperature deviations exceeding 4 consecutive hours constitute material breach.", "London Maritime Arbitrators Association (LMAA) designated for dispute resolution with seat in New York.", "Notice of claim must be served within 30 days of vessel discharge."]'::jsonb,
        '["2025-11-15: Contract signing date", "2026-01-05: Vessel departure from Rotterdam", "2026-01-22: Scheduled arrival at Port of Newark", "2026-02-21: Statutory claim filing deadline"]'::jsonb,
        '["Apex Global Logistics Ltd. (Charterer / Claimant)", "TransOcean Shipping Co. (Vessel Owner / Defendant)", "Lloyds Marine Underwriters (Cargo Insurer)"]'::jsonb,
        '["Serve formal notice of claim to carrier insurer within 7 days.", "Subpoena electronic engine maintenance logs from chief engineer.", "File expert affidavit before the Commercial Division bench."]'::jsonb,
        'Azure OpenAI gpt-4.1-mini',
        TRUE,
        TRUE,
        2,
        'Verified against original signed agreement. Liquidated damages clause accuracy confirmed by Adv. Sarah Jenkins.',
        1,
        NOW() - INTERVAL '27 days'
    ),
    (
        2,
        'Technical Audit & Sensor Telemetry Report',
        'Forensic telemetry analysis reveals that reefer container MSCU-882914 sustained total power loss on Day 4 at coordinates 48.2°N, 32.1°W. Interior temperatures spiked from 4.1°C to 23.8°C over 96 hours, resulting in complete spoiling of 4,000 vaccine vials.',
        '["Autonomous battery log confirmed onboard circuit breaker tripped at 03:14 UTC.", "No manual alarm acknowledgment was recorded by shipboard bridge crew.", "Spoilage rate of pharmaceutical payload reaches 100% after 12 hours above 15°C.", "Cold-chain data integrity matches independent GPS transponder timestamps."]'::jsonb,
        '["2026-01-09: Circuit breaker failure timestamp", "2026-01-13: Power restoration attempt logged", "2026-01-24: Laboratory degradation analysis completed"]'::jsonb,
        '["BioLogistics Sensor Audits LLC (Independent Assessor)", "Apex Global Quality Assurance Division"]'::jsonb,
        '["Cross-reference chief engineer watch logs with telemetry outage hours.", "Draft deposition questions regarding alarm silence protocols."]'::jsonb,
        'Azure OpenAI gpt-4.1-mini',
        TRUE,
        TRUE,
        2,
        'Reviewed telemetry graphs. Technical data confirms gross negligence claim.',
        2,
        NOW() - INTERVAL '19 days'
    ),
    (
        3,
        'Last Will, Testament & Codicil',
        'Notarized will of late Mikhail Rostova allocating real property portfolio among surviving heirs. Codicil dated August 2025 revokes earlier bequest to estranged cousin and transfers Illinois commercial parcels to Elena Rostova under irrevocable trust structure.',
        '["Primary residence in Chicago bequeathed outright to Elena Rostova.", "Commercial warehouse in Naperville placed in testamentary trust.", "Execution witnessed by two disinterested Illinois licensed attorneys.", "Contains valid no-contest (in terrorem) clause."]'::jsonb,
        '["2024-11-10: Primary Will executed", "2025-08-14: Formal codicil notarized", "2026-01-02: Decease of testator"]'::jsonb,
        '["Mikhail Rostova (Testator, Deceased)", "Elena Rostova (Sole Primary Beneficiary / Executrix)", "Chicago Trust & Title Company (Trustee)"]'::jsonb,
        '["Submit certified death certificate to Probate Court registry.", "Issue formal statutory citation to secondary heirs.", "Schedule estate appraisal with licensed court appraiser."]'::jsonb,
        'Azure OpenAI gpt-4.1-mini',
        TRUE,
        FALSE,
        NULL,
        'Pending formal verification by Adv. Rajesh Sharma before probate bench filing.',
        3,
        NOW() - INTERVAL '13 days'
    );

SELECT setval('summaries_id_seq', (SELECT MAX(id) FROM summaries));

-- (g) Audit Logs
INSERT INTO audit_logs (id, action, resource_type, resource_id, details, ip_address, user_agent, user_id, created_at)
VALUES
    (1, 'USER_LOGIN', 'user', 1, 'Admin user logged in successfully from authorized workstation.', '192.168.1.10', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 1, NOW() - INTERVAL '30 days'),
    (2, 'CASE_CREATED', 'case', 1, 'Case LC-2026-001 created and assigned to Adv. Sarah Jenkins.', '192.168.1.15', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 1, NOW() - INTERVAL '30 days'),
    (3, 'DOCUMENT_UPLOADED', 'document', 1, 'Uploaded file: Master_Maritime_Charter_Party_Agreement.pdf (2.4 MB)', '192.168.1.22', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 2, NOW() - INTERVAL '28 days'),
    (4, 'AI_SUMMARY_GENERATED', 'summary', 1, 'AI summary generated using model Azure OpenAI gpt-4.1-mini.', '127.0.0.1', 'FastAPI Backend Worker', 2, NOW() - INTERVAL '27 days'),
    (5, 'AI_SUMMARY_VERIFIED', 'summary', 1, 'Adv. Sarah Jenkins reviewed and approved AI summary for court submission.', '192.168.1.22', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 2, NOW() - INTERVAL '27 days'),
    (6, 'HEARING_SCHEDULED', 'hearing', 1, 'Preliminary injunction hearing scheduled for Commercial Division Courtroom 4B.', '192.168.1.22', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 2, NOW() - INTERVAL '10 days');

SELECT setval('audit_logs_id_seq', (SELECT MAX(id) FROM audit_logs));

-- ==============================================================================
-- 8. VERIFICATION QUERIES (Run these to confirm setup)
-- ==============================================================================
-- SELECT 'users' AS table_name, count(*) AS count FROM users
-- UNION ALL SELECT 'clients', count(*) FROM clients
-- UNION ALL SELECT 'cases', count(*) FROM cases
-- UNION ALL SELECT 'hearings', count(*) FROM hearings
-- UNION ALL SELECT 'documents', count(*) FROM documents
-- UNION ALL SELECT 'summaries', count(*) FROM summaries
-- UNION ALL SELECT 'audit_logs', count(*) FROM audit_logs;
