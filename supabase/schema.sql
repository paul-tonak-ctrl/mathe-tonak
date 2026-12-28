-- mathe-tonak · Datenbank für die Testklasse. In Supabase unter „SQL Editor“ einfügen und einmal ausführen.
-- Fotos und Namen werden nicht gespeichert.

-- Merkliste und Favoriten: eine Zeile je Konto, höchstens 100 KB
create table public.stand (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  daten jsonb not null check (octet_length(daten::text) <= 100000),
  geaendert timestamptz not null default now()
);
alter table public.stand enable row level security;
revoke all on public.stand from anon, authenticated;
grant select, insert, update, delete on public.stand to authenticated;
create policy "nur der eigene Stand" on public.stand for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Fotoerkennung: Anfragen je Konto und Tag (UTC, wie bei OpenRouter). Niemand kann die Tabelle von außen lesen oder ändern
create table public.ki_zaehler (
  tag date not null,
  user_id uuid not null references auth.users on delete cascade,
  anzahl int not null,
  primary key (tag, user_id)
);
alter table public.ki_zaehler enable row level security;
revoke all on public.ki_zaehler from anon, authenticated;

-- Zählt eine Anfrage und antwortet 'ok', 'person' (eigenes Limit erreicht) oder 'alle' (Tageslimit erreicht).
-- Nur für die Serverfunktion, nach geprüfter Anmeldung.
create function public.ki_anfrage(konto uuid, je_person int default 3, je_tag int default 50) returns text
language plpgsql security definer set search_path = '' as $$
declare heute date := (now() at time zone 'utc')::date;
begin
  perform pg_advisory_xact_lock(482193);   -- zwei Anfragen gleichzeitig dürfen das Limit nicht überschreiten
  delete from public.ki_zaehler where tag < heute;
  if coalesce((select sum(anzahl) from public.ki_zaehler where tag = heute), 0) >= je_tag then return 'alle'; end if;
  if coalesce((select anzahl from public.ki_zaehler where tag = heute and user_id = konto), 0) >= je_person then return 'person'; end if;
  insert into public.ki_zaehler values (heute, konto, 1)
    on conflict (tag, user_id) do update set anzahl = public.ki_zaehler.anzahl + 1;
  return 'ok';
end $$;
revoke execute on function public.ki_anfrage from public, anon, authenticated;
grant execute on function public.ki_anfrage to service_role;
