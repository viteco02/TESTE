-- AgaBank v12: chamados, sugestões, avaliação, chuva, bloqueio, telão, presença, painel, rádio com login próprio
alter table public.contas drop constraint if exists contas_papel_check;
alter table public.contas add constraint contas_papel_check check (papel in ('cliente','gerente','radio'));
alter table public.contas add column if not exists congelada boolean not null default false, add column if not exists ultimo_acesso timestamptz,
  add column if not exists primeiro_acesso timestamptz, add column if not exists permissoes jsonb, add column if not exists boas_vindas_em timestamptz;
update public.contas set papel = 'radio' where radialista and papel = 'cliente' and saldo = 0;
alter table public.config add column if not exists placar_liberado boolean not null default false,
  add column if not exists avaliacao_abre timestamptz not null default '2027-02-09 18:00:00-03', add column if not exists avaliacao_modo text not null default 'auto' check (avaliacao_modo in ('auto','aberta','fechada')),
  add column if not exists avaliacao_premio int not null default 200, add column if not exists bloqueio jsonb not null default '{"ativo":false}', add column if not exists telao jsonb not null default '{"cena":"abertura"}';

create table if not exists public.chamados(id bigint generated always as identity primary key, conta_id uuid not null references public.contas(id) on delete cascade, tipo text not null check (tipo in ('pagamento','reclamacao','outro')),
  motivo text, assunto text not null, texto text, programacao text, valor_pedido int, status text not null default 'aberto' check (status in ('aberto','analise','aprovado','recusado','resolvido')), valor_pago int,
  atendido_por uuid references public.contas(id) on delete set null, atendido_em timestamptz, novo_cliente boolean not null default false, novo_gerente boolean not null default true, criado_em timestamptz not null default now(), atualizado_em timestamptz not null default now());
create index if not exists chamados_conta_idx on public.chamados(conta_id, atualizado_em desc);
create index if not exists chamados_status_idx on public.chamados(status, atualizado_em desc);
create table if not exists public.chamado_anexos(id bigint generated always as identity primary key, chamado_id bigint not null references public.chamados(id) on delete cascade, caminho text not null, mime text not null, tamanho bigint, enviado boolean not null default false, criado_em timestamptz not null default now());
create index if not exists chamado_anexos_idx on public.chamado_anexos(chamado_id);
create table if not exists public.chamado_msgs(id bigint generated always as identity primary key, chamado_id bigint not null references public.chamados(id) on delete cascade, autor uuid references public.contas(id) on delete set null, de_gerente boolean not null, texto text not null, criado_em timestamptz not null default now());
create index if not exists chamado_msgs_idx on public.chamado_msgs(chamado_id);
create table if not exists public.sugestoes(id bigint generated always as identity primary key, conta_id uuid not null references public.contas(id) on delete cascade, tipo text, texto text not null, anonimo boolean not null default false, status text not null default 'nova' check (status in ('nova','vamos','feita','nao')), resposta text, criado_em timestamptz not null default now());
create index if not exists sugestoes_conta_idx on public.sugestoes(conta_id, criado_em desc);
create table if not exists public.avaliacoes(conta_id uuid primary key references public.contas(id) on delete cascade, bom text, pena text, tal text, criado_em timestamptz not null default now());
create table if not exists public.chuvas(id bigint generated always as identity primary key, valor int not null check (valor between 1 and 1000), inicio timestamptz not null default now(), fim timestamptz not null, criado_por uuid references public.contas(id) on delete set null);
create table if not exists public.chuva_pegou(chuva_id bigint references public.chuvas(id) on delete cascade, conta_id uuid references public.contas(id) on delete cascade, em timestamptz not null default now(), primary key (chuva_id, conta_id));
do $$ declare t text; begin foreach t in array array['chamados','chamado_anexos','chamado_msgs','sugestoes','avaliacoes','chuvas','chuva_pegou'] loop
  execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from anon, authenticated', t); end loop; end $$;

-- avisos sem emoji (o app usa os próprios ícones)
create or replace function public._limpa_emoji(t text) returns text language sql immutable set search_path to '' as $f$
  select nullif(trim(regexp_replace(regexp_replace(t, '[\U0001F000-\U0001FBFF\u2600-\u27BF\u2B00-\u2BFF\u23E9-\u23FA\uFE0F\u200D]', '', 'g'), '\s{2,}', ' ', 'g')), '') $f$;
