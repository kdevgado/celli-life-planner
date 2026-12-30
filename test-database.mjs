// Minimum disposable project schemas for SQL and setup tests only.
export async function prepareDatabase(db) {
  await db.exec(`
 create role anon;
 create role authenticated;
 create schema auth;
 create schema storage;
 create table auth.users(id uuid primary key,email text unique,email_confirmed_at timestamptz);
 create function auth.uid() returns uuid language sql stable as $$
   select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
 $$;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(bucket_id text references storage.buckets, name text);
 alter table storage.objects enable row level security;
 create function storage.foldername(path text) returns text[] language sql immutable as $$
   select (string_to_array(path, '/'))[1:array_length(string_to_array(path,'/'),1)-1]
 $$;
 grant usage on schema auth,storage to authenticated,anon;
 grant select,insert,delete,update on storage.objects to authenticated,anon;
 create publication supabase_realtime;
 `);
}
