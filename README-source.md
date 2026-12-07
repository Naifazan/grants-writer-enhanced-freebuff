# Global NGO Grants Writer — browser-ready preview

This is a no-CLI, no-PowerShell static web application prototype. It is designed to open directly in a modern browser.

## Run it

1. Extract the ZIP file.
2. Open `index.html` in Chrome or Microsoft Edge.
3. No installation, terminal or PowerShell is required.

## Included workflows

- Overview dashboard
- Grant discovery with search and sector/geography filters (illustrative sample records only)
- Donor reference directory with official website links
- Proposal Studio with a structured, template-assisted draft generator
- Preliminary proposal structure checklist
- Local project library with save, download and delete functions
- Downloadable concept note, logframe, budget narrative, MEAL, risk and sustainability templates
- Plan and product catalogue based on the user-provided Whop export
- Whop account integration panel with read-only links to the existing dashboard, storefront, website editor, Developer, Webhooks, API Logs and Developer Apps pages
- Integration and launch-readiness page

## Whop account references

`data/whop-account.json` records identifiers and URLs visible in the user's uploaded Whop activity export. The export contains 52 page-navigation events on 14 November 2026, including dashboard and storefront views. It identifies business `biz_FwqIBCAkzDJP9g`, storefront slug `global-ngo-grants-writer-033f`, and a website-builder editor record `app_PaQlREnte56aoR`.

The `app_PaQlREnte56aoR` identifier is taken from a `/websites/` editor URL. It must not be assumed to be the OAuth Developer App client ID.

The 6 November activity log also contains a checkout-plan reference (`plan_Oc84DUr4Hn2Gc`) in a referrer URL whose business ID is `biz_i4pajUuqhCtNQM`. This differs from the Global NGO Grants Writer business ID `biz_FwqIBCAkzDJP9g`. The plan is recorded as an unmatched reference only and is not connected to a product, checkout button or entitlement. The dashboard page visits do not prove that API credentials, OAuth, a checkout plan belonging to this business or a working webhook endpoint exist. See `WHOP-INTEGRATION-NEXT-STEPS.md` for a browser-only preparation sequence.

## Important limitations

- Proposal generation is template-assisted and runs in the browser. It is **not AI-generated**.
- Proposal checks are simple text-presence checks, not a substantive technical review.
- Projects are saved to the current browser's local storage only. They are not cloud-synchronised or encrypted as a dedicated application database.
- Grant opportunity records are explicitly labelled samples. No live grant calls, deadlines, eligibility criteria or funding amounts are being represented as verified.
- Whop checkout, memberships, entitlements, webhooks and authentication have not been connected or changed.
- No credentials or API keys are included. Connect AI and Whop services only through secured server-side environment variables and endpoints.

## Whop product export mapping

`data/whop-products.json` contains the five product records captured from the uploaded CSV. Prices are displayed as recorded, including 30-day renewal periods and trial periods. Product records are not modified by this preview.

The existing listing description for **Grant Writing for Global NGOs** includes a claim of 500+ active opportunities and weekly updates. That claim has not been independently verified and is not used as a factual claim in the grant finder.

## Deployment status

A Vercel project/deployment was not created in this session because the connected Vercel API returned an authorization error. The package can be opened locally in a browser. Publishing it requires authorized hosting-dashboard access and a production-ready backend.

## Production work still required

1. Add server-side AI endpoints and secure API key management.
2. Add database-backed storage, authentication and organisation-level permissions.
3. Connect verified grant data sources with source attribution, date checked, deadline and eligibility fields.
4. Integrate Whop OAuth, checkout and subscription entitlements after checking existing app/product/plan configuration; verify webhook signatures server-side.
5. Add privacy policy, terms, support contact details, monitoring, backup and security testing.
6. Run cross-browser, accessibility, mobile, functional and payment sandbox tests before production release.
