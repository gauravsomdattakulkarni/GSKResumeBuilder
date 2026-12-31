# GSK Resume Builder
Professional document editor with eight layouts, live preview, account-scoped cloud documents, one-time ₹19 access, manual UPI verification, and protected PDF/DOCX generation.

## Build and test
```
npm run build
npm test
```

## Hosting
Cloudflare Worker for Sites, with D1 binding DB. The live application uses managed ChatGPT sign-in. Configure ADMIN_EMAIL as a server runtime value. Run the D1 migration before serving requests. Do not deploy on GitHub Pages because the application is commercial and requires authenticated server execution.

## Payment
QR and intent encode the supplied UPI ID and the ₹19 amount. The web app cannot verify a direct personal UPI transfer automatically. A customer submits a reference on the site. The administrator checks the actual bank credit and approves or rejects. Never consider a client-side UPI result or screenshot proof of success.

## Sheet
The supplied spreadsheet is publicly accessible. The public sheet must not contain customer resumes, payment references, or credentials. The secure D1 database is authoritative. A private Sheet may be synchronized using integrations/Code.gs. Change General access to Restricted, open Extensions > Apps Script, paste Code.gs, add a random GSK_SYNC_SECRET to Script Properties, run setup, then Deploy > New deployment > Web app. Set execute as owner and access anyone; the handler authenticates requests using the secret, and checks that the spreadsheet itself is private. Set SHEET_WEB_APP_URL and SHEET_SYNC_SECRET as server-only environment values, redeploy, and use Admin > Sync database. The mirror synchronizes after subsequent account, document and payment operations. A linked optional Google Payment Form is created via createPaymentForm; its submissions require separate manual verification and do not unlock the website automatically. No payment gateway credentials belong in a public Sheet.

## Export notes
PDF is text-based and uses standard Latin fonts. For non-Latin text, use DOCX. Preview and PDF/Word pagination and design may differ slightly. For direct transfer, actual payment verification is manual.

## Administrator access

Owner login: https://gsk-resume-builder.quirkymagnolia256.chatgpt.site/gsk/admin/login/

The public website contains no administrator navigation. The dedicated admin portal requires authentication with the configured ADMIN_EMAIL. Anonymous dashboard requests redirect to the login, while other signed-in users are denied (HTTP 403). The dashboard provides revenue, pending payment approval and rejection, UPI attempts, registered customers, paginated saved-document metadata and download records. Customer document contents are not displayed in the administrator activity list. All administrator API endpoints enforce the role independently.

## Public website

The live service is hosted at https://gsk-resume-builder.quirkymagnolia256.chatgpt.site. The source repository is for development; GitHub Pages is not a supported host for this transactional service.

Public policy pages: /privacy-policy, /terms-and-conditions, /refund-policy, /shipping-and-delivery and /contact-us. Review the operator address, support details, refund commitments and applicable legal requirements before applying for a merchant account.

Customer payments require server-side verification. Direct UPI intent opens a compatible app but does not establish successful receipt; the pending transaction reference is reviewed in the owner dashboard. A gateway must be activated with merchant credentials and server-side signature/status verification before automated fulfillment can be offered.

Payment acceptance records store the policy version and timestamp.


## UPI intent tracking and payment status

Every intent is assigned a server-generated order reference. A handoff request and return from an app are recorded as unconfirmed, never as a successful payment. The checkout polls the server every 15 seconds while visible. The owner reviews submitted bank transaction references and only approved payment records allow downloads.

Optional Google Pay browser response collection requires the actual bank-issued merchant category code in `UPI_MERCHANT_CATEGORY_CODE` and the approved business VPA in `UPI_MERCHANT_VPA` matching the configured payee. Do not invent a code or enable these for an unapproved personal VPA. Compatible devices can then report success, failure, pending or cancellation; these are still unverified until bank or PSP confirmation. No Google Pay merchant approval, PSP credential or automatic bank status API is configured yet. Keep manually verifying credits until a payment provider's authenticated server status endpoint can be integrated. QR payments also require verification.
