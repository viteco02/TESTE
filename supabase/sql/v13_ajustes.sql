-- AgaBank v13: ajustes em funções existentes, níveis na Forca e na Memória, banco de perguntas com nível
CREATE OR REPLACE FUNCTION public.minha_conta(p_token uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c public.contas; cf public.config;
begin
  c := public._sessao(p_token);
  select * into cf from public.config where id = 1;
  return json_build_object(
    'nome', c.nome, 'usuario', c.usuario, 'numero', c.numero, 'grupo', c.grupo,
    'saldo', c.saldo, 'papel', c.papel, 'nivel', c.nivel, 'canal', c.canal, 'criado_em', c.criado_em,
    'ranking_publico', cf.ranking_publico, 'placar_liberado', cf.placar_liberado, 'congelada', c.congelada, 'retrospectiva', cf.retrospectiva_liberada, 'limite_dia', cf.limite_transf_dia,
    'extrato', coalesce((select json_agg(x) from (
       select t.id, t.lote, t.valor, t.saldo_apos, t.descricao, t.criado_em, (t.gerente_id is not null) as do_gerente,
              (t.foto_id is not null) as tem_foto
         from public.transacoes t where t.conta_id = c.id
        order by t.criado_em desc, t.id desc limit 300) x), '[]'::json));
end $function$;

CREATE OR REPLACE FUNCTION public.transferir(p_token uuid, p_destino uuid, p_valor integer, p_mensagem text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c public.contas; o public.contas; d public.contas; l uuid := gen_random_uuid(); msg text := nullif(trim(coalesce(p_mensagem,'')),'');
  tid bigint; lim int; hoje int; ini timestamptz := (date_trunc('day', now() at time zone 'America/Fortaleza') at time zone 'America/Fortaleza');
  n_rem int; n_mesmo int;
begin
  c := public._sessao(p_token);
  if c.papel <> 'cliente' then raise exception 'Use o painel do gerente para movimentar Agapix.'; end if;
  if c.congelada then raise exception 'Sua conta está congelada pelo gerente. Procure a liderança.'; end if;
  if public._bloqueio_ativo() is not null then raise exception 'O app está pausado pelo gerente.'; end if;
  if p_valor is null or p_valor <= 0 then raise exception 'Informe um valor maior que zero.'; end if;
  if p_destino = c.id then raise exception 'Você não pode transferir para você mesmo.'; end if;
  select limite_transf_dia into lim from public.config where id = 1;
  if lim is not null then
    select coalesce(-sum(valor),0) into hoje from public.transacoes
     where conta_id = c.id and valor < 0 and descricao like 'Enviado para %' and criado_em >= ini;
    if hoje + p_valor > lim then
      raise exception 'Limite diário de transferência: α$ %. Hoje você já enviou α$ % (pode enviar mais α$ %).', lim, hoje, greatest(lim - hoje, 0);
    end if;
  end if;
  perform 1 from public.contas where id in (c.id, p_destino) order by id for update;
  select * into o from public.contas where id = c.id;
  select * into d from public.contas where id = p_destino and papel = 'cliente' and ativo;
  if d.id is null then raise exception 'Conta de destino não encontrada.'; end if;
  if d.congelada then raise exception 'A conta de destino está congelada no momento.'; end if;
  if o.saldo < p_valor then raise exception 'Saldo insuficiente. Você tem % Agapix.', o.saldo; end if;
  update public.contas set saldo = saldo - p_valor where id = o.id;
  update public.contas set saldo = saldo + p_valor where id = d.id;
  insert into public.transacoes(conta_id, valor, saldo_apos, descricao, lote)
    values (o.id, -p_valor, o.saldo - p_valor, 'Enviado para ' || d.nome || coalesce(' · ' || msg, ''), l) returning id into tid;
  insert into public.transacoes(conta_id, valor, saldo_apos, descricao, lote)
    values (d.id,  p_valor, d.saldo + p_valor, 'Recebido de ' || o.nome || coalesce(' · ' || msg, ''), l);
  insert into public.notificacoes(conta_id, tipo, titulo, corpo) values
    (d.id, 'recebido', o.nome || ' te enviou α$ ' || p_valor, coalesce('"' || msg || '" · ', '') || 'saldo α$ ' || (d.saldo + p_valor));
  perform public._notificar_gerentes('transferencia', 'Transferência: α$ ' || p_valor,
    o.nome || ' → ' || d.nome || coalesce(' · ' || msg, ''), true);
  -- alertas de suspeita (só avisa o gerente, não bloqueia)
  select count(distinct t2.conta_id) into n_rem from public.transacoes t1 join public.transacoes t2 on t2.lote = t1.lote and t2.conta_id <> t1.conta_id
   where t1.conta_id = d.id and t1.descricao like 'Recebido de %' and t1.criado_em > now() - interval '30 minutes';
  select count(*) into n_mesmo from public.transacoes t1 join public.transacoes t2 on t2.lote = t1.lote and t2.conta_id = d.id
   where t1.conta_id = o.id and t1.descricao like 'Enviado para %' and t1.criado_em > now() - interval '1 hour';
  if n_rem >= 4 then
    perform public._alerta('Atenção: ' || d.nome || ' recebeu de ' || n_rem || ' pessoas em 30 min', 'Pode ser normal, mas vale conferir se ninguém está sendo pressionado a transferir.', d.id);
  end if;
  if p_valor >= 30 and p_valor >= 0.8 * o.saldo then
    perform public._alerta('Atenção: ' || o.nome || ' transferiu quase tudo', 'Enviou α$ ' || p_valor || ' de α$ ' || o.saldo || ' para ' || d.nome || '.', o.id);
  end if;
  if n_mesmo >= 3 then
    perform public._alerta('Atenção: ' || o.nome || ' → ' || d.nome || ' ' || n_mesmo || 'x em 1 hora', 'Transferências repetidas para a mesma pessoa.', o.id);
  end if;
  perform public._verificar_conquistas(o.id);
  return json_build_object('saldo', o.saldo - p_valor, 'para', d.nome, 'id', tid, 'lote', l, 'criado_em', now());
end $function$;

CREATE OR REPLACE FUNCTION public.placar(p_token uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if (public._sessao(p_token)).papel <> 'gerente' and not (select placar_liberado from public.config where id = 1) then raise exception 'O placar ainda não foi liberado.'; end if;
  return json_build_object(
    'equipes', coalesce((select json_agg(x order by x.total desc, x.grupo) from (
      select coalesce(c.grupo,'Sem equipe') as grupo, sum(c.saldo)::int as total, count(*)::int as pessoas,
        max(m.alvo) as meta, max(m.premio) as premio, max(m.batida_em) as batida_em
        from public.contas c left join public.metas m on m.grupo = c.grupo
       where c.papel = 'cliente' and c.ativo group by 1) x), '[]'::json),
    'ranking_publico', (select ranking_publico from public.config where id = 1),
    'atualizado', now());
end $function$;

drop function if exists public.placar_gincana();
create or replace function public.placar_gincana(p_token uuid default null) returns json language plpgsql security definer set search_path to '' as $f$
declare c public.contas;
begin
  if p_token is not null then begin c := public._sessao(p_token); exception when others then null; end; end if;
  if coalesce(c.papel,'') <> 'gerente' and not (select placar_liberado from public.config where id = 1) then return json_build_object('liberado', false, 'equipes', '[]'::json, 'provas', '[]'::json, 'atualizado', now()); end if;
  return (with eq as (select distinct grupo from public.contas where papel = 'cliente' and ativo and grupo is not null
              union select distinct grupo from public.gincana_pontos),
  pv as (select * from public.gincana_provas where ativa)
  select json_build_object(
    'equipes', coalesce((select json_agg(x order by x.total desc, x.grupo) from (
       select e.grupo, coalesce(sum(p.pontos) filter (where pv.id is not null),0)::int as total
         from eq e left join public.gincana_pontos p on p.grupo = e.grupo left join pv on pv.id = p.prova_id group by e.grupo) x), '[]'::json),
    'provas', coalesce((select json_agg(y order by y.ordem, y.id) from (
       select pv.id, pv.nome, pv.descricao, pv.ordem,
         coalesce((select json_object_agg(p.grupo, p.pontos) from public.gincana_pontos p where p.prova_id = pv.id), '{}'::json) as pontos
       from pv) y), '[]'::json),
    'atualizado', now()));
end $f$;

CREATE OR REPLACE FUNCTION public.ger_config(p_token uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  perform public._sessao_equipe(p_token);
  return json_build_object('config', (select to_jsonb(c) - 'drive_segredo' - 'bloqueio' - 'telao' from public.config c where id = 1),
    'metas', coalesce((select json_agg(m order by m.grupo) from public.metas m), '[]'::json));
end $function$;

CREATE OR REPLACE FUNCTION public.ger_liberar(p_token uuid, p_item text, p_valor boolean)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare cf public.config;
begin
  perform public._sessao(p_token, true);
  select * into cf from public.config where id = 1;
  if p_item = 'ranking' then
    perform public.ger_salvar_config(p_token, cf.limite_transf_dia, p_valor, cf.retrospectiva_liberada, cf.subgerente_max);
  elsif p_item = 'retrospectiva' then
    perform public.ger_salvar_config(p_token, cf.limite_transf_dia, cf.ranking_publico, p_valor, cf.subgerente_max);
  elsif p_item = 'placar' then
    update public.config set placar_liberado = coalesce(p_valor,false) where id = 1;
    if p_valor and not cf.placar_liberado then insert into public.notificacoes(conta_id, tipo, titulo, corpo) select id, 'placar', 'O placar das equipes foi liberado!', 'Veja em Gincana como está a sua equipe.' from public.contas where papel = 'cliente' and ativo; end if;
  else raise exception 'Opção desconhecida.'; end if;
  return (select to_jsonb(c) - 'drive_segredo' - 'bloqueio' - 'telao' from public.config c where id = 1);
end $function$;

CREATE OR REPLACE FUNCTION public.ger_salvar_config(p_token uuid, p_limite integer, p_ranking boolean, p_retro boolean, p_sub_max integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare antes public.config;
begin
  perform public._sessao(p_token, true);
  select * into antes from public.config where id = 1;
  update public.config set limite_transf_dia = case when p_limite is null or p_limite <= 0 then null else p_limite end,
    ranking_publico = coalesce(p_ranking, false), retrospectiva_liberada = coalesce(p_retro, false),
    subgerente_max = greatest(1, coalesce(p_sub_max, 20)) where id = 1;
  if coalesce(p_ranking,false) and not antes.ranking_publico then
    insert into public.notificacoes(conta_id, tipo, titulo, corpo)
    select id, 'ranking', 'O ranking dos mais ricos foi liberado!', 'Veja em Desafios › Ranking quem está no topo.' from public.contas where papel = 'cliente' and ativo;
  end if;
  if coalesce(p_retro,false) and not antes.retrospectiva_liberada then
    insert into public.notificacoes(conta_id, tipo, titulo, corpo)
    select id, 'retrospectiva', 'Sua retrospectiva do retiro chegou!', 'Veja tudo o que você viveu no Reconectados 2027.' from public.contas where papel = 'cliente' and ativo;
  end if;
end $function$;

CREATE OR REPLACE FUNCTION public.ger_amigos(p_token uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  perform public._sessao(p_token, true);
  return json_build_object('revelado', (select revelar_amigos from public.config limit 1),
    'faltam', coalesce((select json_agg(json_build_object('nome', c.nome, 'grupo', c.grupo) order by c.nome) from public.contas c where c.papel = 'cliente' and c.ativo and not exists (select 1 from public.amigos_oracao z where z.conta_id = c.id)), '[]'::json),
    'total', (select count(*) from public.contas where papel = 'cliente' and ativo),
    'pares', coalesce((select json_agg(json_build_object('orante', o.nome, 'orante_grupo', o.grupo, 'alvo', a.nome, 'alvo_grupo', a.grupo,
        'msgs', (select count(*) from public.amigo_mensagens m where m.orante_id = x.conta_id and m.alvo_id = x.alvo_id)) order by a.nome)
      from public.amigos_oracao x join public.contas o on o.id = x.conta_id join public.contas a on a.id = x.alvo_id), '[]'::json));
end $function$;

CREATE OR REPLACE FUNCTION public._conquistas_de(p_conta uuid)
 RETURNS TABLE(codigo text, titulo text, descricao text, progresso integer, meta integer)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with base as (select
    (select count(*) from public.presencas where conta_id = p_conta and pontual)::int as pontual,
    (select count(distinct t2.conta_id) from public.transacoes t1 join public.transacoes t2 on t2.lote = t1.lote and t2.conta_id <> t1.conta_id
       where t1.conta_id = p_conta and t1.valor < 0 and t1.gerente_id is null and t1.descricao like 'Enviado para %')::int as generoso,
    (select count(*) from public.oracao_apoios where conta_id = p_conta)::int as oracao,
    (select count(*) from public.quiz_respostas where conta_id = p_conta and acertou)::int as quiz,
    (select count(*) from public.desafio_respostas where conta_id = p_conta and status = 'aprovado')::int as desafios,
    (select count(*) from public.sugestoes where conta_id = p_conta)::int as enquetes)
  select * from (values
    ('pontual','Pontual','Fez 3 check-ins na hora certa', (select pontual from base), 3),
    ('generoso','Generoso','Transferiu α$ para 3 pessoas diferentes', (select generoso from base), 3),
    ('guerreiro','Guerreiro de oração','Orou por 5 pedidos do mural', (select oracao from base), 5),
    ('sabio','Sábio','Acertou 5 perguntas do quiz', (select quiz from base), 5),
    ('desafiante','Desafiante','Completou 3 desafios espirituais', (select desafios from base), 3),
    ('voz','Voz ativa','Enviou 3 sugestões', (select enquetes from base), 3)
  ) v(codigo, titulo, descricao, progresso, meta);
$function$;

CREATE OR REPLACE FUNCTION public.ger_transacoes(p_token uuid, p_limite integer DEFAULT 200)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  perform public._sessao_equipe(p_token);
  return coalesce((select json_agg(x) from (
    select t.id, t.valor, t.saldo_apos, t.descricao, t.criado_em, c.nome, c.numero, gg.nome as gerente, (t.foto_id is not null) as tem_foto
      from public.transacoes t join public.contas c on c.id = t.conta_id
      left join public.contas gg on gg.id = t.gerente_id
     order by t.criado_em desc, t.id desc limit least(coalesce(p_limite,200), 1000)) x), '[]'::json);
end $function$;

CREATE OR REPLACE FUNCTION public.entrar(p_usuario text, p_pin text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c public.contas; t uuid;
begin
  select * into c from public.contas where usuario = lower(trim(p_usuario));
  if c.id is null or not c.ativo then return json_build_object('erro', 'Usuário ou PIN incorreto.'); end if;
  if c.bloqueado_ate is not null and c.bloqueado_ate > now() then
    return json_build_object('erro', 'Muitas tentativas. Aguarde alguns minutos.');
  end if;
  if c.pin_hash <> extensions.crypt(coalesce(p_pin,''), c.pin_hash) then
    if c.falhas + 1 >= 5 then
      update public.contas set falhas = 0, bloqueado_ate = now() + interval '5 minutes' where id = c.id;
      perform public._notificar_gerentes('seguranca', 'Conta bloqueada: ' || c.nome,
        '5 PINs errados seguidos. Bloqueada por 5 minutos — se for a pessoa, você pode trocar o PIN dela.', true);
      insert into public.notificacoes(conta_id, tipo, titulo, corpo) values (c.id, 'seguranca',
        'Tentativas de entrar na sua conta', 'Alguém errou seu PIN 5 vezes. Se não foi você, avise o gerente.');
    else
      update public.contas set falhas = c.falhas + 1 where id = c.id;
    end if;
    return json_build_object('erro', 'Usuário ou PIN incorreto.');
  end if;
  update public.contas set falhas = 0, bloqueado_ate = null where id = c.id;
  update public.contas set ultimo_acesso = now(), primeiro_acesso = coalesce(primeiro_acesso, now()) where id = c.id;
  insert into public.sessoes(conta_id) values (c.id) returning token into t;
  return json_build_object('token', t, 'papel', c.papel, 'nome', c.nome, 'nivel', c.nivel, 'radialista', c.radialista);
end $function$;

CREATE OR REPLACE FUNCTION public.ger_criar_conta(p_token uuid, p_nome text, p_usuario text, p_pin text, p_grupo text DEFAULT NULL::text, p_papel text DEFAULT 'cliente'::text, p_sexo text DEFAULT NULL::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.contas; sub boolean := (p_papel = 'subgerente'); radio boolean := (p_papel = 'radialista');
begin
  perform public._sessao(p_token, true);
  if coalesce(trim(p_nome),'') = '' then raise exception 'Informe o nome.'; end if;
  if lower(trim(p_usuario)) !~ '^[a-z0-9._-]{3,30}$' then
    raise exception 'Usuário deve ter de 3 a 30 letras/números, sem espaço nem acento.'; end if;
  if p_pin !~ '^[0-9]{4,6}$' then raise exception 'O PIN deve ter de 4 a 6 números.'; end if;
  if exists (select 1 from public.contas where usuario = lower(trim(p_usuario))) then
    raise exception 'Já existe alguém com esse usuário (%).', lower(trim(p_usuario)); end if;
  insert into public.contas(nome, usuario, pin_hash, grupo, papel, nivel, radialista, sexo)
  values (trim(p_nome), lower(trim(p_usuario)), extensions.crypt(p_pin, extensions.gen_salt('bf')),
          case when sub then null else nullif(trim(coalesce(p_grupo,'')),'') end,
          case when sub then 'gerente' when radio then 'radio' else 'cliente' end, case when sub then 'sub' else 'total' end, radio, nullif(p_sexo,''))
  returning * into r;
  if not sub and not radio then
    insert into public.notificacoes(conta_id, tipo, titulo, corpo, push) values (r.id, 'aviso',
      'Bem-vindo(a) ao AgaBank!', 'Sua conta nº ' || lpad(r.numero::text, 4, '0') || ' está aberta. Participe do retiro e junte Agapix!', false);
  end if;
  return json_build_object('id', r.id, 'numero', r.numero, 'sexo', r.sexo);
end $function$;

create or replace function public.ger_definir_radialista(p_token uuid, p_conta uuid, p_valor boolean) returns void language plpgsql security definer set search_path to '' as $f$
declare c public.contas; begin perform public._sessao(p_token, true); select * into c from public.contas where id = p_conta and papel in ('cliente','radio') for update; if c.id is null then raise exception 'Conta não encontrada.'; end if;
  if p_valor and c.papel = 'cliente' then if c.saldo > 0 then raise exception '% tem α$ % na conta. Zere o saldo antes de passar para a equipe da rádio (a rádio não tem conta de Agapix).', split_part(c.nome,' ',1), c.saldo; end if;
    update public.contas set papel = 'radio', radialista = true, grupo = null where id = c.id; delete from public.sessoes where conta_id = c.id;
  elsif not coalesce(p_valor,false) and c.papel = 'radio' then update public.contas set papel = 'cliente', radialista = false where id = c.id; delete from public.sessoes where conta_id = c.id; end if; end $f$;

CREATE OR REPLACE FUNCTION public.games_lobby(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c public.contas; cf public.config; hoje timestamptz := date_trunc('day', now() at time zone 'America/Fortaleza') at time zone 'America/Fortaleza';
begin c := public._sessao(p_token); select * into cf from public.config limit 1;
  update public.partidas set status = 'fim' where status = 'espera' and atualizado_em < now() - interval '3 hours';
  return jsonb_build_object(
    'cfg', (select jsonb_object_agg(jogo, jsonb_build_object('ligado', ligado, 'premio', premio)) from public.games_cfg),
    'teto', cf.games_teto_dia, 'ganho_hoje', (select coalesce(sum(pago), 0) from public.games_premios where conta_id = c.id and em >= hoje),
    'x1', jsonb_build_object('ligada', cf.x1_aposta_ligada, 'max', cf.x1_max, 'por_dia', cf.x1_por_dia, 'feitos_hoje', (select count(*) from public.x1_cofre where conta_id = c.id and em >= hoje)),
    'abertas', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'jogo', p.jogo, 'codigo', p.codigo, 'host', (select nome from public.contas where id = p.criador),
        'n', jsonb_array_length(p.estado->'jogadores'), 'max', p.meta->>'max', 'modo', p.estado->'cfg'->>'modo', 'nivel', p.estado->'cfg'->>'nivel') order by p.criado_em desc)
      from public.partidas p where p.status = 'espera' and p.criado_em > now() - interval '3 hours'
        and not exists (select 1 from public.partida_jogadores pj where pj.partida_id = p.id and pj.conta_id = c.id)), '[]'),
    'minhas', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'jogo', p.jogo, 'codigo', p.codigo, 'status', p.status, 'n', jsonb_array_length(p.estado->'jogadores')) order by p.atualizado_em desc)
      from public.partidas p join public.partida_jogadores pj on pj.partida_id = p.id and pj.conta_id = c.id
      where p.status <> 'fim' and p.atualizado_em > now() - interval '3 hours' and not coalesce((select (j->>'saiu')::boolean from jsonb_array_elements(p.estado->'jogadores') j where j->>'id' = c.id::text), false)), '[]'));
end $function$;

CREATE OR REPLACE FUNCTION public.games_sync(p_token uuid, p_partida bigint, p_x real, p_y real, p_versao integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c public.contas; v public.partida_visoes;
begin c := public._sessao(p_token);
  select * into v from public.partida_visoes where partida_id = p_partida and conta_id = c.id;
  if v.partida_id is null then raise exception 'Você não está nesta partida.'; end if;
  if p_x is not null then
    insert into public.partida_pos(partida_id, conta_id, x, y, em) values (p_partida, c.id, greatest(-2000, least(20000, p_x)), greatest(-2000, least(20000, p_y)), now())
    on conflict (partida_id, conta_id) do update set x = excluded.x, y = excluded.y, em = now();
  end if;
  return jsonb_build_object('v', v.versao, 'agora', (extract(epoch from now()) * 1000)::bigint,
    'pos', coalesce((select jsonb_object_agg(conta_id::text, jsonb_build_array(round(x::numeric, 1), round(y::numeric, 1))) from public.partida_pos where partida_id = p_partida and conta_id <> c.id), '{}'),
    'visao', case when v.versao > coalesce(p_versao, -1) then v.visao end);
end $function$;

create table if not exists public.jogos_cfg(jogo text primary key, ligados boolean not null default true, premio int not null default 10, limite int not null default 3);
insert into public.jogos_cfg(jogo, ligados, premio, limite) select j, jogos_ligados, jogos_premio, jogos_limite from public.config, unnest(array['forca','memoria']) j where id = 1 on conflict do nothing;
create table if not exists public.forca_palavras(palavra text primary key, dica text not null, nivel int not null check (nivel between 1 and 3));
insert into public.forca_palavras values ('MOISÉS','Abriu o mar',1),
('DAVI','Venceu um gigante',1),
('BELÉM','Cidade onde Jesus nasceu',1),
('ZAQUEU','Subiu numa árvore',1),
('SANSÃO','Tinha muita força',1),
('PASTOR','Cuida das ovelhas',1),
('VIOLÃO','Instrumento do louvor',1),
('BARRACA','Coisa do retiro',1),
('LANTERNA','Ajuda no escuro do retiro',1),
('DANIEL','Passou a noite com leões',1),
('ESPERANÇA','Palavra da fé',1),
('ARCO-ÍRIS','Sinal depois do dilúvio',1),
('PESCADOR','Profissão de Pedro',1),
('GÊNESIS','Primeiro livro da Bíblia',1),
('TROMBETA','Instrumento da Bíblia',1),
('MOCHILA','Coisa do retiro',1),
('DILÚVIO','Choveu quarenta dias',1),
('JERUSALÉM','Cidade da Bíblia',2),
('APOCALIPSE','Livro da Bíblia',2),
('MAR VERMELHO','Lugar da Bíblia',2),
('PENTECOSTES','Festa da Bíblia',2),
('BABILÔNIA','Reino da Bíblia',2),
('ARCA DA ALIANÇA','Objeto da Bíblia',2),
('TORRE DE BABEL','História da Bíblia',2),
('FILHO PRÓDIGO','Parábola',2),
('BOM SAMARITANO','Parábola',2),
('LEVÍTICO','Livro da Bíblia',2),
('JOÃO BATISTA','Personagem bíblico',2),
('MARDOQUEU','Personagem bíblico',2),
('SARÇA ARDENTE','Apareceu a um pastor',2),
('NABUCODONOSOR','Rei da Bíblia',2),
('SANTUÁRIO','Lugar de adoração',2),
('DISCÍPULO','Quem aprende e segue',2),
('TERRA PROMETIDA','Destino de um povo',2),
('COLCHONETE','Coisa do retiro',2),
('MELQUISEDEQUE','Personagem',3),
('MEFIBOSETE','Personagem',3),
('HABACUQUE','Livro',3),
('ECLESIASTES','Livro',3),
('LONGANIMIDADE','Virtude',3),
('JUSTIFICAÇÃO','Palavra da fé',3),
('TESSALÔNICA','Cidade',3),
('ARIMATEIA','Cidade',3),
('GETSÊMANI','Lugar',3),
('BARTIMEU','Personagem',3),
('PROPICIATÓRIO','Santuário',3),
('AREÓPAGO','Lugar',3),
('BEZALEL','Personagem',3),
('FILEMOM','Livro',3),
('MISERICÓRDIA','Palavra da fé',3),
('RECONCILIAÇÃO','Palavra da fé',3),
('SINÉDRIO','Conselho',3),
('TIATIRA','Cidade',3),
('VALE DE OSSOS SECOS','Visão',3),
('NINRODE','Personagem',3),
('SUNAMITA','Personagem',3) on conflict (palavra) do update set dica = excluded.dica, nivel = excluded.nivel;
alter table public.jogos_cfg enable row level security; alter table public.forca_palavras enable row level security; revoke all on public.jogos_cfg, public.forca_palavras from anon, authenticated;
alter table public.salas add column if not exists nivel text not null default 'medio' check (nivel in ('facil','medio','dificil')), add column if not exists ditas text[] not null default '{}';
create or replace function public._nivel_premio(p int, n text) returns int language sql immutable set search_path to '' as $f$ select round(p * case n when 'facil' then .5 when 'dificil' then 2 else 1 end)::int $f$;
create or replace function public._tema_ja(k text) returns text language sql immutable set search_path to '' as $f$ select coalesce((jsonb_build_object('2010','Geração Esperança','2011','Amigos da Esperança','2012','A Grande Esperança','2013','Gente como Jesus','2014','A Única Esperança','2015','Eu sou a mensagem','2016','+ que paixão','2017','Eu creio','2018','Fé & Ação','2019','Somos Tuas Mãos','2020','Tudo por Ele','2021','Chegou a hora','2022','Eu vou','2024','Maranata','2025','MRNT: juntos em movimento','2026','Meu lugar no mundo','2027','Reconectados')->>k) || ' (' || k || ')', k) $f$;

CREATE OR REPLACE FUNCTION public._sala_iniciar(p_sala bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s public.salas; n int; pares int; cartas jsonb; w record;
begin
  select * into s from public.salas where id = p_sala;
  select count(*) into n from public.sala_jogadores where sala_id = p_sala and ativo;
  update public.sala_jogadores j set ordem = x.o, pontos = 0 from (select conta_id, row_number() over (order by random()) o from public.sala_jogadores where sala_id = p_sala and ativo) x
   where j.sala_id = p_sala and j.conta_id = x.conta_id;
  if s.jogo = 'memoria' then
    pares := case s.nivel when 'facil' then 8 when 'dificil' then 17 else 12 end;
    with z as (select k from unnest(array['2010','2011','2012','2013','2014','2015','2016','2017','2018','2019','2020','2021','2022','2024','2025','2026','2027']) k order by random() limit pares)
    select jsonb_agg(k order by random()) into cartas from (select k from z union all select k from z) q;
    update public.salas set estado = jsonb_build_object('cartas', cartas, 'achadas', '{}'::jsonb, 'aberta', null, 'falha', null, 'falha_ate', null, 'msg', 'Boa sorte!') where id = p_sala;
  else
    select b.palavra, b.dica into w from public.forca_palavras b where b.nivel = case s.nivel when 'facil' then 1 when 'dificil' then 3 else 2 end order by (b.palavra = any(s.ditas)), random() limit 1;
    update public.salas set ditas = ditas || w.palavra, estado = jsonb_build_object('palavra', w.palavra, 'dica', w.dica, 'letras', '[]'::jsonb, 'erros', 0, 'max', case s.nivel when 'facil' then 8 when 'dificil' then 6 else 7 end, 'msg', 'Boa sorte!') where id = p_sala;
  end if;
  update public.salas set status = 'jogando', rodada = rodada + 1, vencedores = null, atualizado_em = now(),
    vez = (select conta_id from public.sala_jogadores where sala_id = p_sala and ativo order by ordem limit 1), vez_desde = now() where id = p_sala;
end $function$;

CREATE OR REPLACE FUNCTION public._sala_fim(p_sala bigint, p_sem_vencedor boolean DEFAULT false)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s public.salas; mx int; v uuid[]; cf public.jogos_cfg; pr int; ds text; c public.contas; ganhos int; nomej text;
begin
  select * into s from public.salas where id = p_sala;
  select * into cf from public.jogos_cfg where jogo = s.jogo; pr := public._nivel_premio(cf.premio, s.nivel); ds := case s.jogo when 'forca' then 'Jogo: venceu na Forca' else 'Jogo: venceu no Jogo da memória' end;
  select max(pontos) into mx from public.sala_jogadores where sala_id = p_sala and ativo;
  if p_sem_vencedor or coalesce(mx,0) = 0 then v := '{}'; else
    select array_agg(conta_id) into v from public.sala_jogadores where sala_id = p_sala and ativo and pontos = mx; end if;
  update public.salas set status = 'fim', vencedores = v, vez = null, atualizado_em = now() where id = p_sala;
  update public.sala_jogadores set vitorias = vitorias + 1 where sala_id = p_sala and conta_id = any(v);
  nomej := case s.jogo when 'forca' then 'Forca' else 'Jogo da memória' end;
  if (select count(*) from public.sala_jogadores where sala_id = p_sala and ativo) >= 2 and pr > 0 then
    for c in select ct.* from public.contas ct where ct.id = any(v) and ct.papel = 'cliente' loop
      select count(*) into ganhos from public.transacoes where conta_id = c.id and descricao = ds and criado_em > date_trunc('day', now() at time zone 'America/Fortaleza') at time zone 'America/Fortaleza';
      if ganhos < cf.limite then
        perform public._creditar(c.id, pr, ds, 'Você venceu! +α$ ' || pr || ' · ' || nomej, false);
      end if;
    end loop;
  end if;
end $function$;

CREATE OR REPLACE FUNCTION public.sala_jogar(p_token uuid, p_sala bigint, p_valor text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c public.contas; s public.salas; e jsonb; idx int; a int; nome text; pal text; norm text; l text; qtd int; faltam int;
begin
  c := public._sessao(p_token);
  perform pg_advisory_xact_lock(9100 + p_sala);
  select * into s from public.salas where id = p_sala for update;
  if s.id is null then raise exception 'Sala não encontrada.'; end if;
  if s.status <> 'jogando' then raise exception 'O jogo não está rolando.'; end if;
  if s.vez <> c.id then raise exception 'Calma, não é a sua vez!'; end if;
  e := s.estado; nome := split_part(c.nome, ' ', 1);
  if s.jogo = 'memoria' then
    idx := p_valor::int;
    if idx < 0 or idx >= jsonb_array_length(e->'cartas') or (e->'achadas') ? idx::text then raise exception 'Escolha outra carta.'; end if;
    if e->>'aberta' is null then
      e := e || jsonb_build_object('aberta', idx, 'falha', null, 'falha_ate', null, 'msg', nome || ' virou uma carta…');
      update public.salas set estado = e, vez_desde = now(), atualizado_em = now() where id = s.id;
    else
      a := (e->>'aberta')::int;
      if a = idx then raise exception 'Escolha outra carta.'; end if;
      if e->'cartas'->>a = e->'cartas'->>idx then
        e := jsonb_set(jsonb_set(e, array['achadas', a::text], to_jsonb(c.id::text)), array['achadas', idx::text], to_jsonb(c.id::text));
        e := e || jsonb_build_object('aberta', null, 'msg', nome || ' achou ' || public._tema_ja(e->'cartas'->>idx) || ' e joga de novo!');
        update public.sala_jogadores set pontos = pontos + 1 where sala_id = s.id and conta_id = c.id;
        update public.salas set estado = e, vez_desde = now(), atualizado_em = now() where id = s.id;
        if (select count(*) from jsonb_object_keys(e->'achadas')) = jsonb_array_length(e->'cartas') then perform public._sala_fim(s.id); end if;
      else
        e := e || jsonb_build_object('aberta', null, 'falha', jsonb_build_array(a, idx), 'falha_ate', now() + interval '2 seconds', 'msg', nome || ' errou o par.');
        update public.salas set estado = e, atualizado_em = now() where id = s.id;
        perform public._sala_passar(s.id);
      end if;
    end if;
  else
    pal := e->>'palavra'; norm := public._sem_acento(pal);
    if length(trim(p_valor)) = 1 then
      l := public._sem_acento(trim(p_valor));
      if l !~ '^[A-Z]$' then raise exception 'Escolha uma letra.'; end if;
      if e->'letras' ? l then raise exception 'Essa letra já foi.'; end if;
      e := jsonb_set(e, '{letras}', (e->'letras') || to_jsonb(l));
      qtd := length(norm) - length(replace(norm, l, ''));
      if qtd > 0 then
        update public.sala_jogadores set pontos = pontos + qtd where sala_id = s.id and conta_id = c.id;
        select count(*) into faltam from regexp_split_to_table(norm, '') x where x ~ '[A-Z]' and not (e->'letras' ? x);
        e := e || jsonb_build_object('msg', nome || ' acertou o ' || l || (case when qtd > 1 then ' (' || qtd || ' vezes)' else '' end) || ' e joga de novo!');
        update public.salas set estado = e, vez_desde = now(), atualizado_em = now() where id = s.id;
        if faltam = 0 then update public.sala_jogadores set pontos = pontos + 3 where sala_id = s.id and conta_id = c.id;
          update public.salas set estado = estado || jsonb_build_object('msg', nome || ' completou a palavra! +3 pontos') where id = s.id; perform public._sala_fim(s.id); end if;
      else
        e := e || jsonb_build_object('erros', (e->>'erros')::int + 1, 'msg', 'Não tem ' || l || '. Vez do próximo!');
        update public.salas set estado = e, atualizado_em = now() where id = s.id;
        if (e->>'erros')::int >= (e->>'max')::int then
          update public.salas set estado = estado || jsonb_build_object('msg', 'A forca venceu! A palavra era ' || pal) where id = s.id; perform public._sala_fim(s.id, true);
        else perform public._sala_passar(s.id); end if;
      end if;
    else
      if public._sem_acento(regexp_replace(trim(p_valor), '\s+', ' ', 'g')) = norm then
        select count(*) into faltam from regexp_split_to_table(norm, '') x where x ~ '[A-Z]' and not (e->'letras' ? x);
        update public.sala_jogadores set pontos = pontos + 3 + faltam where sala_id = s.id and conta_id = c.id;
        update public.salas set estado = e || jsonb_build_object('msg', nome || ' chutou ' || pal || ' e acertou! +' || (3 + faltam) || ' pontos') where id = s.id;
        perform public._sala_fim(s.id);
      else
        e := e || jsonb_build_object('erros', (e->>'erros')::int + 1, 'msg', nome || ' chutou “' || left(upper(trim(p_valor)), 30) || '” e errou.');
        update public.salas set estado = e, atualizado_em = now() where id = s.id;
        if (e->>'erros')::int >= (e->>'max')::int then
          update public.salas set estado = estado || jsonb_build_object('msg', 'A forca venceu! A palavra era ' || pal) where id = s.id; perform public._sala_fim(s.id, true);
        else perform public._sala_passar(s.id); end if;
      end if;
    end if;
  end if;
  return public._sala_view(s.id, c.id);
end $function$;

CREATE OR REPLACE FUNCTION public._sala_view(p_sala bigint, p_conta uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s public.salas; e jsonb; tab json; pal text; i int; mascara text := ''; ch text; letras jsonb;
begin
  select * into s from public.salas where id = p_sala; e := s.estado;
  if s.jogo = 'memoria' and s.status <> 'esperando' then
    select json_agg(case when (e->'achadas') ? (k-1)::text or (e->>'aberta')::int = k-1
        or (e->'falha' @> to_jsonb(k-1) and (e->>'falha_ate')::timestamptz > now()) or s.status = 'fim'
      then json_build_object('s', e->'cartas'->>(k-1), 'dono', e->'achadas'->>(k-1)) else json_build_object('s', null) end order by k)
      into tab from generate_series(1, jsonb_array_length(e->'cartas')) k;
  elsif s.jogo = 'forca' and s.status <> 'esperando' then
    pal := e->>'palavra'; letras := e->'letras';
    for i in 1..length(pal) loop ch := substr(pal, i, 1);
      if ch in (' ','-') or letras ? public._sem_acento(ch) or s.status = 'fim' then mascara := mascara || ch; else mascara := mascara || '_'; end if; end loop;
  end if;
  return json_build_object('id', s.id, 'codigo', s.codigo, 'jogo', s.jogo, 'nivel', s.nivel, 'premio', (select public._nivel_premio(premio, s.nivel) from public.jogos_cfg where jogo = s.jogo), 'status', s.status, 'rodada', s.rodada, 'sou_criador', s.criador = p_conta,
    'minha_vez', s.vez = p_conta, 'vez', (select nome from public.contas where id = s.vez), 'vez_seg', greatest(0, 60 - extract(epoch from now() - s.vez_desde)::int),
    'msg', e->>'msg', 'eu', p_conta,
    'jogadores', (select json_agg(json_build_object('id', j.conta_id, 'nome', c.nome, 'grupo', c.grupo, 'pontos', j.pontos, 'ativo', j.ativo, 'vez', j.conta_id = s.vez,
        'eu', j.conta_id = p_conta, 'venceu', j.conta_id = any(coalesce(s.vencedores,'{}')), 'vitorias', j.vitorias) order by j.ordem)
      from public.sala_jogadores j join public.contas c on c.id = j.conta_id where j.sala_id = s.id),
    'cartas', tab, 'aberta', e->'aberta',
    'mascara', case when s.jogo = 'forca' then mascara end, 'dica', e->>'dica', 'letras', e->'letras', 'erros', (e->>'erros')::int, 'max', (e->>'max')::int,
    'palavra', case when s.status = 'fim' then e->>'palavra' end);
end $function$;

drop function if exists public.sala_criar(uuid, text);

CREATE OR REPLACE FUNCTION public.sala_criar(p_token uuid, p_jogo text, p_nivel text DEFAULT 'medio'::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c public.contas; cod text; novo bigint;
begin
  c := public._sessao(p_token);
  if not public._sala_jogavel(c) then raise exception 'Os jogos são para os acampantes.'; end if;
  if not coalesce((select ligados from public.jogos_cfg where jogo = p_jogo), true) then raise exception 'Este jogo está pausado pela organização.'; end if;
  if p_jogo not in ('memoria','forca') then raise exception 'Jogo inválido.'; end if;
  loop cod := lpad((floor(random() * 10000))::int::text, 4, '0');
    exit when not exists (select 1 from public.salas where codigo = cod and status <> 'fim'); end loop;
  insert into public.salas(codigo, jogo, criador, nivel) values (cod, p_jogo, c.id, case when p_nivel in ('facil','dificil') then p_nivel else 'medio' end) returning id into novo;
  insert into public.sala_jogadores(sala_id, conta_id, ordem) values (novo, c.id, 1);
  return public._sala_view(novo, c.id);
end $function$;

drop function if exists public.jogos_lobby(uuid);

CREATE OR REPLACE FUNCTION public.jogos_lobby(p_token uuid, p_jogo text DEFAULT 'forca'::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c public.contas; cf public.jogos_cfg;
begin
  c := public._sessao(p_token); select * into cf from public.jogos_cfg where jogo = p_jogo;
  return json_build_object('ligados', cf.ligados, 'premio', cf.premio, 'limite', cf.limite, 'pode_premio', c.papel = 'cliente',
    'ganhos_hoje', (select count(*) from public.transacoes where conta_id = c.id and descricao = case p_jogo when 'forca' then 'Jogo: venceu na Forca' else 'Jogo: venceu no Jogo da memória' end and criado_em > date_trunc('day', now() at time zone 'America/Fortaleza') at time zone 'America/Fortaleza'),
    'minhas', coalesce((select json_agg(json_build_object('id', s.id, 'codigo', s.codigo, 'jogo', s.jogo, 'nivel', s.nivel, 'status', s.status,
        'n', (select count(*) from public.sala_jogadores where sala_id = s.id and ativo)) order by s.id desc)
      from public.salas s join public.sala_jogadores j on j.sala_id = s.id and j.conta_id = c.id and j.ativo where s.status <> 'fim' or s.atualizado_em > now() - interval '30 minutes'), '[]'::json),
    'abertas', coalesce((select json_agg(json_build_object('id', s.id, 'codigo', s.codigo, 'jogo', s.jogo, 'nivel', s.nivel, 'criador', ct.nome,
        'n', (select count(*) from public.sala_jogadores where sala_id = s.id and ativo)) order by s.id desc)
      from public.salas s join public.contas ct on ct.id = s.criador
     where s.status = 'esperando' and s.criado_em > now() - interval '2 hours'
       and not exists (select 1 from public.sala_jogadores j where j.sala_id = s.id and j.conta_id = c.id and j.ativo)), '[]'::json));
end $function$;

drop function if exists public.ger_jogos(uuid); drop function if exists public.ger_jogos_salvar(uuid, boolean, integer, integer);
create or replace function public.ger_jogos(p_token uuid, p_jogo text default 'forca') returns json language plpgsql security definer set search_path to '' as $f$
declare cf public.jogos_cfg; begin perform public._sessao(p_token, true); select * into cf from public.jogos_cfg where jogo = p_jogo;
  return json_build_object('ligados', cf.ligados, 'premio', cf.premio, 'limite', cf.limite, 'partidas', (select count(*) from public.salas where rodada > 0 and jogo = p_jogo), 'agora', (select count(*) from public.salas where status = 'jogando' and jogo = p_jogo and atualizado_em > now() - interval '5 minutes'),
    'top', coalesce((select json_agg(x) from (select c.nome, c.grupo, sum(j.vitorias) v from public.sala_jogadores j join public.salas s on s.id = j.sala_id and s.jogo = p_jogo join public.contas c on c.id = j.conta_id group by c.id having sum(j.vitorias) > 0 order by v desc limit 10) x), '[]')); end $f$;
create or replace function public.ger_jogos_salvar(p_token uuid, p_jogo text, p_ligados boolean, p_premio int, p_limite int) returns void language plpgsql security definer set search_path to '' as $f$
begin perform public._sessao(p_token, true); if p_premio is null or p_limite is null or p_premio < 0 or p_premio > 100 or p_limite < 0 or p_limite > 20 then raise exception 'Valores fora do limite (prêmio até α$ 100, até 20 vitórias premiadas por dia).'; end if;
  update public.jogos_cfg set ligados = coalesce(p_ligados,true), premio = p_premio, limite = p_limite where jogo = p_jogo; end $f$;
insert into public.games_cfg(jogo, ligado, premio) values ('cartas', true, 30), ('maior', true, 30) on conflict do nothing;
alter table public.perguntas add column if not exists nivel int not null default 2 check (nivel between 1 and 3);
drop function if exists public.ger_pergunta_salvar(uuid, integer, text, text, jsonb, integer, boolean);

CREATE OR REPLACE FUNCTION public.ger_perguntas(p_token uuid, p_cat text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin perform public._sessao(p_token, true);
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'pergunta', pergunta, 'opcoes', opcoes, 'correta', correta, 'ativa', ativa, 'nivel', nivel) order by id desc) from public.perguntas where categoria = p_cat), '[]');
end $function$;

CREATE OR REPLACE FUNCTION public.ger_pergunta_salvar(p_token uuid, p_id integer, p_cat text, p_pergunta text, p_opcoes jsonb, p_correta integer, p_ativa boolean, p_nivel integer DEFAULT 2)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare nid int;
begin perform public._sessao(p_token, true);
  if p_cat not in ('at','nt','pers','vers','geral') then raise exception 'Categoria inválida.'; end if;
  if length(trim(coalesce(p_pergunta, ''))) < 5 then raise exception 'Escreva a pergunta.'; end if;
  if jsonb_array_length(p_opcoes) <> 4 or exists (select 1 from jsonb_array_elements_text(p_opcoes) o where trim(o) = '') then raise exception 'Preencha as 4 opções.'; end if;
  if p_correta not between 0 and 3 then raise exception 'Marque a resposta certa.'; end if;
  if p_id is null then insert into public.perguntas(categoria, pergunta, opcoes, correta, ativa, nivel) values (p_cat, trim(p_pergunta), p_opcoes, p_correta, coalesce(p_ativa, true), least(3, greatest(1, coalesce(p_nivel, 2)))) returning id into nid;
  else update public.perguntas set categoria = p_cat, pergunta = trim(p_pergunta), opcoes = p_opcoes, correta = p_correta, ativa = coalesce(p_ativa, true), nivel = least(3, greatest(1, coalesce(p_nivel, 2))) where id = p_id returning id into nid; end if;
  return nid;
end $function$;

create temp table _p(cat text, pergunta text, opcoes jsonb, correta int, nivel int) on commit drop;
insert into _p values ('at','Quem construiu a arca?','["Noé", "Abraão", "Moisés", "Davi"]'::jsonb,0,1),
('at','Quantos dias e noites choveu no dilúvio?','["7", "12", "40", "100"]'::jsonb,2,1),
('at','Quem recebeu as tábuas da lei no monte Sinai?','["Arão", "Moisés", "Josué", "Elias"]'::jsonb,1,1),
('at','Quem foi lançado na cova dos leões?','["Jonas", "José", "Daniel", "Samuel"]'::jsonb,2,1),
('at','Qual gigante Davi derrotou?','["Golias", "Sansão", "Faraó", "Hamã"]'::jsonb,0,1),
('at','Quem passou três dias dentro de um grande peixe?','["Elias", "Jonas", "Pedro", "Jeremias"]'::jsonb,1,1),
('at','Qual é o primeiro livro da Bíblia?','["Êxodo", "Salmos", "Gênesis", "Mateus"]'::jsonb,2,1),
('at','Quem foi vendido pelos irmãos e virou governador do Egito?','["José", "Benjamim", "Jacó", "Moisés"]'::jsonb,0,1),
('at','Como se chamava a esposa de Abraão?','["Raquel", "Rebeca", "Lia", "Sara"]'::jsonb,3,1),
('at','De quem era a força ligada ao cabelo?','["Gideão", "Sansão", "Saul", "Davi"]'::jsonb,1,1),
('at','As muralhas de qual cidade caíram depois das voltas do povo?','["Jericó", "Babilônia", "Nínive", "Jerusalém"]'::jsonb,0,1),
('at','Qual mar se abriu para o povo de Israel passar?','["Mar Morto", "Mar da Galileia", "Mar Mediterrâneo", "Mar Vermelho"]'::jsonb,3,1),
('at','Qual rei pediu sabedoria a Deus?','["Saul", "Davi", "Salomão", "Ezequias"]'::jsonb,2,2),
('at','Quem subiu ao céu num redemoinho, com um carro de fogo?','["Eliseu", "Enoque", "Moisés", "Elias"]'::jsonb,3,2),
('at','Quem era a sogra de Rute?','["Ana", "Noemi", "Débora", "Miriã"]'::jsonb,1,2),
('at','Quantas eram as tribos de Israel?','["7", "10", "12", "40"]'::jsonb,2,2),
('at','Quem foi o primeiro rei de Israel?','["Davi", "Saul", "Salomão", "Samuel"]'::jsonb,1,2),
('at','Quantos livros tem o Antigo Testamento?','["27", "39", "46", "66"]'::jsonb,1,2),
('at','Qual rainha arriscou a vida para salvar seu povo na Pérsia?','["Ester", "Jezabel", "Vasti", "Rainha de Sabá"]'::jsonb,0,2),
('at','Quem enganou o pai, Isaque, para receber a bênção?','["Esaú", "Jacó", "Ismael", "Labão"]'::jsonb,1,2),
('at','Quem viu uma sarça que ardia sem se consumir?','["Abraão", "Moisés", "Josué", "Gideão"]'::jsonb,1,2),
('at','Quantas pessoas se salvaram dentro da arca?','["2", "6", "8", "12"]'::jsonb,2,2),
('at','Em qual monte Elias desafiou os profetas de Baal?','["Carmelo", "Sinai", "Sião", "Moriá"]'::jsonb,0,2),
('at','Quem era o pai do rei Davi?','["Obede", "Jessé", "Boaz", "Quis"]'::jsonb,1,2),
('at','Quantas vezes Naamã mergulhou no rio Jordão?','["3", "10", "7", "12"]'::jsonb,2,2),
('at','De quem era a jumenta que falou?','["Balaque", "Jacó", "Saul", "Balaão"]'::jsonb,3,2),
('at','Qual rei de Israel era casado com Jezabel?','["Acabe", "Jeroboão", "Jeú", "Onri"]'::jsonb,0,2),
('at','Qual juiz de Israel matou Eglom, rei de Moabe?','["Sangar", "Eúde", "Jefté", "Tola"]'::jsonb,1,3),
('at','Quem era o pai de Matusalém?','["Noé", "Lameque", "Enoque", "Sete"]'::jsonb,2,3),
('at','Quantos capítulos tem o livro de Isaías?','["52", "48", "36", "66"]'::jsonb,3,3),
('at','De qual monte Moisés viu a Terra Prometida antes de morrer?','["Nebo", "Hermom", "Gerizim", "Tabor"]'::jsonb,0,3),
('at','Qual rei viu uma mão escrevendo na parede do palácio?','["Nabucodonosor", "Belsazar", "Dario", "Ciro"]'::jsonb,1,3),
('at','Com quantos anos Josias começou a reinar?','["12", "16", "8", "20"]'::jsonb,2,3),
('at','Qual rei ganhou mais quinze anos de vida depois de orar?','["Uzias", "Josafá", "Asa", "Ezequias"]'::jsonb,3,3),
('at','Qual profeta se casou com Gomer?','["Oseias", "Amós", "Joel", "Miqueias"]'::jsonb,0,3),
('at','Qual é o menor livro do Antigo Testamento?','["Ageu", "Obadias", "Naum", "Malaquias"]'::jsonb,1,3),
('at','Qual artesão Deus escolheu para fazer as peças do tabernáculo?','["Hirão", "Itamar", "Bezalel", "Eleazar"]'::jsonb,2,3),
('at','Que filho de Jônatas, que não podia andar, comia à mesa de Davi?','["Isbosete", "Absalão", "Adonias", "Mefibosete"]'::jsonb,3,3),
('at','Que império conquistou Samaria, capital do reino do Norte?','["Assíria", "Babilônia", "Pérsia", "Egito"]'::jsonb,0,3),
('at','Qual profeta foi jogado numa cisterna cheia de lama?','["Ezequiel", "Jeremias", "Isaías", "Habacuque"]'::jsonb,1,3),
('at','Quantos anos Abraão tinha quando Isaque nasceu?','["75", "86", "100", "120"]'::jsonb,2,3),
('at','De qual cidade dos caldeus saiu a família de Abraão?','["Harã", "Nínive", "Susã", "Ur"]'::jsonb,3,3),
('nt','Em que cidade Jesus nasceu?','["Nazaré", "Jerusalém", "Belém", "Cafarnaum"]'::jsonb,2,1),
('nt','Quantos discípulos Jesus escolheu?','["7", "10", "12", "70"]'::jsonb,2,1),
('nt','Quem negou Jesus três vezes?','["Judas", "Pedro", "Tomé", "João"]'::jsonb,1,1),
('nt','Quem batizou Jesus?','["João Batista", "Pedro", "André", "Paulo"]'::jsonb,0,1),
('nt','Em qual rio Jesus foi batizado?','["Nilo", "Jordão", "Eufrates", "Tigre"]'::jsonb,1,1),
('nt','Qual cobrador de impostos subiu numa árvore para ver Jesus?','["Mateus", "Zaqueu", "Nicodemos", "Bartimeu"]'::jsonb,1,1),
('nt','Qual é o último livro da Bíblia?','["Judas", "Apocalipse", "Atos", "Hebreus"]'::jsonb,1,1),
('nt','Qual discípulo só acreditou na ressurreição depois de ver?','["Tomé", "Filipe", "André", "Mateus"]'::jsonb,0,1),
('nt','Qual era a profissão de Pedro antes de seguir Jesus?','["Carpinteiro", "Pescador", "Cobrador de impostos", "Pastor"]'::jsonb,1,1),
('nt','Qual parábola fala de um filho que volta para a casa do pai?','["O bom samaritano", "O semeador", "O filho pródigo", "Os talentos"]'::jsonb,2,1),
('nt','Quem traiu Jesus por trinta moedas de prata?','["Pedro", "Judas Iscariotes", "Pilatos", "Barrabás"]'::jsonb,1,1),
('nt','Como se chamava a mãe de Jesus?','["Marta", "Isabel", "Maria", "Ana"]'::jsonb,2,1),
('nt','Qual foi o primeiro milagre de Jesus, em Caná?','["Curar um cego", "Andar sobre as águas", "Transformar água em vinho", "Multiplicar os pães"]'::jsonb,2,2),
('nt','Quantos pães havia na multiplicação para cinco mil pessoas?','["2", "5", "7", "12"]'::jsonb,1,2),
('nt','Quem escreveu a maior parte das cartas do Novo Testamento?','["Pedro", "João", "Tiago", "Paulo"]'::jsonb,3,2),
('nt','Qual era o nome de Paulo antes da conversão?','["Simão", "Saulo", "Silas", "Barnabé"]'::jsonb,1,2),
('nt','Quantos livros tem o Novo Testamento?','["27", "39", "21", "12"]'::jsonb,0,2),
('nt','Em qual festa o Espírito Santo desceu sobre os discípulos?','["Páscoa", "Tabernáculos", "Pentecostes", "Purim"]'::jsonb,2,2),
('nt','Quem Jesus ressuscitou depois de quatro dias no túmulo?','["Jairo", "Lázaro", "Estêvão", "Dorcas"]'::jsonb,1,2),
('nt','Em que ilha João estava quando escreveu o Apocalipse?','["Malta", "Chipre", "Creta", "Patmos"]'::jsonb,3,2),
('nt','Quantos leprosos Jesus curou quando só um voltou para agradecer?','["3", "7", "10", "12"]'::jsonb,2,2),
('nt','Quem andou sobre as águas em direção a Jesus?','["Pedro", "João", "Tiago", "André"]'::jsonb,0,2),
('nt','Para quantas igrejas da Ásia João escreveu no Apocalipse?','["7", "3", "10", "12"]'::jsonb,0,2),
('nt','Qual era o ofício de Paulo, além de pregar?','["Pescar", "Fazer tendas", "Cobrar impostos", "Trabalhar o ferro"]'::jsonb,1,2),
('nt','Quem foi obrigado a ajudar Jesus a carregar a cruz?','["José de Arimateia", "Nicodemos", "Simão de Cirene", "Barrabás"]'::jsonb,2,2),
('nt','Quem era o rei da Judeia quando Jesus nasceu?','["Pilatos", "César Augusto", "Agripa", "Herodes"]'::jsonb,3,2),
('nt','Em que cidade os discípulos foram chamados cristãos pela primeira vez?','["Antioquia", "Jerusalém", "Éfeso", "Corinto"]'::jsonb,0,3),
('nt','Quem foi escolhido para o lugar de Judas entre os doze?','["Barnabé", "Matias", "Silas", "Timóteo"]'::jsonb,1,3),
('nt','Como se chamava o servo que teve a orelha cortada por Pedro?','["Caifás", "Alexandre", "Malco", "Rufo"]'::jsonb,2,3),
('nt','Qual destes livros tem um só capítulo?','["Tito", "Colossenses", "2 Timóteo", "Filemom"]'::jsonb,3,3),
('nt','Que jovem dormiu e caiu da janela enquanto Paulo pregava?','["Êutico", "Tíquico", "Trófimo", "Epafras"]'::jsonb,0,3),
('nt','Em que ilha Paulo foi parar depois do naufrágio?','["Chipre", "Malta", "Creta", "Patmos"]'::jsonb,1,3),
('nt','A quem Lucas dedicou o seu evangelho e o livro de Atos?','["Timóteo", "Cornélio", "Teófilo", "Tito"]'::jsonb,2,3),
('nt','Quem era o escravo fugitivo da carta a Filemom?','["Epafrodito", "Demas", "Arquipo", "Onésimo"]'::jsonb,3,3),
('nt','Em que cidade Paulo nasceu?','["Tarso", "Damasco", "Antioquia", "Roma"]'::jsonb,0,3),
('nt','Que casal mentiu sobre o valor da venda de um terreno?','["Áquila e Priscila", "Ananias e Safira", "Zacarias e Isabel", "Félix e Drusila"]'::jsonb,1,3),
('nt','Como se chamava o tanque de cinco alpendres, em Jerusalém?','["Siloé", "Cedrom", "Betesda", "Giom"]'::jsonb,2,3),
('nt','Qual deusa era adorada em Éfeso, segundo Atos?','["Vênus", "Minerva", "Juno", "Diana"]'::jsonb,3,3),
('nt','Onde Paulo falou sobre o Deus desconhecido, em Atenas?','["Areópago", "Sinédrio", "Pretório", "Pórtico de Salomão"]'::jsonb,0,3),
('nt','Quem foi o mestre de Paulo na lei judaica?','["Nicodemos", "Gamaliel", "Caifás", "Anás"]'::jsonb,1,3),
('nt','Quantos capítulos tem o Apocalipse?','["18", "24", "22", "28"]'::jsonb,2,3),
('pers','Pastor que virou rei e escreveu muitos salmos:','["Saul", "Davi", "Salomão", "Samuel"]'::jsonb,1,1),
('pers','Homem que perdeu tudo, permaneceu fiel e foi restaurado:','["Jó", "Jeremias", "Ló", "Neemias"]'::jsonb,0,1),
('pers','Irmão de Moisés e primeiro sumo sacerdote:','["Arão", "Josué", "Calebe", "Levi"]'::jsonb,0,1),
('pers','Homem que viveu mais anos segundo a Bíblia (969):','["Adão", "Noé", "Matusalém", "Enoque"]'::jsonb,2,1),
('pers','Primeiro homem criado por Deus:','["Abel", "Sete", "Adão", "Noé"]'::jsonb,2,1),
('pers','Sucessor de Moisés que levou o povo a Canaã:','["Josué", "Calebe", "Gideão", "Arão"]'::jsonb,0,1),
('pers','Irmão que matou Abel:','["Sete", "Caim", "Esaú", "Lameque"]'::jsonb,1,1),
('pers','Construiu a arca e salvou a família do dilúvio:','["Noé", "Abraão", "Moisés", "Ló"]'::jsonb,0,1),
('pers','Primeira mulher da Bíblia:','["Sara", "Eva", "Maria", "Raquel"]'::jsonb,1,1),
('pers','Ganhou do pai uma túnica colorida:','["Benjamim", "Davi", "José", "Isaque"]'::jsonb,2,1),
('pers','Carpinteiro de Nazaré, marido de Maria:','["Zacarias", "Pedro", "Tiago", "José"]'::jsonb,3,1),
('pers','Filho de Davi, famoso pela sabedoria:','["Salomão", "Absalão", "Saul", "Samuel"]'::jsonb,0,1),
('pers','Mulher que escondeu os espias em Jericó:','["Raabe", "Rute", "Débora", "Abigail"]'::jsonb,0,2),
('pers','Juíza e profetisa que liderou Israel:','["Ester", "Ana", "Débora", "Miriã"]'::jsonb,2,2),
('pers','Profeta que ungiu Saul e Davi:','["Natã", "Samuel", "Elias", "Isaías"]'::jsonb,1,2),
('pers','Médico que escreveu um evangelho e o livro de Atos:','["Marcos", "Lucas", "João", "Tito"]'::jsonb,1,2),
('pers','Primeiro mártir cristão, apedrejado:','["Tiago", "Estêvão", "Filipe", "Barnabé"]'::jsonb,1,2),
('pers','Mãe de Samuel, que orou pedindo um filho:','["Sara", "Ana", "Raquel", "Isabel"]'::jsonb,1,2),
('pers','Líder que reconstruiu os muros de Jerusalém:','["Esdras", "Neemias", "Zorobabel", "Ageu"]'::jsonb,1,2),
('pers','Jovem que Paulo chamava de filho na fé:','["Timóteo", "Silas", "Lucas", "Marcos"]'::jsonb,0,2),
('pers','Vendedora de púrpura que se converteu em Filipos:','["Priscila", "Lídia", "Febe", "Dorcas"]'::jsonb,1,2),
('pers','Juiz que venceu com apenas trezentos homens:','["Sansão", "Gideão", "Jefté", "Eúde"]'::jsonb,1,2),
('pers','Profeta que viu o vale de ossos secos:','["Ezequiel", "Daniel", "Isaías", "Amós"]'::jsonb,0,2),
('pers','Moabita que disse: o teu Deus é o meu Deus:','["Orfa", "Rute", "Noemi", "Raabe"]'::jsonb,1,2),
('pers','Fariseu que visitou Jesus de noite:','["Nicodemos", "Gamaliel", "Zaqueu", "José de Arimateia"]'::jsonb,0,2),
('pers','Profetisa consultada quando acharam o livro da Lei, no tempo de Josias:','["Débora", "Hulda", "Miriã", "Ana"]'::jsonb,1,3),
('pers','Matou o general Sísera com uma estaca de tenda:','["Débora", "Raabe", "Jael", "Dalila"]'::jsonb,2,3),
('pers','Escrivão do profeta Jeremias:','["Safã", "Esdras", "Geazi", "Baruque"]'::jsonb,3,3),
('pers','Comandante do exército de Davi:','["Joabe", "Abner", "Urias", "Amasa"]'::jsonb,0,3),
('pers','Filho de Davi que tentou tomar o trono do pai:','["Amnom", "Absalão", "Salomão", "Natã"]'::jsonb,1,3),
('pers','Avó de Timóteo:','["Eunice", "Priscila", "Loide", "Febe"]'::jsonb,2,3),
('pers','General da Síria curado de lepra:','["Hazael", "Ben-Hadade", "Rabsaqué", "Naamã"]'::jsonb,3,3),
('pers','Servo de Eliseu que ficou leproso por causa da cobiça:','["Geazi", "Obadias", "Baruque", "Ziba"]'::jsonb,0,3),
('pers','Sacerdote que criou o menino Samuel no templo:','["Zadoque", "Eli", "Abiatar", "Fineias"]'::jsonb,1,3),
('pers','Rei de Salém e sacerdote que abençoou Abraão:','["Abimeleque", "Jetro", "Melquisedeque", "Adonisedeque"]'::jsonb,2,3),
('pers','Marido de Priscila, que fazia tendas com Paulo:','["Apolo", "Erasto", "Estéfanas", "Áquila"]'::jsonb,3,3),
('pers','Esposa de Nabal que evitou uma tragédia com Davi:','["Abigail", "Mical", "Bate-Seba", "Ainoã"]'::jsonb,0,3),
('pers','Pediu a Pilatos o corpo de Jesus:','["Nicodemos", "José de Arimateia", "Simão de Cirene", "João"]'::jsonb,1,3),
('pers','Servia à igreja de Cencreia e é elogiada por Paulo em Romanos:','["Lídia", "Dorcas", "Febe", "Eunice"]'::jsonb,2,3),
('vers','“Porque Deus amou o mundo de tal maneira que deu o seu Filho ___” (João 3:16)','["amado", "unigênito", "primogênito", "eterno"]'::jsonb,1,1),
('vers','“O Senhor é o meu ___; nada me faltará” (Salmos 23:1)','["rei", "pastor", "escudo", "refúgio"]'::jsonb,1,1),
('vers','“Posso todas as coisas naquele que me ___” (Filipenses 4:13)','["sustenta", "fortalece", "guarda", "ama"]'::jsonb,1,1),
('vers','“No princípio, criou Deus os céus e a ___” (Gênesis 1:1)','["luz", "terra", "vida", "água"]'::jsonb,1,1),
('vers','“Eu sou o caminho, e a verdade, e a ___” (João 14:6)','["luz", "porta", "vida", "paz"]'::jsonb,2,1),
('vers','“Vinde a mim, todos os que estais cansados e ___” (Mateus 11:28)','["tristes", "oprimidos", "perdidos", "sozinhos"]'::jsonb,1,1),
('vers','“Buscai primeiro o Reino de Deus, e a sua ___” (Mateus 6:33)','["glória", "justiça", "paz", "graça"]'::jsonb,1,1),
('vers','“Eis que estou à porta e ___” (Apocalipse 3:20)','["chamo", "espero", "bato", "entro"]'::jsonb,2,1),
('vers','“O choro pode durar uma noite, mas a alegria vem pela ___” (Salmos 30:5)','["tarde", "manhã", "fé", "graça"]'::jsonb,1,1),
('vers','“Nisto todos conhecerão que sois meus discípulos, se vos amardes uns aos ___” (João 13:35)','["irmãos", "outros", "próximos", "amigos"]'::jsonb,1,1),
('vers','“Instrui o menino no caminho em que deve ___” (Provérbios 22:6)','["andar", "correr", "crescer", "ficar"]'::jsonb,0,1),
('vers','“Jesus ___.” (João 11:35)','["orou", "chorou", "dormiu", "sorriu"]'::jsonb,1,1),
('vers','“Alegrei-me quando me disseram: Vamos à ___ do Senhor!” (Salmos 122:1)','["festa", "cidade", "casa", "terra"]'::jsonb,2,1),
('vers','“Lâmpada para os meus pés é tua ___” (Salmos 119:105)','["palavra", "lei", "luz", "graça"]'::jsonb,0,2),
('vers','“Chegai-vos a Deus, e ele se chegará a ___” (Tiago 4:8)','["nós", "vós", "todos", "ti"]'::jsonb,1,2),
('vers','“Aquietai-vos e sabei que eu sou ___” (Salmos 46:10)','["Senhor", "Deus", "fiel", "santo"]'::jsonb,1,2),
('vers','“O amor é sofredor, é ___” (1 Coríntios 13:4)','["paciente", "benigno", "bondoso", "fiel"]'::jsonb,1,2),
('vers','“Eu sou a videira, vós, as ___” (João 15:5)','["folhas", "uvas", "varas", "raízes"]'::jsonb,2,2),
('vers','“Confia no Senhor de todo o teu coração e não te estribes no teu próprio ___” (Provérbios 3:5)','["entendimento", "caminho", "saber", "coração"]'::jsonb,0,2),
('vers','“Lançando sobre ele toda a vossa ___, porque ele tem cuidado de vós” (1 Pedro 5:7)','["dor", "tristeza", "solicitude", "culpa"]'::jsonb,2,2),
('vers','“Porque o Senhor, teu Deus, é contigo, por onde quer que ___” (Josué 1:9)','["fores", "andares", "estiveres", "olhares"]'::jsonb,1,2),
('vers','“Os céus manifestam a ___ de Deus” (Salmos 19:1)','["força", "bondade", "palavra", "glória"]'::jsonb,3,2),
('vers','“O Senhor é a minha luz e a minha ___; a quem temerei?” (Salmos 27:1)','["salvação", "força", "alegria", "paz"]'::jsonb,0,2),
('vers','“Porque o salário do pecado é a ___” (Romanos 6:23)','["dor", "morte", "culpa", "perdição"]'::jsonb,1,2),
('vers','“Lembra-te do dia do ___, para o santificar” (Êxodo 20:8)','["Senhor", "descanso", "sábado", "perdão"]'::jsonb,2,2),
('vers','“E conhecereis a verdade, e a verdade vos ___” (João 8:32)','["salvará", "guiará", "curará", "libertará"]'::jsonb,3,2),
('vers','“Elevo os meus olhos para os ___” (Salmos 121:1)','["montes", "céus", "altos", "anjos"]'::jsonb,0,2),
('vers','“Revesti-vos de toda a ___ de Deus” (Efésios 6:11)','["força", "armadura", "graça", "palavra"]'::jsonb,1,2),
('vers','“Ora, a fé é o firme ___ das coisas que se esperam” (Hebreus 11:1)','["alicerce", "sinal", "fundamento", "caminho"]'::jsonb,2,3),
('vers','“… gozo, paz, ___, benignidade, bondade …” (Gálatas 5:22)','["humildade", "esperança", "misericórdia", "longanimidade"]'::jsonb,3,3),
('vers','“Deus é o nosso refúgio e fortaleza, ___ bem presente na angústia” (Salmos 46:1)','["socorro", "auxílio", "amigo", "abrigo"]'::jsonb,0,3),
('vers','“O coração alegre serve de bom ___” (Provérbios 17:22)','["alimento", "remédio", "exemplo", "conselho"]'::jsonb,1,3),
('vers','“Não se aparte da tua boca o ___ desta Lei” (Josué 1:8)','["temor", "ensino", "livro", "mandamento"]'::jsonb,2,3),
('vers','“Combati o bom ___, acabei a carreira, guardei a fé” (2 Timóteo 4:7)','["caminho", "inimigo", "propósito", "combate"]'::jsonb,3,3),
('vers','“A resposta branda desvia o ___” (Provérbios 15:1)','["furor", "ódio", "mal", "inimigo"]'::jsonb,0,3),
('vers','“… proveitosa para ensinar, para ___, para corrigir …” (2 Timóteo 3:16)','["exortar", "redarguir", "consolar", "edificar"]'::jsonb,1,3),
('vers','“Não to mandei eu? ___-te e tem bom ânimo” (Josué 1:9)','["Levanta", "Alegra", "Esforça", "Prepara"]'::jsonb,2,3),
('vers','“E sede ___ da palavra e não somente ouvintes” (Tiago 1:22)','["mensageiros", "guardadores", "amigos", "cumpridores"]'::jsonb,3,3),
('vers','“… seria como o ___ que soa ou como o sino que tine” (1 Coríntios 13:1)','["metal", "vento", "trovão", "tambor"]'::jsonb,0,3),
('vers','“A minha graça te basta, porque o meu ___ se aperfeiçoa na fraqueza” (2 Coríntios 12:9)','["amor", "poder", "Espírito", "plano"]'::jsonb,1,3),
('vers','“… e isso não vem de vós; é ___ de Deus” (Efésios 2:8)','["obra", "graça", "dom", "favor"]'::jsonb,2,3),
('geral','Qual é a capital do Brasil?','["Rio de Janeiro", "São Paulo", "Brasília", "Salvador"]'::jsonb,2,1),
('geral','Qual é a capital do Maranhão?','["Teresina", "São Luís", "Belém", "Fortaleza"]'::jsonb,1,1),
('geral','Qual é o maior planeta do sistema solar?','["Saturno", "Terra", "Júpiter", "Netuno"]'::jsonb,2,1),
('geral','Qual é o maior oceano do mundo?','["Atlântico", "Índico", "Pacífico", "Ártico"]'::jsonb,2,1),
('geral','Que gás respiramos para viver?','["Oxigênio", "Hidrogênio", "Gás carbônico", "Nitrogênio"]'::jsonb,0,1),
('geral','Qual é o maior país da América do Sul?','["Argentina", "Peru", "Brasil", "Colômbia"]'::jsonb,2,1),
('geral','Quanto é 7 × 8?','["54", "56", "58", "64"]'::jsonb,1,1),
('geral','Em que continente fica o Egito?','["Ásia", "Europa", "África", "Oceania"]'::jsonb,2,1),
('geral','Azul misturado com amarelo dá que cor?','["Roxo", "Laranja", "Verde", "Marrom"]'::jsonb,2,1),
('geral','Quantos jogadores de cada time ficam em campo no futebol?','["9", "10", "11", "12"]'::jsonb,2,1),
('geral','Qual é a estrela do nosso sistema solar?','["Lua", "Sol", "Sírius", "Polar"]'::jsonb,1,1),
('geral','Qual é a língua oficial do Brasil?','["Espanhol", "Português", "Inglês", "Tupi"]'::jsonb,1,1),
('geral','Quantas horas tem um dia?','["12", "24", "36", "48"]'::jsonb,1,1),
('geral','Qual animal é conhecido como o rei da selva?','["Tigre", "Elefante", "Leão", "Gorila"]'::jsonb,2,1),
('geral','Quantos lados tem um hexágono?','["5", "6", "7", "8"]'::jsonb,1,2),
('geral','Qual é o planeta mais próximo do Sol?','["Vênus", "Marte", "Mercúrio", "Terra"]'::jsonb,2,2),
('geral','Em que ano os portugueses chegaram ao Brasil?','["1492", "1500", "1822", "1889"]'::jsonb,1,2),
('geral','Qual é a maior floresta tropical do mundo?','["Mata Atlântica", "Amazônia", "Cerrado", "Congo"]'::jsonb,1,2),
('geral','Quantos ossos tem, em média, o corpo de um adulto?','["106", "206", "306", "406"]'::jsonb,1,2),
('geral','Quantos estados tem o Brasil (sem contar o Distrito Federal)?','["24", "25", "26", "27"]'::jsonb,2,2),
('geral','Qual é a moeda do Japão?','["Iene", "Yuan", "Won", "Rupia"]'::jsonb,0,2),
('geral','Quem escreveu Dom Casmurro?','["José de Alencar", "Machado de Assis", "Jorge Amado", "Aluísio Azevedo"]'::jsonb,1,2),
('geral','Qual é a capital da Argentina?','["Montevidéu", "Santiago", "Buenos Aires", "Assunção"]'::jsonb,2,2),
('geral','Em que ano o Brasil ficou independente?','["1808", "1889", "1500", "1822"]'::jsonb,3,2),
('geral','Qual é a raiz quadrada de 144?','["12", "14", "16", "11"]'::jsonb,0,2),
('geral','Qual é o menor país do mundo?','["Mônaco", "Vaticano", "San Marino", "Malta"]'::jsonb,1,2),
('geral','Qual metal é líquido na temperatura ambiente?','["Chumbo", "Alumínio", "Mercúrio", "Prata"]'::jsonb,2,2),
('geral','Quem pintou a Mona Lisa?','["Michelangelo", "Van Gogh", "Picasso", "Leonardo da Vinci"]'::jsonb,3,2),
('geral','Qual é a capital do Canadá?','["Ottawa", "Toronto", "Montreal", "Vancouver"]'::jsonb,0,3),
('geral','Qual é a capital da Austrália?','["Sydney", "Camberra", "Melbourne", "Perth"]'::jsonb,1,3),
('geral','Qual é o símbolo químico do sódio?','["So", "S", "Na", "Sd"]'::jsonb,2,3),
('geral','Em que ano São Luís foi fundada?','["1549", "1500", "1755", "1612"]'::jsonb,3,3),
('geral','Quem fundou a cidade de São Luís?','["Franceses", "Portugueses", "Holandeses", "Espanhóis"]'::jsonb,0,3),
('geral','Quanto é 17 × 13?','["211", "221", "231", "201"]'::jsonb,1,3),
('geral','Que poeta maranhense escreveu a Canção do Exílio?','["Ferreira Gullar", "Sousândrade", "Gonçalves Dias", "Castro Alves"]'::jsonb,2,3),
('geral','Qual é o maior osso do corpo humano?','["Tíbia", "Úmero", "Fíbula", "Fêmur"]'::jsonb,3,3),
('geral','Qual foi a primeira capital do Brasil?','["Salvador", "Rio de Janeiro", "São Vicente", "Olinda"]'::jsonb,0,3),
('geral','Em que ano o ser humano pisou na Lua pela primeira vez?','["1961", "1969", "1972", "1957"]'::jsonb,1,3),
('geral','Em qual camada da atmosfera nós vivemos?','["Estratosfera", "Mesosfera", "Troposfera", "Termosfera"]'::jsonb,2,3),
('geral','Qual planeta demora mais para girar em torno de si mesmo?','["Marte", "Júpiter", "Netuno", "Vênus"]'::jsonb,3,3),
('geral','Qual é a capital da Turquia?','["Ancara", "Istambul", "Atenas", "Bucareste"]'::jsonb,0,3),
('geral','Quanto tempo a luz do Sol leva para chegar à Terra?','["Cerca de 8 segundos", "Cerca de 8 minutos", "Cerca de 8 horas", "Cerca de 1 dia"]'::jsonb,1,3),
('geral','Quantas cordas tem um violino?','["5", "6", "4", "7"]'::jsonb,2,3);
update public.perguntas p set opcoes = n.opcoes, correta = n.correta, nivel = n.nivel, ativa = true from _p n where n.cat = p.categoria and n.pergunta = p.pergunta;
update public.perguntas p set ativa = false where not exists (select 1 from _p n where n.cat = p.categoria and n.pergunta = p.pergunta);
insert into public.perguntas(categoria, pergunta, opcoes, correta, nivel) select cat, pergunta, opcoes, correta, nivel from _p n where not exists (select 1 from public.perguntas p where n.cat = p.categoria and n.pergunta = p.pergunta);

do $$ declare f record; begin for f in select p.oid::regprocedure as s, p.proname from pg_proc p where pronamespace = 'public'::regnamespace loop
  execute format('revoke all on function %s from public', f.s);
  if f.proname like '\_%' then execute format('revoke all on function %s from anon, authenticated', f.s); execute format('grant execute on function %s to service_role', f.s);
  else execute format('grant execute on function %s to anon, authenticated, service_role', f.s); end if; end loop; end $$;
