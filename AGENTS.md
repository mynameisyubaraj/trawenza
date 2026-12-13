<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep external API requests in `src/lib/api.ts`; missing configuration must fail before a request rather than target the visitor's localhost.
- Keep booking validation in `src/lib/booking-rules.ts` and validate all steps before confirmation so navigation cannot bypass eligibility checks.
- Generate calendar exports in `src/lib/booking-calendar.ts`; preview events stay tentative and explicitly unreserved.
- Booking screens read current context tours, not seed prices, so administration preview changes remain consistent across the booking flow.

- Share login and registration UI through `account-form.tsx` with validation and request payloads in `account-validation.ts` to prevent the two forms diverging.
- Keep the legacy token storage key across brand changes so existing external-API sessions are not discarded.

- Create a Cloud-auth store per router with a stable SSR snapshot; verify identity via getUser and read owner-only profiles while Cloud manages token storage and refresh.
- Protect customer dashboards with the Cloud `_authenticated/route.tsx` gate; owner-only RLS independently protects profile reads. Register one root auth listener and never refetch protected queries on sign-out.

- Store administrator roles only in `user_roles`; check them inside every admin server function and the `_admin` route gate so client metadata cannot grant access.
- Persist admin price and visibility changes in `tour_settings`, and project those settings into the shared tour context so catalog and booking prices agree.

- Persist administrator-created tours in `tour_packages`; validate creation in `tour-package-rules.ts` and verify admin roles before inserts, because client checks alone cannot authorize writes.
- Merge saved tours with the fixed sample catalog in the shared travel context and load detail/booking IDs with `getTourPackage`, so new packages survive refresh and deep links.
- New packages use destination photos and zero reviews; display owner-written descriptions rather than fabricated itinerary or inclusion claims.
