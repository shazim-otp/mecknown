# Mecknown

Run the site locally with Node.js 22 or newer.

```sh
npm ci
npm start
```

Open http://localhost:3000. Create a local `.env` with `GROQ_API_KEY` to enable Meck AI. `GROQ_MODEL` is optional. Set the same variables in Vercel for the deployed API. An unconfigured API returns a service-unavailable response.

The shop reads the existing Supabase catalog and uses the checked-in reference catalog if the service is unavailable. Customers send order requests to the existing WhatsApp number. The contact form uses the existing Firebase sign-in and Apps Script endpoint.

## Admin setup

Review the existing Supabase table grants and policies, then apply [the catalog policies](db/admin-policies.sql) in the Supabase project. Provision admin users through Supabase Auth and set the boolean `mecknown_admin` flag in their trusted app metadata using the dashboard or a server-side administrator client. Have admins sign in again after changes. Verify signed-out catalog reads and confirm that ordinary signed-in accounts cannot write before enabling the dashboard in production. The previous shared password was exposed in the repository history and should be rotated wherever it was reused.

Sign in at `/dashboard.html` and choose **Edit** beside a product to change its name, INR price, image URL or description. If someone else saves changes before you do, reload the product before trying again.

Before enabling Meck AI in production, configure a per-client rate limit for `POST /api/chat` through the hosting firewall or an equivalent shared limiter. The request handler bounds input, completion length and provider timeout. Check the production Firebase authorized domains, submit a test inquiry to the Apps Script destination, and verify provider configuration in a preview deployment.