create or replace function public._notif_limpa() returns trigger language plpgsql set search_path to '' as $f$
begin new.titulo := coalesce(public._limpa_emoji(new.titulo), 'AgaBank'); new.corpo := public._limpa_emoji(new.corpo); return new; end $f$;
drop trigger if exists notif_limpa on public.notificacoes;
create trigger notif_limpa before insert on public.notificacoes for each row execute function public._notif_limpa();

/* ---------- presença, bloqueio e chuva ---------- */
create or replace function public._bloqueio_ativo() returns jsonb language sql stable security definer set search_path to '' as $f$
  select case when (bloqueio->>'ativo')::boolean and (bloqueio->>'ate' is null or (bloqueio->>'ate')::timestamptz > now()) then bloqueio end from public.config where id = 1 $f$;
create or replace function public.app_ping(p_token uuid, p_perm jsonb default null, p_bq text default null) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; b jsonb; ch json;
begin
  c := public._sessao(p_token);
  if c.ultimo_acesso is null or c.ultimo_acesso < now() - interval '40 seconds' or (p_perm is not null and p_perm is distinct from c.permissoes) then
    update public.contas set ultimo_acesso = now(), primeiro_acesso = coalesce(primeiro_acesso, now()), permissoes = case when jsonb_typeof(p_perm) = 'object' and length(p_perm::text) < 500 then p_perm else permissoes end where id = c.id; end if;
  if c.papel = 'cliente' then
    b := public._bloqueio_ativo(); if b is not null and b->>'desde' = p_bq then b := jsonb_build_object('ativo', true, 'mesma', true); end if;
    select json_build_object('id', x.id, 'valor', x.valor, 'fim', x.fim) into ch from public.chuvas x where x.fim > now() and not exists (select 1 from public.chuva_pegou p where p.chuva_id = x.id and p.conta_id = c.id) order by x.id desc limit 1;
  end if;
  return json_build_object('bloqueio', b, 'congelada', c.congelada, 'chuva', ch);
end $f$;
create or replace function public.pegar_chuva(p_token uuid, p_id bigint) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; ch public.chuvas; s int; n int;
begin
  c := public._sessao(p_token); if c.papel <> 'cliente' then return json_build_object('ok', false, 'acabou', true); end if;
  select * into ch from public.chuvas where id = p_id;
  if ch.id is null or now() > ch.fim + interval '10 seconds' then return json_build_object('ok', false, 'acabou', true); end if;
  insert into public.chuva_pegou(chuva_id, conta_id) values (ch.id, c.id) on conflict do nothing; get diagnostics n = row_count;
  if n = 0 then return json_build_object('ok', false, 'ja', true); end if;
  s := public._creditar(c.id, ch.valor, 'Chuva de Agapix!', 'Você pegou a chuva de Agapix! +α$ ' || ch.valor, false);
  return json_build_object('ok', true, 'valor', ch.valor, 'saldo', s);
end $f$;
create or replace function public.ger_chuva(p_token uuid, p_valor int, p_segundos int) returns json language plpgsql security definer set search_path to '' as $f$
declare g public.contas; ch public.chuvas;
begin
  g := public._sessao(p_token, true); perform pg_advisory_xact_lock(7373);
  if p_valor is null or p_valor < 1 or p_valor > 1000 then raise exception 'O valor da chuva vai de α$ 1 a α$ 1.000 por pessoa.'; end if;
  if p_segundos is null or p_segundos < 10 or p_segundos > 3600 then raise exception 'Tempo inválido.'; end if;
  if exists (select 1 from public.chuvas where fim > now()) then raise exception 'Já tem uma chuva caindo agora.'; end if;
  insert into public.chuvas(valor, fim, criado_por) values (p_valor, now() + make_interval(secs => p_segundos), g.id) returning * into ch;
  return json_build_object('id', ch.id, 'fim', ch.fim, 'valor', ch.valor);
end $f$;
create or replace function public.ger_chuva_status(p_token uuid, p_id bigint) returns json language plpgsql security definer set search_path to '' as $f$
begin perform public._sessao_equipe(p_token);
  return (select json_build_object('id', x.id, 'valor', x.valor, 'fim', x.fim, 'pessoas', n, 'total', n * x.valor) from public.chuvas x, lateral (select count(*)::int n from public.chuva_pegou p where p.chuva_id = x.id) k where x.id = p_id);
