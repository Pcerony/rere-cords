# Phase 2 submission setup

1. Apply `supabase/migrations/202612030001_phase2_submissions.sql` after the event registration migration. Existing event-registration administrators can review Phase 2 submissions in the **Phase 2 Box** tab. The sketch bucket is private.
2. Configure the Edge Function secrets `REGISTRATION_ALLOWED_ORIGINS` (comma-separated exact site origins, without trailing slashes) and `TURNSTILE_SECRET_KEY`. Ensure the Turnstile widget allows the production host. Never expose the secret or the service-role key to GitHub Pages.
3. Deploy the function from the project root:

   ```sh
   supabase functions deploy phase2-submission --project-ref mtruobyauroqwuefanlp --no-verify-jwt
   ```

4. Set the GitHub Actions variables `PHASE2_ENABLED=true` and `TURNSTILE_SITE_KEY`, and configure the public Supabase URL and publishable key as for reservations. Re-run the Pages build. Without these settings, the submission form stays closed. Set `PHASE2_ENABLED=false` and rebuild to close the website form; to stop direct requests too, disable/remove the Edge Function.

Verify an anonymous test entry and a signed sketch preview before announcing the form. After an ambiguous database response, an upload may be unreferenced: reconcile storage paths against `public.phase2_submission_files` before deleting old orphans. Never delete a path that appears in the file table.
