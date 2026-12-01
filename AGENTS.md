# CamOS agent instructions

## Execution loop

1. Read the relevant route, data model and security policies before editing.
2. Preserve the private multi-user desk boundary and owner-scoped RLS assumptions.
3. Run the focused tests, then typecheck, lint and production build.
4. Do not expose service-role credentials or personal desk data in client bundles.
5. Keep generated routes and migrations consistent with the checked-in source.
6. **Brand-asset pass:** create the marker at `/workspace/.grok/og-pending` while Open Graph assets are being generated, then remove it when the pass finishes. The marker is considered fresh for 10 minutes; after that it is stale and must not suppress a missing-card warning. Never wait_tasks. Never get_task_output.
7. Verify the final Open Graph title, image and manifest output against the rendered route before calling the work complete.
