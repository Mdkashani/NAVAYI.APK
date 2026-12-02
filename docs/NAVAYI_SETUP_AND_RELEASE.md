# NAVAYI setup and release notes

## Supabase project

Project: NAVAYI  
Project ref: jumzuzpnaxobzycrbefr  
Dashboard: https://supabase.com/dashboard/project/jumzuzpnaxobzycrbefr

The mobile client uses only the publishable key. Never put a Supabase secret/service-role key in Flutter, GitHub source, or a public build.

## Google OAuth

1. Open Authentication → URL Configuration.
2. Add this exact redirect URL to the Redirect URLs allow-list: io.navayi.app://login-callback/
3. Open Authentication → Providers → Google and enable Google.
4. Create a Google OAuth Web Client in Google Cloud Console.
5. Copy the OAuth Client ID and Client Secret into the Google provider settings in Supabase.
6. Copy the callback URL shown by Supabase and add it as an Authorized redirect URI in Google Cloud.
7. Save both dashboards and test on a physical Android device.

Google redirects to the Supabase callback; Supabase then redirects to the NAVAYI app deep link. Do not use the NAVAYI deep-link URI as Google's authorized redirect URI.

## AI assistant

The navayi-api Edge Function is deployed with JWT verification enabled. To activate the AI assistant, add these Edge Function secrets in Supabase → Edge Functions → Secrets:

- OPENROUTER_API_KEY: private OpenRouter API key
- OPENROUTER_MODEL: optional model override; default is openai/gpt-4o-mini

The OpenRouter key must remain server-side. Never add it to Flutter or GitHub.

## Admin access

The admin panel checks the authenticated user's app_metadata.role claim for the exact value admin. Set this in Supabase Authentication → Users → select the administrator → app_metadata:

    {
      "role": "admin"
    }

Do not put the role in user_metadata; users can edit that field themselves. After changing app_metadata, sign out and sign in again to refresh the JWT.

## VIP plans and crypto payments

The VIP and payment schema is deployed. The six wallet records are seeded from the addresses supplied by the project owner. No subscription prices or durations have been invented. Sign in with an admin account, open the Admin dashboard, and create the actual VIP plans before accepting payments.

A submitted transaction is not automatically verified against the blockchain. Admin review is currently manual. Confirm a transaction on the correct chain before approving it. Approval creates or extends the user's VIP subscription through a database trigger.

The payment order stores a USD expected value. It does not yet calculate the exact token quantity from a live exchange-rate oracle. Show users the exact crypto amount only after a trusted price source and quote-expiry policy are implemented.

## Welcome audio asset

The app expects the file at assets/audio/1000006329 (1).mp3.

The audio player now starts without blocking the splash transition and fades out before Home appears. The original MP3 is still in Dropbox at /sleep/1000006329.mp3; the binary transfer to GitHub could not be completed through the available file connector. Add the original file at the path above before calling the splash audio complete.

## Android build

GitHub Actions runs Flutter dependency resolution, localization generation, analysis, tests, and a debug APK build on pushes to main.

A successful CI run and uploaded navayi-debug-apk artifact are required before treating the APK as ready for device testing. A release build still needs a private Android signing key and release configuration.