end $f$;
create or replace function public.ger_bloqueio(p_token uuid, p_ativo boolean, p_motivo text, p_foto text, p_minutos int) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare g public.contas; b jsonb;
begin
  g := public._sessao(p_token, true); if length(coalesce(p_foto,'')) > 900000 then raise exception 'Foto grande demais.'; end if;
  if p_ativo then
    b := jsonb_build_object('ativo', true, 'motivo', left(coalesce(nullif(trim(coalesce(p_motivo,'')),''), 'Pausa no app'), 140), 'foto', nullif(p_foto,''), 'assinatura', split_part(g.nome,' ',1), 'desde', now(), 'ate', case when p_minutos > 0 then now() + make_interval(mins => least(p_minutos, 1440)) end);
    insert into public.notificacoes(conta_id, tipo, titulo, corpo) select id, 'aviso', 'App pausado', b->>'motivo' from public.contas where papel = 'cliente' and ativo;
  else b := '{"ativo":false}'; end if;
  update public.config set bloqueio = b where id = 1; return b;
end $f$;
create or replace function public.ger_congelar(p_token uuid, p_conta uuid, p_valor boolean) returns json language plpgsql security definer set search_path to '' as $f$
begin
  perform public._sessao(p_token, true); update public.contas set congelada = coalesce(p_valor,false) where id = p_conta and papel = 'cliente'; if not found then raise exception 'Conta não encontrada.'; end if;
  insert into public.notificacoes(conta_id, tipo, titulo, corpo) values (p_conta, 'aviso', case when p_valor then 'Sua conta foi congelada' else 'Sua conta foi liberada' end, case when p_valor then 'Por enquanto você não pode enviar nem receber transferências.' else 'Você já pode transferir de novo.' end);
  return json_build_object('congelada', coalesce(p_valor,false));
end $f$;
create or replace function public.ger_chamado_programacao(p_token uuid, p_mensagem text default null) returns json language plpgsql security definer set search_path to '' as $f$
declare n int;
begin perform public._sessao(p_token, true);
  insert into public.notificacoes(conta_id, tipo, titulo, corpo) select id, 'alerta_oracao', 'ALERTA: A PROGRAMAÇÃO VAI COMEÇAR', left(coalesce(nullif(trim(coalesce(p_mensagem,'')),''), 'A programação vai começar. Dirija-se agora ao local.'), 300) from public.contas where papel = 'cliente' and ativo;
  get diagnostics n = row_count; return json_build_object('pessoas', n); end $f$;
create or replace function public.boas_vindas(p_token uuid) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; s int;
begin c := public._sessao(p_token); if c.papel <> 'cliente' then return json_build_object('ok', false, 'ja', true); end if;
  update public.contas set boas_vindas_em = now() where id = c.id and boas_vindas_em is null; if not found then return json_build_object('ok', false, 'ja', true); end if;
  s := public._creditar(c.id, 100, 'Presente de boas-vindas do AgaBank', 'Bem-vindo(a) ao AgaBank!', false); return json_build_object('ok', true, 'valor', 100, 'saldo', s); end $f$;

