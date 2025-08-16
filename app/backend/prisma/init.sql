-- Initial database setup for Government Services Appointment System

-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create indexes for better performance
-- These will be created by Prisma migrations, but documenting here for reference

-- Insert initial departments
INSERT INTO departments (id, name, description, address, phone, email, created_at, updated_at) 
VALUES 
  ('dept_001', 'Department of Motor Traffic', 'Vehicle registration, driving licenses, and traffic related services', 'No. 18, Welikada Rd, Rajagiriya', '+94-11-2888888', 'info@dmt.gov.lk', NOW(), NOW()),
  ('dept_002', 'Department of Immigration & Emigration', 'Passport services, visa processing, and immigration matters', 'No. 41, Ananda Rajakaruna Mawatha, Colombo 10', '+94-11-2329300', 'info@immigration.gov.lk', NOW(), NOW()),
  ('dept_003', 'Registrar General Department', 'Birth certificates, death certificates, and civil registration', 'No. 1, Kew Road, Colombo 02', '+94-11-2693811', 'info@rgd.gov.lk', NOW(), NOW()),
  ('dept_004', 'Department of National Registration', 'National Identity Cards and population registration', 'No. 358, Colombo Road, Boralesgamuwa', '+94-11-2508080', 'info@dnr.gov.lk', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert initial services
INSERT INTO services (id, name, description, department_id, duration, requirements, fee, created_at, updated_at)
VALUES
  ('srv_001', 'Driving License (New)', 'Application for new driving license', 'dept_001', 60, '["Medical Certificate", "Vision Test Report", "NIC Copy", "Passport Photos"]', 2500.00, NOW(), NOW()),
  ('srv_002', 'Driving License (Renewal)', 'Renewal of existing driving license', 'dept_001', 30, '["Old License", "Medical Certificate", "NIC Copy", "Passport Photos"]', 1500.00, NOW(), NOW()),
  ('srv_003', 'Vehicle Registration', 'Registration of new vehicle', 'dept_001', 45, '["Invoice/Insurance", "Technical Inspection Report", "NIC Copy", "Agent Letter"]', 5000.00, NOW(), NOW()),
  ('srv_004', 'Passport (New)', 'Application for new passport', 'dept_002', 90, '["Birth Certificate", "NIC Copy", "Passport Photos", "Application Form"]', 3500.00, NOW(), NOW()),
  ('srv_005', 'Passport (Renewal)', 'Renewal of existing passport', 'dept_002', 60, '["Old Passport", "NIC Copy", "Passport Photos", "Application Form"]', 3000.00, NOW(), NOW()),
  ('srv_006', 'Birth Certificate', 'Issuance of birth certificate', 'dept_003', 30, '["Application Form", "Hospital Birth Report", "Parents NIC Copies"]', 500.00, NOW(), NOW()),
  ('srv_007', 'NIC (New)', 'Application for new National Identity Card', 'dept_004', 45, '["Birth Certificate", "Passport Photos", "Application Form"]', 1000.00, NOW(), NOW()),
  ('srv_008', 'NIC (Replacement)', 'Replacement of lost/damaged NIC', 'dept_004', 30, '["Police Report", "Passport Photos", "Application Form", "Affidavit"]', 1500.00, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Create admin user (password: admin123 - should be changed in production)
INSERT INTO users (id, email, password, first_name, last_name, role, created_at, updated_at)
VALUES 
  ('user_admin', 'admin@gov.lk', '$2b$10$XqRz9.mZqZ9qZ9qZ9qZ9qO8xH1mVzZqZ9qZ9qZ9qZ9qZ9qZ9qZ', 'System', 'Administrator', 'ADMIN', NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- Create sample officer users
INSERT INTO users (id, email, password, first_name, last_name, phone, role, created_at, updated_at)
VALUES 
  ('user_officer1', 'officer1@dmt.gov.lk', '$2b$10$XqRz9.mZqZ9qZ9qZ9qZ9qO8xH1mVzZqZ9qZ9qZ9qZ9qZ9qZ9qZ', 'Pradeep', 'Silva', '+94771234567', 'OFFICER', NOW(), NOW()),
  ('user_officer2', 'officer2@immigration.gov.lk', '$2b$10$XqRz9.mZqZ9qZ9qZ9qZ9qO8xH1mVzZqZ9qZ9qZ9qZ9qZ9qZ9qZ', 'Kumari', 'Fernando', '+94771234568', 'OFFICER', NOW(), NOW()),
  ('user_officer3', 'officer3@rgd.gov.lk', '$2b$10$XqRz9.mZqZ9qZ9qZ9qZ9qO8xH1mVzZqZ9qZ9qZ9qZ9qZ9qZ9qZ', 'Nimal', 'Perera', '+94771234569', 'OFFICER', NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- Assign officers to departments
INSERT INTO officer_departments (id, user_id, department_id, created_at)
VALUES 
  ('od_001', 'user_officer1', 'dept_001', NOW()),
  ('od_002', 'user_officer2', 'dept_002', NOW()),
  ('od_003', 'user_officer3', 'dept_003', NOW())
ON CONFLICT (user_id, department_id) DO NOTHING;

-- Insert system configuration
INSERT INTO system_config (id, key, value, updated_at)
VALUES 
  ('cfg_001', 'appointment_advance_days', '30', NOW()),
  ('cfg_002', 'working_hours_start', '08:00', NOW()),
  ('cfg_003', 'working_hours_end', '16:30', NOW()),
  ('cfg_004', 'lunch_break_start', '12:00', NOW()),
  ('cfg_005', 'lunch_break_end', '13:00', NOW()),
  ('cfg_006', 'weekend_working', 'false', NOW()),
  ('cfg_007', 'max_file_size_mb', '10', NOW()),
  ('cfg_008', 'allowed_file_types', 'pdf,jpg,jpeg,png,doc,docx', NOW())
ON CONFLICT (key) DO NOTHING;
