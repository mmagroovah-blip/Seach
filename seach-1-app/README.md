This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Supabase setup

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never put a Supabase service-role key
in a `NEXT_PUBLIC_` variable.

Apply the SQL files in `supabase/migrations` to your project in filename order.
The prayer request policy allows anonymous inserts but no public reads. The
giving settings are publicly readable; only users listed in
`public.giving_admins` can update them.

To grant giving admin access:

1. Create an administrator in Supabase Auth with email/password sign-in enabled.
2. In the Supabase SQL editor, add that Auth user's ID to the allowlist:

   ```sql
   insert into public.giving_admins (user_id)
   select id from auth.users where email = 'admin@example.com'
   on conflict (user_id) do nothing;
   ```

3. Sign in at `/admin/giving` to edit the live payment details.

## GitHub Pages deployment

The GitHub Actions workflow at `.github/workflows/deploy.yml` builds the
static export and deploys `out/` to GitHub Pages when changes are pushed to
`main`. Add these repository secrets under **Settings → Secrets and variables
→ Actions**:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

In **Settings → Pages**, set the source to **GitHub Actions**. The workflow
sets the Pages base path from the repository name; local builds default to
`/seach-1-app`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
