-- Create Default Admin User
-- This script sets up a default admin account for initial access

-- IMPORTANT: After running database migrations, follow these steps:
-- 1. Go to your app at /auth/sign-up
-- 2. Register with email: admin@wanderlust-travel.com
-- 3. Use password: Admin123!@#
-- 4. Confirm your email via the link sent
-- 5. Run the SQL below in Supabase SQL Editor to make the user an admin

-- Make the user an admin after they sign up
UPDATE public.user_profiles 
SET 
  role = 'admin',
  full_name = 'System Administrator',
  phone = '+1234567890'
WHERE email = 'admin@wanderlust-travel.com';

-- Verify admin user was created
SELECT 
  id,
  email,
  full_name,
  role,
  created_at
FROM public.user_profiles
WHERE email = 'admin@wanderlust-travel.com';

-- Optional: Create additional admin users
-- First, have them sign up through /auth/sign-up, then run:
-- UPDATE public.user_profiles SET role = 'admin' WHERE email = 'their-email@example.com';
