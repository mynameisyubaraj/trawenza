# Trawenza

- [x] Build consistent travel home, destinations, packages and package details.
- [x] Build explicitly labelled session-only booking preview, confirmation and customer views.
- [x] Build administration preview and supporting pages.
- [x] Audit catalog filters, booking calculations, navigation, images and mobile layout; fix reproducible failures.
- [x] Add regression tests and a calendar download for booking previews.
- [ ] Configure real Razorpay payments — blocked on a hosted booking API and the user's payment account setup; built-in providers are unavailable for India-based tour sales.
- [x] Check payment eligibility for an individual in India selling domestic and international tours.
- [ ] Connect the externally hosted Express/MongoDB API — user confirmed it is not hosted yet.
- [ ] Support the supplied API port 5000; full public host address is still required.
- [x] Preserve the external Express/MongoDB backend choice; do not activate Lovable Cloud.
- [ ] Verify live authentication, persistence, payments and message delivery — blocked on backend connection.
- [x] Dark professional theme (midnight, teal, brass).
- [ ] Fix login and registration — screenshot confirms the account service is not connected; retain external Express/MongoDB unless the user approves a replacement.

- [x] Rename the project and website to Trawenza.
- [x] Improve login and registration validation, password visibility and clear unavailable-account states.

## Authentication request
- [ ] Implement validated external-API session, logout, refresh verification and protected customer routes.
- [ ] Add isolated Express/MongoDB authentication backend source with bcrypt, JWT and secure configuration (no backend source exists in checkout).
- [ ] Test authentication rules and frontend flows.
- [ ] Verify real deployed registration/login — blocked on hosted API address and MongoDB/server configuration.

- [ ] Connect Lovable Cloud database, profiles and live registration/login — user explicitly approved replacing external authentication.

## Admin portal request
- [ ] Secure the existing admin portal with server-verified administrator roles.
- [ ] Connect requested administration controls to Cloud where possible.
- [ ] Set up the owner admin account — waiting for the administrator email.
- [ ] Explain account creation, private password setup, and admin access.
