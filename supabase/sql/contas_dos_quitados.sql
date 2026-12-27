-- contas dos quitados (aplicado em 27/12/2026 pela migração contas_dos_quitados)
create table if not exists public.financeiro_quitados(key text primary key check (key ~ '^[A-Za-z0-9_-]{1,60}$'), nome text not null check (length(nome) between 2 and 120), quitado boolean not null default true, conta_id uuid unique references public.contas(id) on delete set null, atualizado timestamptz not null default now());
alter table public.financeiro_quitados enable row level security;
revoke all on public.financeiro_quitados from anon, authenticated;
alter table public.config add column if not exists financeiro_em timestamptz;

CREATE OR REPLACE FUNCTION public._financeiro_receber(p_pessoas jsonb)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare n int;
begin
  if jsonb_typeof(p_pessoas) <> 'array' then raise exception 'Lista inválida.'; end if;
  insert into public.financeiro_quitados(key, nome) select x->>'key', trim(x->>'nome') from jsonb_array_elements(p_pessoas) x
    on conflict (key) do update set nome = excluded.nome, quitado = true, atualizado = now();
  update public.financeiro_quitados q set quitado = false, atualizado = now()
   where q.quitado and not exists (select 1 from jsonb_array_elements(p_pessoas) x where x->>'key' = q.key);
  update public.config set financeiro_em = now() where id = (select min(id) from public.config);
  select count(*) into n from public.financeiro_quitados where quitado;
  return json_build_object('quitados', n, 'sem_conta', (select count(*) from public.financeiro_quitados where quitado and conta_id is null));
end $function$
;

CREATE OR REPLACE FUNCTION public.ger_criar_quitados(p_token uuid, p_pessoas jsonb)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare p jsonb; q public.financeiro_quitados; r json; res jsonb := '[]'::jsonb;
begin
  perform public._sessao(p_token, true);
  if jsonb_typeof(p_pessoas) <> 'array' or jsonb_array_length(p_pessoas) = 0 then raise exception 'Lista vazia.'; end if;
  if jsonb_array_length(p_pessoas) > 300 then raise exception 'No máximo 300 pessoas por vez.'; end if;
  for p in select * from jsonb_array_elements(p_pessoas) loop
    begin
      select * into q from public.financeiro_quitados where key = p->>'key' for update;
      if q.key is null or not q.quitado then raise exception 'não está mais quitada no financeiro'; end if;
      if q.conta_id is not null then raise exception 'já tem conta'; end if;
      r := public.ger_criar_conta(p_token, p->>'nome', p->>'usuario', p->>'pin', p->>'grupo', 'cliente');
      update public.financeiro_quitados set conta_id = (r->>'id')::uuid where key = q.key;
      res := res || jsonb_build_object('key', p->>'key', 'nome', p->>'nome', 'ok', true, 'numero', (r->>'numero')::int);
    exception when others then
      res := res || jsonb_build_object('key', p->>'key', 'nome', p->>'nome', 'ok', false, 'erro', sqlerrm);
    end;
  end loop;
  return res::json;
end $function$
;

CREATE OR REPLACE FUNCTION public.ger_financeiro(p_token uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  perform public._sessao(p_token, true);
  return json_build_object('atualizado', (select financeiro_em from public.config order by id limit 1),
    'pessoas', coalesce((select json_agg(json_build_object('key', key, 'nome', nome, 'conta_id', conta_id) order by nome) from public.financeiro_quitados where quitado), '[]'::json));
end $function$
;

CREATE OR REPLACE FUNCTION public.ger_quitado_ligar(p_token uuid, p_key text, p_conta uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  perform public._sessao(p_token, true);
  if not exists (select 1 from public.contas where id = p_conta and papel = 'cliente') then raise exception 'Conta não encontrada.'; end if;
  if exists (select 1 from public.financeiro_quitados where conta_id = p_conta and key <> p_key) then raise exception 'Essa conta já é de outra pessoa do financeiro.'; end if;
  update public.financeiro_quitados set conta_id = p_conta where key = p_key and quitado and conta_id is null;
  if not found then raise exception 'Essa pessoa já tem conta ou saiu da lista.'; end if;
  return '{}'::json;
end $function$
;

revoke all on function public._financeiro_receber(jsonb) from public, anon, authenticated;
revoke all on function public.ger_financeiro(uuid), public.ger_quitado_ligar(uuid,text,uuid), public.ger_criar_quitados(uuid,jsonb) from public;
grant execute on function public.ger_financeiro(uuid), public.ger_quitado_ligar(uuid,text,uuid), public.ger_criar_quitados(uuid,jsonb) to anon, authenticated, service_role;
