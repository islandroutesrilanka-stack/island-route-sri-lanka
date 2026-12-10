-- ─────────────────────────────────────────────────────────────────────────────
-- Move the site's WhatsApp / phone number to +94 70 282 8819 (2026-12-10).
--
-- lib/site.ts is only the fallback: the header, footer, contact page, JSON-LD
-- telephone and every "WhatsApp us" button read these three site_settings rows
-- on the deployed site. Run this AFTER +94 70 282 8819 is live on WhatsApp
-- Business, or every wa.me link on the site opens a chat nobody receives.
--
-- WHAT CHANGES
--   site_settings.phone_display    +94 77 106 6677  →  +94 70 282 8819
--   site_settings.phone_e164       +94771066677     →  +94702828819
--   site_settings.whatsapp_number  94771066677      →  94702828819
--
-- whatsapp_number is bare digits: wa.me needs no `+` and no spaces.
--
-- NOT CHANGED: drivers.phone (Gayan, +94771066677). That is the driver's own
-- phone, not the booking line, and stays as it is unless the owner says so.
--
-- SAFE TO RE-RUN. Idempotent, three upserts, no deletes.
-- ─────────────────────────────────────────────────────────────────────────────

insert into public.site_settings (key, value)
values ('phone_display', '+94 70 282 8819')
    on conflict (key) do update set value = excluded.value;

insert into public.site_settings (key, value)
values ('phone_e164', '+94702828819')
    on conflict (key) do update set value = excluded.value;

insert into public.site_settings (key, value)
values ('whatsapp_number', '94702828819')
    on conflict (key) do update set value = excluded.value;

-- ── Verify ───────────────────────────────────────────────────────────────────
-- select key, value from public.site_settings
--  where key in ('phone_display', 'phone_e164', 'whatsapp_number');
