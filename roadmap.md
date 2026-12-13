# Trawenza

- [x] Build travel home, destinations, tour catalog and details.
- [x] Build clearly labelled session-only booking previews and calendar exports.
- [x] Apply dark professional theme and Trawenza branding.
- [x] Add contact phone and email.
- [x] Audit catalog, booking calculations and navigation with regression tests.

## Accounts
- [x] Replace external authentication with Lovable Cloud after explicit owner approval.
- [x] Enable email/password accounts and private traveller profiles.
- [x] Add confirmation-aware registration, verified login, persistent sessions, logout and protected customer pages.
- [x] Add password-reset request and recovery page.
- [x] Verify real Cloud password login, saved profile, refresh and logout with a disposable account.
- [x] Test confirmation-required registration and duplicate-account responses; reserved test email delivery was rejected by the email service, not shown as success.

## Admin portal
- [x] Protect admin pages with server-verified roles and independent database access rules.
- [x] Save package prices and visibility in Cloud and use them throughout the public catalog and booking context.
- [x] Verify admin login, save, refresh, public price readback and hide/publish actions; restore all test changes.
- [x] Verify ordinary customers cannot access the admin portal.
- [x] Explain registration, private password setup and /admin/overview access.
- [x] Grant owner administrator access to the confirmed yubarajhahra@gmail.com account and verify the saved admin role.

## Tour creation
- [ ] Add secure persistent tour creation and the administrator form.
- [ ] Verify create, refresh, catalog, details, booking and price/visibility controls.

## Other live services
- [ ] Enable real payments and reservations — requires payment-provider account setup; current bookings remain previews.
- [ ] Connect external contact-message delivery — requires a hosted contact API address or a separately approved Cloud delivery implementation.
- [ ] Verify email-confirmation and password-reset link delivery end to end — requires a real receiving inbox; no fake success is shown.