/* ---------- telão ---------- */
create or replace function public.ger_telao(p_token uuid, p_telao jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare t jsonb; begin perform public._sessao_equipe(p_token); if length(coalesce(p_telao,'{}')::text) > 20000 then raise exception 'Conteúdo grande demais para o telão.'; end if;
  t := coalesce(p_telao, '{}') || jsonb_build_object('em', now()); update public.config set telao = t where id = 1; return t; end $f$;
create or replace function public.ger_telao_ver(p_token uuid) returns jsonb language plpgsql security definer set search_path to '' as $f$
begin perform public._sessao_equipe(p_token); return (select telao from public.config where id = 1); end $f$;

/* ---------- pessoas e painel ---------- */
create or replace function public.ger_pessoas(p_token uuid) returns json language plpgsql security definer set search_path to '' as $f$
begin perform public._sessao_equipe(p_token);
  return coalesce((select json_agg(x order by x.nome) from (select id, numero, nome, usuario, grupo, saldo, papel, nivel, ativo, radialista, sexo, congelada, ultimo_acesso, permissoes, (primeiro_acesso is not null) as ja_entrou from public.contas) x), '[]'); end $f$;
create or replace function public.ger_pessoa(p_token uuid, p_conta uuid) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas;
begin perform public._sessao_equipe(p_token); select * into c from public.contas where id = p_conta; if c.id is null then raise exception 'Conta não encontrada.'; end if;
  return json_build_object('id', c.id, 'nome', c.nome, 'usuario', c.usuario, 'numero', c.numero, 'grupo', c.grupo, 'saldo', c.saldo, 'ativo', c.ativo, 'congelada', c.congelada, 'ultimo_acesso', c.ultimo_acesso, 'permissoes', c.permissoes, 'primeiro_acesso', c.primeiro_acesso,
    'recebido', (select coalesce(sum(valor),0) from public.transacoes where conta_id = c.id and valor > 0), 'gasto', (select coalesce(-sum(valor),0) from public.transacoes where conta_id = c.id and valor < 0),
    'presencas', coalesce((select json_agg(x) from (select a.titulo, p.criado_em as em, p.pontual from public.presencas p join public.atividades a on a.id = p.atividade_id where p.conta_id = c.id order by p.criado_em desc) x), '[]'),
    'games', (select json_build_object('partidas', count(*), 'ganho', coalesce(sum(pago),0)) from public.games_premios where conta_id = c.id),
    'conquistas', coalesce((select json_agg(codigo) from public.conquistas where conta_id = c.id), '[]'),
    'extrato', coalesce((select json_agg(x) from (select t.id, t.lote, t.valor, t.saldo_apos, t.descricao, t.criado_em, (t.gerente_id is not null) as do_gerente, (t.foto_id is not null) as tem_foto, g.nome as gerente from public.transacoes t left join public.contas g on g.id = t.gerente_id where t.conta_id = c.id order by t.id desc limit 80) x), '[]')); end $f$;
create or replace function public.ger_painel(p_token uuid) returns json language plpgsql security definer set search_path to '' as $f$
declare ini timestamptz := date_trunc('day', now() at time zone 'America/Fortaleza') at time zone 'America/Fortaleza';
begin perform public._sessao_equipe(p_token);
  return (with cl as (select * from public.contas where papel = 'cliente' and ativo),
    t as (select tr.*, extract(hour from tr.criado_em at time zone 'America/Fortaleza')::int as hr, tr.descricao like 'Recebido de %' as rec, tr.descricao like 'Enviado para %' as env from public.transacoes tr join cl on cl.id = tr.conta_id where tr.criado_em >= ini and not tr.estornado and coalesce(tr.descricao,'') not like 'Estorno:%')
    select json_build_object('circulacao', (select coalesce(sum(saldo),0) from cl), 'clientes', (select count(*) from cl), 'zerados', (select count(*) from cl where saldo = 0),
      'pago_hoje', (select coalesce(sum(valor),0) from t where valor > 0 and gerente_id is not null), 'ganho_hoje', (select coalesce(sum(valor),0) from t where valor > 0 and rec is not true),
      'retirado_hoje', (select coalesce(-sum(valor),0) from t where valor < 0 and gerente_id is not null), 'transf_hoje', (select coalesce(sum(valor),0) from t where rec), 'n_transf_hoje', (select count(*) from t where rec),
      'n_pag_hoje', (select count(distinct coalesce(lote::text, id::text)) from t where gerente_id is not null),
      'mais_rico', (select json_build_object('nome', nome, 'saldo', saldo, 'grupo', grupo) from cl order by saldo desc, nome limit 1),
      'top', coalesce((select json_agg(x) from (select nome, saldo, grupo from cl order by saldo desc, nome limit 5) x), '[]'),
      'equipes', coalesce((select json_agg(x) from (select coalesce(grupo,'Sem equipe') as grupo, sum(saldo)::int as saldo, count(*)::int as membros from cl group by 1 order by 2 desc) x), '[]'),
      'por_hora', (select json_agg(json_build_object('h', h, 'ganho', coalesce((select sum(valor) from t where hr = h and valor > 0 and rec is not true),0), 'transf', coalesce((select sum(valor) from t where hr = h and rec),0), 'retirado', coalesce((select -sum(valor) from t where hr = h and valor < 0 and gerente_id is not null),0)) order by h) from generate_series(0,23) h),
      'alertas', coalesce((select json_agg(x) from (select a.titulo, a.criado_em, c.nome from public.alertas a join public.contas c on c.id = a.conta_id where a.criado_em > now() - interval '1 day' order by a.criado_em desc limit 8) x), '[]'),
      'acesso', json_build_object('hoje', (select count(*) from cl where ultimo_acesso >= ini), 'agora', (select count(*) from cl where ultimo_acesso > now() - interval '2 minutes'), 'nunca', (select count(*) from cl where primeiro_acesso is null),
        'sem_perm', (select count(*) from cl where permissoes::text like '%false%'), 'congeladas', (select count(*) from cl where congelada)),
      'recentes', coalesce((select json_agg(x) from (select c.nome, tr.valor, tr.descricao, tr.criado_em from public.transacoes tr join public.contas c on c.id = tr.conta_id where tr.gerente_id is not null order by tr.id desc limit 8) x), '[]'),
      'bloqueio', coalesce(public._bloqueio_ativo(), '{"ativo":false}'), 'chuva', (select json_build_object('id', id, 'valor', valor, 'fim', fim) from public.chuvas where fim > now() order by id desc limit 1), 'atualizado', now())); end $f$;

/* ---------- chamados ---------- */
create or replace function public._chamado_json(h public.chamados) returns json language sql stable security definer set search_path to '' as $f$
  select json_build_object('id', h.id, 'conta_id', h.conta_id, 'tipo', h.tipo, 'motivo', h.motivo, 'assunto', h.assunto, 'texto', h.texto, 'programacao', h.programacao, 'valor_pedido', h.valor_pedido, 'status', h.status, 'valor_pago', h.valor_pago, 'atendido_em', h.atendido_em, 'novo_cliente', h.novo_cliente, 'novo_gerente', h.novo_gerente, 'criado_em', h.criado_em, 'atualizado_em', h.atualizado_em,
    'atendido_por', (select nome from public.contas where id = h.atendido_por), 'nome', c.nome, 'numero', c.numero, 'grupo', c.grupo, 'saldo', c.saldo,
    'anexos', coalesce((select json_agg(json_build_object('id', a.id, 'caminho', a.caminho, 'mime', a.mime, 'tamanho', a.tamanho, 'enviado', true) order by a.id) from public.chamado_anexos a where a.chamado_id = h.id and a.enviado), '[]'),
    'msgs', coalesce((select json_agg(json_build_object('id', m.id, 'autor', x.nome, 'de_gerente', m.de_gerente, 'texto', m.texto, 'criado_em', m.criado_em) order by m.id) from public.chamado_msgs m left join public.contas x on x.id = m.autor where m.chamado_id = h.id), '[]')) from public.contas c where c.id = h.conta_id $f$;
create or replace function public.chamado_abrir(p_token uuid, p_tipo text, p_motivo text, p_assunto text, p_texto text, p_programacao text default null, p_valor int default null) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; h public.chamados;
begin c := public._sessao(p_token); if c.papel <> 'cliente' then raise exception 'Chamados são para os acampantes.'; end if; perform 1 from public.contas where id = c.id for update;
  if length(trim(coalesce(p_assunto,''))) < 3 then raise exception 'Escreva um assunto para o chamado.'; end if;
  if p_tipo = 'pagamento' and (p_valor is null or p_valor < 1 or p_valor > 200) then raise exception 'Informe quanto você está pedindo (de α$ 1 a α$ 200).'; end if;
  if (select count(*) from public.chamados where conta_id = c.id and status in ('aberto','analise')) >= 5 then raise exception 'Você já tem 5 chamados esperando resposta. Aguarde o gerente responder.'; end if;
  insert into public.chamados(conta_id, tipo, motivo, assunto, texto, programacao, valor_pedido) values (c.id, p_tipo, left(p_motivo,80), left(trim(p_assunto),120), left(trim(coalesce(p_texto,'')),1500), left(nullif(trim(coalesce(p_programacao,'')),''),80), case when p_tipo = 'pagamento' then p_valor end) returning * into h;
  perform public._notificar_gerentes('chamado', 'Novo chamado #' || h.id, c.nome || ': ' || h.assunto || case when h.tipo = 'pagamento' then ' · pede α$ ' || p_valor else '' end, true);
  return json_build_object('id', h.id); end $f$;
create or replace function public.chamado_meus(p_token uuid) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; begin c := public._sessao(p_token); return coalesce((select json_agg(public._chamado_json(h) order by h.atualizado_em desc) from public.chamados h where h.conta_id = c.id), '[]'); end $f$;
create or replace function public.chamado_visto(p_token uuid, p_id bigint) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; begin c := public._sessao(p_token);
  if c.papel = 'gerente' then update public.chamados set novo_gerente = false where id = p_id; else update public.chamados set novo_cliente = false where id = p_id and conta_id = c.id; end if; return json_build_object('ok', true); end $f$;
create or replace function public.chamado_msg(p_token uuid, p_id bigint, p_texto text) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; h public.chamados; eq boolean;
begin c := public._sessao(p_token); eq := c.papel = 'gerente'; select * into h from public.chamados where id = p_id and (eq or conta_id = c.id) for update;
  if h.id is null then raise exception 'Chamado não encontrado.'; end if; if trim(coalesce(p_texto,'')) = '' then raise exception 'Escreva a mensagem.'; end if;
  if not eq and h.status not in ('aberto','analise') then raise exception 'Este chamado já foi encerrado. Abra outro, se precisar.'; end if;
  insert into public.chamado_msgs(chamado_id, autor, de_gerente, texto) values (h.id, c.id, eq, left(trim(p_texto),1000));
  update public.chamados set atualizado_em = now(), novo_cliente = case when eq then true else novo_cliente end, novo_gerente = case when eq then novo_gerente else true end, status = case when eq and status = 'aberto' then 'analise' else status end where id = h.id returning * into h;
  if eq then insert into public.notificacoes(conta_id, tipo, titulo, corpo) values (h.conta_id, 'chamado', 'Resposta no seu chamado #' || h.id, left(trim(p_texto),200));
  else perform public._notificar_gerentes('chamado', 'Mensagem no chamado #' || h.id, c.nome || ': ' || left(trim(p_texto),160), true); end if;
  return public._chamado_json(h); end $f$;
create or replace function public.ger_chamados(p_token uuid, p_filtro text default 'abertos') returns json language plpgsql security definer set search_path to '' as $f$
begin perform public._sessao_equipe(p_token);
  return json_build_object('lista', coalesce((select json_agg(public._chamado_json(h) order by (h.status in ('aberto','analise')) desc, (h.status = 'aberto') desc, h.atualizado_em desc) from (select * from public.chamados where coalesce(p_filtro,'abertos') = 'todos' or (coalesce(p_filtro,'abertos') = 'abertos') = (status in ('aberto','analise')) order by atualizado_em desc limit 200) h), '[]'),
    'contagem', (select json_build_object('abertos', count(*), 'novos', count(*) filter (where novo_gerente), 'pagamento', count(*) filter (where tipo = 'pagamento'), 'reclamacao', count(*) filter (where tipo = 'reclamacao')) from public.chamados where status in ('aberto','analise'))); end $f$;
create or replace function public.ger_chamado_decidir(p_token uuid, p_id bigint, p_acao text, p_valor int default null, p_resposta text default null) returns json language plpgsql security definer set search_path to '' as $f$
declare g public.contas; h public.chamados; r text := nullif(trim(coalesce(p_resposta,'')),''); s int; mx int; l uuid := gen_random_uuid();
begin g := public._sessao_equipe(p_token); select * into h from public.chamados where id = p_id for update; if h.id is null then raise exception 'Chamado não encontrado.'; end if;
  if h.status not in ('aberto','analise') then raise exception 'Este chamado já foi encerrado.'; end if; if p_acao not in ('aprovar','recusar','resolver') then raise exception 'Opção desconhecida.'; end if;
  if p_acao = 'aprovar' then
    if p_valor is null or p_valor < 1 or p_valor > 500 then raise exception 'Valor inválido.'; end if;
    select subgerente_max into mx from public.config where id = 1; if g.nivel = 'sub' and p_valor > mx then raise exception 'O subgerente pode pagar no máximo α$ % por pessoa.', mx; end if;
    update public.contas set saldo = saldo + p_valor where id = h.conta_id returning saldo into s;
    insert into public.transacoes(conta_id, valor, saldo_apos, descricao, gerente_id, lote) values (h.conta_id, p_valor, s, 'Chamado #' || h.id || ': ' || h.assunto, g.id, l);
  end if;
  if r is not null then insert into public.chamado_msgs(chamado_id, autor, de_gerente, texto) values (h.id, g.id, true, left(r,1000)); end if;
  update public.chamados set status = case p_acao when 'aprovar' then 'aprovado' when 'recusar' then 'recusado' else 'resolvido' end, valor_pago = case when p_acao = 'aprovar' then p_valor end, atendido_por = g.id, atendido_em = now(), atualizado_em = now(), novo_cliente = true, novo_gerente = false where id = h.id returning * into h;
  insert into public.notificacoes(conta_id, tipo, titulo, corpo) values (h.conta_id, case when p_acao = 'aprovar' then 'credito' else 'chamado' end, case p_acao when 'aprovar' then 'Chamado aprovado! +α$ ' || p_valor when 'recusar' then 'Chamado #' || h.id || ' recusado' else 'Chamado #' || h.id || ' resolvido' end, coalesce(left(r,200), h.assunto) || case when p_acao = 'aprovar' then ' · saldo α$ ' || s else '' end);
  return public._chamado_json(h); end $f$;
create or replace function public.chamado_anexo_preparar(p_token uuid, p_chamado bigint, p_mime text, p_tamanho bigint, p_ext text) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; h public.chamados; cam text; novo bigint;
begin c := public._sessao(p_token); select * into h from public.chamados where id = p_chamado and conta_id = c.id for update; if h.id is null then raise exception 'Chamado não encontrado.'; end if;
  if coalesce(p_mime,'') !~ '^(image|video)/' then raise exception 'Anexe só fotos ou vídeos.'; end if; if coalesce(p_tamanho,0) > 52428800 then raise exception 'Arquivo grande demais (máximo 50 MB).'; end if;
  if (select count(*) from public.chamado_anexos where chamado_id = h.id) >= 6 then raise exception 'Cada chamado aceita até 6 anexos.'; end if;
  cam := 'chamados/' || h.id || '/' || replace(gen_random_uuid()::text,'-','') || '.' || lower(left(coalesce(nullif(regexp_replace(coalesce(p_ext,''),'[^a-zA-Z0-9]','','g'),''),'bin'),5));
  insert into public.chamado_anexos(chamado_id, caminho, mime, tamanho) values (h.id, cam, p_mime, p_tamanho) returning id into novo; return json_build_object('id', novo, 'caminho', cam); end $f$;
create or replace function public.chamado_anexo_ok(p_token uuid, p_id bigint) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; begin c := public._sessao(p_token); update public.chamado_anexos a set enviado = true from public.chamados h where a.id = p_id and h.id = a.chamado_id and h.conta_id = c.id; return json_build_object('ok', found); end $f$;

/* ---------- sugestões e avaliação ---------- */
create or replace function public.sugestoes_minhas(p_token uuid) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; begin c := public._sessao(p_token); return coalesce((select json_agg(x) from (select id, tipo, texto, anonimo, status, resposta, criado_em from public.sugestoes where conta_id = c.id order by id desc) x), '[]'); end $f$;
create or replace function public.sugestao_enviar(p_token uuid, p_tipo text, p_texto text, p_anonimo boolean default false) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; begin c := public._sessao(p_token); if c.papel <> 'cliente' then raise exception 'A caixa é para os acampantes.'; end if; if length(trim(coalesce(p_texto,''))) < 8 then raise exception 'Conte um pouco mais da sua ideia.'; end if;
  if (select count(*) from public.sugestoes where conta_id = c.id and criado_em > now() - interval '1 day') >= 10 then raise exception 'Você já mandou 10 sugestões hoje. Amanhã tem mais!'; end if;
  insert into public.sugestoes(conta_id, tipo, texto, anonimo) values (c.id, left(p_tipo,30), left(trim(p_texto),600), coalesce(p_anonimo,false)); perform public._notificar_gerentes('sugestao', 'Sugestão nova', left(trim(p_texto),90), true); perform public._verificar_conquistas(c.id); return '{}'; end $f$;
create or replace function public.ger_sugestoes(p_token uuid) returns json language plpgsql security definer set search_path to '' as $f$
begin perform public._sessao_equipe(p_token); return coalesce((select json_agg(x) from (select s.id, s.tipo, s.texto, s.anonimo, s.status, s.resposta, s.criado_em, case when not s.anonimo then c.nome end as nome, case when not s.anonimo then c.grupo end as grupo from public.sugestoes s join public.contas c on c.id = s.conta_id order by s.id desc limit 300) x), '[]'); end $f$;
create or replace function public.ger_sugestao_responder(p_token uuid, p_id bigint, p_status text, p_resposta text default null) returns json language plpgsql security definer set search_path to '' as $f$
declare s public.sugestoes; begin perform public._sessao_equipe(p_token); if p_status not in ('vamos','feita','nao') then raise exception 'Opção desconhecida.'; end if;
  update public.sugestoes set status = p_status, resposta = left(nullif(trim(coalesce(p_resposta,'')),''),400) where id = p_id returning * into s; if s.id is null then raise exception 'Sugestão não encontrada.'; end if;
  insert into public.notificacoes(conta_id, tipo, titulo, corpo) values (s.conta_id, 'sugestao', case p_status when 'vamos' then 'Sua sugestão foi aceita!' when 'feita' then 'Sua sugestão virou realidade!' else 'Sua sugestão foi respondida' end, coalesce(s.resposta, left(s.texto,200))); return '{}'; end $f$;
create or replace function public._avaliacao_aberta() returns boolean language sql stable security definer set search_path to '' as $f$ select avaliacao_modo = 'aberta' or (avaliacao_modo = 'auto' and now() >= avaliacao_abre) from public.config where id = 1 $f$;
create or replace function public.avaliacao(p_token uuid) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; cf public.config; r public.avaliacoes; begin c := public._sessao(p_token); select * into cf from public.config where id = 1; select * into r from public.avaliacoes where conta_id = c.id;
  return json_build_object('abre_em', cf.avaliacao_abre, 'modo', cf.avaliacao_modo, 'premio', cf.avaliacao_premio, 'aberta', public._avaliacao_aberta(), 'agora', now(), 'enviada', r.conta_id is not null, 'resposta', case when r.conta_id is not null then json_build_object('bom', r.bom, 'pena', r.pena, 'tal', r.tal) end); end $f$;
create or replace function public.avaliacao_enviar(p_token uuid, p_bom text, p_pena text, p_tal text) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas; pr int; n int; begin c := public._sessao(p_token); if c.papel <> 'cliente' then raise exception 'A avaliação é para os acampantes.'; end if; if not public._avaliacao_aberta() then raise exception 'A avaliação não está aberta.'; end if;
  if trim(coalesce(p_bom,'') || coalesce(p_pena,'') || coalesce(p_tal,'')) = '' then raise exception 'Escreva a sua avaliação.'; end if;
  insert into public.avaliacoes(conta_id, bom, pena, tal) values (c.id, left(p_bom,2000), left(p_pena,2000), left(p_tal,2000)) on conflict do nothing; get diagnostics n = row_count; if n = 0 then raise exception 'Você já enviou a sua avaliação.'; end if;
  select avaliacao_premio into pr from public.config where id = 1; perform public._creditar(c.id, pr, 'Avaliação do retiro', 'Agapix recebido! +α$ ' || pr); return json_build_object('premio', pr); end $f$;
create or replace function public.ger_avaliacoes(p_token uuid) returns json language plpgsql security definer set search_path to '' as $f$
begin perform public._sessao_equipe(p_token); return json_build_object('total', (select count(*) from public.contas where papel = 'cliente' and ativo), 'respostas', coalesce((select json_agg(x) from (select c.id, c.nome, c.grupo, a.bom, a.pena, a.tal, a.criado_em from public.avaliacoes a join public.contas c on c.id = a.conta_id order by a.criado_em desc) x), '[]')); end $f$;
create or replace function public.ger_avaliacao_liberar(p_token uuid, p_valor boolean) returns json language plpgsql security definer set search_path to '' as $f$
declare era boolean; pr int; begin perform public._sessao(p_token, true); era := public._avaliacao_aberta();
  update public.config set avaliacao_modo = case when p_valor then 'aberta' when now() >= avaliacao_abre then 'fechada' else 'auto' end where id = 1 returning avaliacao_premio into pr;
  if p_valor and not era then insert into public.notificacoes(conta_id, tipo, titulo, corpo) select id, 'avaliacao', 'Que bom, Que pena, Que tal', 'A avaliação do retiro está aberta. Responda e ganhe α$ ' || pr || '!' from public.contas c where papel = 'cliente' and ativo and not exists (select 1 from public.avaliacoes a where a.conta_id = c.id); end if; return '{}'; end $f$;
create or replace function public.ger_amigos_lembrar(p_token uuid) returns json language plpgsql security definer set search_path to '' as $f$
declare n int; begin perform public._sessao(p_token, true);
  insert into public.notificacoes(conta_id, tipo, titulo, corpo) select id, 'amigo', 'Descubra o seu amigo de oração', 'Alguém está esperando a sua oração. Abra em Espiritual › Amigo de oração.' from public.contas c where papel = 'cliente' and ativo and not exists (select 1 from public.amigos_oracao a where a.conta_id = c.id); get diagnostics n = row_count; return json_build_object('avisados', n); end $f$;
