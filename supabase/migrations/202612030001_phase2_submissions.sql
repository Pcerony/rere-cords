begin;

create table public.phase2_submissions (
    id uuid primary key,
    submission_code text not null unique default ('RRC-P2-' || upper(replace(gen_random_uuid()::text, '-', ''))),
    author_name text check (char_length(author_name) <= 120),
    email text not null check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
    submission_type text not null check (submission_type in ('idea', 'sketch', 'link', 'work')),
    content_text text check (char_length(content_text) <= 2000),
    reference_url text check (char_length(reference_url) <= 2048 and reference_url ~* '^https?://'),
    has_files boolean not null default false,
    check (coalesce(content_text ~ '[^[:space:]]', false) or coalesce(reference_url <> '', false) or has_files),
    privacy_version text not null default '2026-12-03',
    privacy_accepted_at timestamptz not null default now(),
    payload_digest text not null check (payload_digest ~ '^[0-9a-f]{64}$'),
    reviewed boolean not null default false,
    reviewed_at timestamptz,
    reviewed_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now()
);
create index phase2_submissions_created_idx on public.phase2_submissions(created_at desc, id);
alter table public.phase2_submissions enable row level security;
revoke all on table public.phase2_submissions from public, anon, authenticated;
grant select on public.phase2_submissions to authenticated;
create policy phase2_admin_read on public.phase2_submissions for select to authenticated
    using (public.is_event_registration_admin());

create table public.phase2_submission_files (
    id uuid primary key default gen_random_uuid(),
    submission_id uuid not null references public.phase2_submissions(id) on delete cascade,
    object_path text not null unique,
    media_type text not null check (media_type in ('image/jpeg', 'image/png', 'image/webp')),
    byte_size integer not null check (byte_size between 1 and 5242880),
    sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$')
);
alter table public.phase2_submission_files enable row level security;
revoke all on table public.phase2_submission_files from public, anon, authenticated;
grant select on public.phase2_submission_files to authenticated;
create policy phase2_admin_read_files on public.phase2_submission_files for select to authenticated
    using (public.is_event_registration_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('phase2-submission-sketches', 'phase2-submission-sketches', false, 5242880,
    array['image/jpeg','image/png','image/webp']);
create policy phase2_admin_read_photo_objects on storage.objects for select to authenticated
    using (bucket_id = 'phase2-submission-sketches' and public.is_event_registration_admin()
        and exists (select 1 from public.phase2_submission_files where object_path = storage.objects.name));

-- Preserve existing storage grants; restrict access to this bucket even if other policies are added.
create policy phase2_protect_objects on storage.objects as restrictive for select to authenticated
    using (bucket_id <> 'phase2-submission-sketches' or (
        public.is_event_registration_admin()
        and exists (select 1 from public.phase2_submission_files where object_path = storage.objects.name)));
create policy phase2_no_anon_read on storage.objects as restrictive for select to anon
    using (bucket_id <> 'phase2-submission-sketches');
create policy phase2_no_client_insert on storage.objects as restrictive for insert to public
    with check (bucket_id <> 'phase2-submission-sketches');
create policy phase2_no_client_update on storage.objects as restrictive for update to public
    using (bucket_id <> 'phase2-submission-sketches') with check (bucket_id <> 'phase2-submission-sketches');
create policy phase2_no_client_delete on storage.objects as restrictive for delete to public
    using (bucket_id <> 'phase2-submission-sketches');

create function public.commit_phase2_submission(p_id uuid, p_payload jsonb, p_files jsonb, p_digest text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
    existing public.phase2_submissions;
    new_code text;
    file jsonb;
begin
    -- Serialize retries for one receipt; personal data never leaves this service-only function.
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_id::text, 0));
    select * into existing from public.phase2_submissions where id = p_id;
    if found then
        if existing.payload_digest is distinct from p_digest then
            raise exception 'Submission identity conflict' using errcode = '22023';
        end if;
        return jsonb_build_object('code', existing.submission_code, 'inserted', false);
    end if;
    if p_payload->'privacyAccepted' is distinct from 'true'::jsonb
       or p_payload->>'submissionId' is distinct from p_id::text
       or (case when jsonb_typeof(p_files) = 'array' then jsonb_array_length(p_files) > 3 else true end) then
        raise exception 'Invalid Phase 2 submission' using errcode = '22023';
    end if;
    insert into public.phase2_submissions
        (id, author_name, email, submission_type, content_text, reference_url, has_files, payload_digest)
    values (p_id, p_payload->>'authorName', p_payload->>'email', p_payload->>'submissionType',
        p_payload->>'contentText', p_payload->>'referenceUrl', jsonb_array_length(p_files) > 0, p_digest)
    returning submission_code into new_code;
    for file in select * from jsonb_array_elements(p_files) loop
        if left(file->>'path', 37) is distinct from (p_id::text || '/') then
            raise exception 'Invalid file path' using errcode = '22023';
        end if;
        insert into public.phase2_submission_files (submission_id, object_path, media_type, byte_size, sha256)
        values (p_id, file->>'path', file->>'type', (file->>'size')::integer, file->>'digest');
    end loop;
    return jsonb_build_object('code', new_code, 'inserted', true);
end;
$$;
revoke all on function public.commit_phase2_submission(uuid, jsonb, jsonb, text) from public, anon, authenticated;
grant execute on function public.commit_phase2_submission(uuid, jsonb, jsonb, text) to service_role;

create function public.admin_set_phase2_reviewed(p_id uuid, p_reviewed boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
    if not public.is_event_registration_admin() then
        raise exception 'Administrator access required' using errcode = '42501';
    end if;
    if p_reviewed is null then
        raise exception 'Invalid review status' using errcode = '22023';
    end if;
    update public.phase2_submissions set reviewed = p_reviewed, reviewed_at = case when p_reviewed then now() end,
        reviewed_by = case when p_reviewed then auth.uid() end
    where id = p_id;
    if not found then raise exception 'Submission not found' using errcode = 'P0002'; end if;
end;
$$;
revoke all on function public.admin_set_phase2_reviewed(uuid, boolean) from public, anon, authenticated;
grant execute on function public.admin_set_phase2_reviewed(uuid, boolean) to authenticated;

commit;
