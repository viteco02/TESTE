-- Entrar com o usuário (com ou sem acento, ponto ou espaço) ou com o número da conta (23 ou 0023)
do $x$ declare n text := pg_get_functiondef('public.entrar(text,text)'::regprocedure); begin
n := replace(n, $a$declare c public.contas; t uuid;$a$, $a$declare c public.contas; t uuid; u text := lower(trim(coalesce(p_usuario,'')));$a$);
n := replace(n, $a$  select * into c from public.contas where usuario = lower(trim(p_usuario));$a$, $a$  u := regexp_replace(translate(u, 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc'), '\s+', '.', 'g');
  select * into c from public.contas where usuario = u;
  if c.id is null and u ~ '^[0-9]{1,6}$' then select * into c from public.contas where numero = u::int; end if;$a$);
n := replace(n, 'Usuário ou PIN incorreto.', 'Usuário, conta ou PIN incorreto.');
execute n; end $x$;
create index if not exists transacoes_lote on public.transacoes(lote);
create index if not exists transacoes_conta_em on public.transacoes(conta_id, criado_em desc);
alter role anon set statement_timeout = '8s';
