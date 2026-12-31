-- AgaBank v14: grava a visão de cada jogador sem deixar versão antiga sobrescrever a nova
create or replace function public._visoes_salvar(p_linhas jsonb) returns void language sql security definer set search_path to '' as $f$
  insert into public.partida_visoes(partida_id, conta_id, versao, visao)
  select (x->>'partida_id')::bigint, (x->>'conta_id')::uuid, (x->>'versao')::int, x->'visao' from jsonb_array_elements(p_linhas) x
  on conflict (partida_id, conta_id) do update set versao = excluded.versao, visao = excluded.visao where public.partida_visoes.versao < excluded.versao $f$;
revoke all on function public._visoes_salvar(jsonb) from public, anon, authenticated; grant execute on function public._visoes_salvar(jsonb) to service_role;

-- Memória: o app passa a receber quem achou cada par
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
      then json_build_object('s', e->'cartas'->>(k-1), 'dono', e->'achadas'->>((k-1)::text)) else json_build_object('s', null) end order by k)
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
