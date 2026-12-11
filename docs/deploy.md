# Deploying to Cloudflare Pages

CI builds the site once, tests that build, and uploads the same `dist/` to Cloudflare Pages with Wrangler. Cloudflare never builds the site itself. That way:

- the CV PDFs that ship are the ones the tests checked, and Cloudflare needs no Chromium;
- the Impressum's postal address comes from a GitHub secret and never enters the repo.

A push to `main` deploys to production. A pull request from this repo gets a preview URL. Until the secrets below exist, the deploy job skips itself and CI stays green.

## One-time setup

1. **Create the Pages project.** In the Cloudflare dashboard, open Workers & Pages → Create → Pages → "Use direct upload". Name it `alexkuchar-com` (the workflow uses that name) and upload any small folder to finish. Then, in the project's Settings, check that the production branch is `main`.
2. **Create an API token.** My Profile → API Tokens → Create Token → Custom token, with the permission *Account → Cloudflare Pages → Edit* for your account only.
3. **Add three secrets** under GitHub → alxkcr/portfolio → Settings → Secrets and variables → Actions:
   - `CLOUDFLARE_API_TOKEN`: the token from step 2.
   - `CLOUDFLARE_ACCOUNT_ID`: the account ID from the Workers & Pages overview sidebar.
   - `IMPRINT_ADDRESS`: the postal address lines, separated by ` | `, for example `c/o Adressservice GmbH | Musterweg 1 | 20095 Hamburg`.
4. **Deploy once.** Re-run the latest CI run on `main`, or push to it. The deploy job prints the URL.
5. **Attach the domain.** In the Pages project, open Custom domains → Set up a custom domain → `alexkuchar.com`. Since the zone is already on Cloudflare, it adds the DNS record itself. Repeat for `www.alexkuchar.com`, then add a redirect rule (Rules → Redirect Rules) from `www.alexkuchar.com/*` to `https://alexkuchar.com/${1}` with status 301.
6. **Leave mail alone.** Don't change or delete the MX record or any mail-related TXT records (SPF, DKIM, DMARC). Afterwards, send yourself an email at hello@alexkuchar.com to confirm it still arrives.
7. **Check for cookies.** Open the live site with the browser's developer tools and confirm no cookies are set. The privacy policy says there are none. If Bot Fight Mode or a challenge rule sets `__cf_bm` or `cf_clearance`, switch it off for this zone or update the policy.
