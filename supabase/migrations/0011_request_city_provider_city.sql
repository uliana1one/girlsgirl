-- City for open requests and provider service location.

alter table public.requests add column if not exists city text;

alter table public.profiles add column if not exists provider_city text;
