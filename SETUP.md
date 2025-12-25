# Wanderlust Travel Agency - Setup Guide

## Environment Variables

This project runs on v0 with Vercel integration, so most environment variables are automatically configured. The following Supabase variables are already available:

- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Public anonymous key
- `NEXT_PUBLIC_SUPABASE_URL` - Public Supabase URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Public anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key for admin operations
- `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` - Redirect URL for development

### Bank Transfer Configuration (Optional)

You can configure bank details via environment variables. Add these to your Vars in v0 or `.env.local`:

```env
# Bank Transfer Payment Details
NEXT_PUBLIC_BANK_NAME=Your Bank Name
NEXT_PUBLIC_BANK_ACCOUNT_NAME=Your Company Name
NEXT_PUBLIC_BANK_ACCOUNT_NUMBER=1234567890
NEXT_PUBLIC_BANK_ROUTING_NUMBER=987654321
NEXT_PUBLIC_BANK_SWIFT_CODE=SWIFTXXX
```

**Note:** If not set, defaults from `lib/bank-config.ts` will be used. Update that file to change default values.

### If Deploying Outside v0

Create a `.env.local` file with:

```env
# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key

# For local development auth redirects
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000

# Bank Transfer Payment Details
NEXT_PUBLIC_BANK_NAME=Your Bank Name
NEXT_PUBLIC_BANK_ACCOUNT_NAME=Your Company Name
NEXT_PUBLIC_BANK_ACCOUNT_NUMBER=1234567890
NEXT_PUBLIC_BANK_ROUTING_NUMBER=987654321
NEXT_PUBLIC_BANK_SWIFT_CODE=SWIFTXXX

# Postgres Connection (provided by Supabase)
POSTGRES_URL=your_postgres_connection_string
POSTGRES_PRISMA_URL=your_postgres_prisma_connection_string
POSTGRES_URL_NON_POOLING=your_postgres_non_pooling_url
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_postgres_password
POSTGRES_DATABASE=postgres
POSTGRES_HOST=your_postgres_host
```

## Database Setup

The database schema is automatically created when you run the SQL scripts in the `scripts/` folder. Execute them in order:

1. `001_create_tables.sql` - Creates all database tables
2. `002_enable_rls.sql` - Enables Row Level Security policies
3. `003_create_functions.sql` - Creates database functions and triggers
4. `004_seed_data.sql` - Seeds initial data (destinations, hotels, packages, etc.)
5. `005_create_admin_user.sql` - Instructions for creating admin user

## Admin Account Setup

### Default Admin Credentials

**Email:** `admin@wanderlust-travel.com`  
**Password:** `Admin123!@#`

### Steps to Create Admin Account:

1. **Sign Up** - Go to `/auth/sign-up` and create an account with the email `admin@wanderlust-travel.com`
2. **Set Password** - Use the password `Admin123!@#` (or your preferred secure password)
3. **Confirm Email** - Check your email and confirm the account via the confirmation link
4. **Set Admin Role** - Run this SQL in your Supabase SQL Editor:
   ```sql
   UPDATE public.user_profiles 
   SET role = 'admin' 
   WHERE email = 'admin@wanderlust-travel.com';
   ```
5. **Login** - Go to `/auth/login` and sign in with your credentials
6. **Access Admin Panel** - Navigate to `/admin` to access the admin dashboard

### Creating Additional Admins

To make any user an admin, first have them sign up normally, then update their profile:

```sql
UPDATE public.user_profiles 
SET role = 'admin' 
WHERE email = 'user@example.com';
```

## Features Overview

### User Features
- Browse destinations, activities, and packages
- Search and filter by location, price, dates
- View detailed information with images
- Book packages with customization options
- Bank transfer payment with proof upload
- Download package itineraries
- User dashboard with booking history
- Real-time notifications
- Customer support tickets

### Admin Features
- Dashboard with statistics
- Manage all bookings
- Verify payment proofs
- Update booking statuses
- Send notifications to users
- View customer details
- (Future: Manage destinations, packages, blog posts)

## Payment Setup

The system uses bank transfer payments. You have two options to configure your bank details:

### Option 1: Environment Variables (Recommended)

Add these to the **Vars section** in the v0 in-chat sidebar:

- `NEXT_PUBLIC_BANK_NAME` - Your bank name (e.g., "Chase Bank")
- `NEXT_PUBLIC_BANK_ACCOUNT_NAME` - Your company/account name
- `NEXT_PUBLIC_BANK_ACCOUNT_NUMBER` - Your account number
- `NEXT_PUBLIC_BANK_ROUTING_NUMBER` - Routing/sort code
- `NEXT_PUBLIC_BANK_SWIFT_CODE` - SWIFT/BIC code for international transfers

### Option 2: Edit Configuration File

Update `lib/bank-config.ts` with your bank details. This file provides default values if environment variables are not set.

### Option 3: Database Configuration (Legacy)

You can also store bank details in the database:

1. Go to your Supabase dashboard
2. Navigate to the `bank_accounts` table
3. Insert or update a record with your bank details

```sql
INSERT INTO public.bank_accounts (
  bank_name,
  account_holder,
  account_number,
  routing_number,
  swift_code,
  currency,
  instructions,
  active
) VALUES (
  'Your Bank Name',
  'Your Company Name',
  'Your Account Number',
  'Your Routing Number',
  'Your SWIFT Code',
  'USD',
  'Please use your booking reference as the payment memo.',
  true
);
```

## Troubleshooting

### Can't Access Admin Dashboard
- Verify your email is confirmed in Supabase Auth
- Check that your `role` is set to `'admin'` in `user_profiles` table
- Clear browser cache and cookies
- Try logging out and back in

### Database Errors
- Ensure all SQL scripts are executed in order
- Check RLS policies are enabled
- Verify Supabase connection strings are correct

### Email Not Sending
- Check Supabase email settings
- Verify email templates are configured
- For production, set up a custom SMTP provider in Supabase

## Support

For issues or questions:
- Check the Supabase logs in your dashboard
- Review browser console for errors
- Verify all environment variables are set correctly
