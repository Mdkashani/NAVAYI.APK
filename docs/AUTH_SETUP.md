# NAVAYI Authentication Setup

NAVAYI supports three account actions:

- Continue with Google (OAuth)
- Sign up with email and password
- Sign in with email and password
- Password reset by email

## Supabase Auth configuration

Project: `jumzuzpnaxobzycrbefr`

1. Open **Authentication → URL Configuration**.
2. Add this exact redirect URL:

   `io.navayi.app://login-callback/`

3. Open **Authentication → Providers → Google** and enable Google.
4. Create a Google OAuth client in Google Cloud. For the Supabase-hosted OAuth flow, configure the Web application client and add the callback URL displayed on the Supabase Google provider settings page to Google's **Authorized redirect URIs**.
5. Copy the Google Client ID and Client Secret into the Supabase Google provider settings and save.

Do not put the Google Client Secret or any Supabase secret/service-role key in the Flutter app or GitHub repository.

## Android deep link

The Android manifest must include an intent filter on the Flutter MainActivity for:

- Scheme: `io.navayi.app`
- Host: `login-callback`

The GitHub Actions build workflow inserts this filter after generating the Android platform project. If building locally, add the same VIEW/DEFAULT/BROWSABLE intent filter to `android/app/src/main/AndroidManifest.xml`.

## Email and password

Email/password authentication is implemented through Supabase Auth. If email confirmation is enabled in Supabase, a new user must click the confirmation link before signing in. Configure the email confirmation template and SMTP delivery in Supabase before production use.

## Current boundary

The Flutter client and callback handler are implemented in the repository. Google sign-in cannot complete until the Google OAuth credentials are configured in the Supabase dashboard. Email/password sign-up and sign-in use the existing Supabase Auth service.
