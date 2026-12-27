-- homem ou mulher: deduzido pelo primeiro nome; null quando o nome serve para os dois
alter table public.contas add column if not exists sexo text check (sexo in ('F','M'));
create or replace function public._sexo_do_nome(p_nome text) returns text language plpgsql immutable set search_path to '' as $f$
declare p text[]; n text;
begin
  p := regexp_split_to_array(trim(regexp_replace(translate(upper(coalesce(p_nome,'')), 'ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇ', 'AAAAAEEEEIIIIOOOOOUUUUC'), '[^A-Z ]', ' ', 'g')), '\s+');
  if array_length(p,1) > 1 then
    if p[1] = any(array['DRA','SRA','DONA','IRMA','TIA','PASTORA','PROFA']) then return 'F'; end if;
    if p[1] = any(array['PR','SR','IRMAO','TIO','PASTOR','ANCIAO']) then return 'M'; end if;
    if p[1] = any(array['DR','DON','MISS','PROF']) then p := p[2:]; end if;
  end if;
  n := coalesce(p[1], '');
  if length(n) < 2 or n = any(string_to_array('ADENIR ALCIR ALEXIS ALISON ALISSON ANGEL BELYT CHRIS CIRENE CLAIR DARCI DARCY DEJANIR DEUSIMAR DOMINIQUE EDIMAR EDIR ELOI EVANIR FRAN GEOVANY GIOVANY GISLAN IRAN ITAMAR IVANIR JACI JACIR JACY JOCI JOSIMAR JURACI JURACY JUREMIR KIM LINDOMAR LOREN LUCIMAR MAR NADIR OSMARINE PAZ RENE RENEE ROSIMAR SAM SASHA VALDECI VALDECY', ' ')) then return null; end if;
  if n = any(string_to_array('ABIGAIL ADELAIDE AGNES ALCIONE ANY ARACI ASTRID BEATRIZ BEL BETH CARMEM CARMEN CAROL CELESTE CHLOE CLEUDE CLEUDES CLOE CONCEICAO CRIS DAGMAR DAPHNE DOLORES DOMINGAS DORIS DULCE EDITE EDITH ELIS ELISABETH ELIZABETH EMANUELY EMILE EMILLE EMILY ESTER ESTHER EVELIN EVELYN GLAUCE GORETH GORETTI GRACE HELEN HELLEN HERMIONE HILARY HILLARY INES INGRID IRACI IRIS ISABEL ISABELY ISIS IVONE IVY JAMILE JENNIFER JOSELI JOYCE JUDITE JUDITH KAMILE KAMILLE KAREN KAROL KATE KATHLEEN KETHELEN KETLEN KETLYN LAIS LANY LARISSE LEONOR LILIAN LILY LIS LIZ LOURDES LUCI LUCY LUDIMILE LURDES LUZ LUZENIR LUZIMAR MABEL MAGALI MAITE MARGARETH MARLI MARLY MARY MARYLIN MEL MERCEDES MERI MERY MIRIAM MIRIAN MONIQUE NATALIE NATALY NATHALIE NATHALY NEUDE NICOLE NICOLI NICOLLE NICOLY NOEME NOEMI PATTY PATY PENELOPE PRISCILE QUEREN RACHEL RAFAELY RAQUEL ROSE ROSELI ROSELY ROSEMARY ROSEMEIRE ROSIMEIRE ROSIMERE RUTE RUTH SAMIRES SARAI SCARLET SCARLETT SHEILE SHIRLEY SIGRID SIMONE SOFIE SOL SOLANGE SOPHIE STEFANIE STEFANY STEPHANIE STEPHANY STHEFANY SUELEN SUELI SUELLEN SUELY SULAMITH SUSAN TAIS TAMARES TAMIRES TAMIRIS TAYS THAIS THAMIRES THAMIRIS THAYS TIFANY TIFFANY VIVIAN YASMIM YASMIN YONE ZENAIDE ZOE', ' ')) then return 'F'; end if;
  if n = any(string_to_array('ALCIDES ALEX ALEXANDRE ANDRE ANTHONY AQUILA ARISTIDES BARNABA BOBBY CAIQUE CAUA CAUE CHARLES COSTA DANTE DAVE DAVI DEDE DEIVE DIOGENES DUQUE ELI EUCLIDES EZRA FELICE FELIPE FELIPPE FILIPE GARCIA GEORGE GEOVANE GIOVANE GIOVANI GIOVANNE GIOVANNI GLAUBE GUILHERME HARRY HENRIQUE HENRY ISAQUE IURI JAIME JERRY JIMMY JOAB JOEL JOHNNY JOHNY JONNY JORGE JOSE JOSHUA JOSUA JOSUE JUCA KAIQUE KAUA KAUE LEVI LUCA LUIS LUIZ LUKA MICHEL MOISES NICOLA NOA NOAH NOE PHELIPE RAVI RICKY RONI RONY ROQUE RUBEM RUBENS RUI SACHA TALES TEDDY THALES TOME TONY ULISSES VICENTE WALLACE WENDEL WILLIAM YURI ZECA', ' ')) then return 'M'; end if;
  if n ~ '(A|AH)$' then return 'F'; end if;
  if n ~ 'O$' then return 'M'; end if;
  if n ~ '(ANE|ENE|INE|YNE|ELLE|ELE|ILDE|ICE|ISE|IZE|ETE|ETTE|EIDE|LLY|IELY|ANNY|ANNE|AISE|OYSE)$' then return 'F'; end if;
  if n ~ '(SON|TON|LAN|MAN|VAN|NAN|IEL|AEL|UEL|VAL|LDO|IUS|EUS|IAS|MIR|MAR|BER|DER|NER|TOR|UR|US|AS|OS|AN|ON|IM|IN|IR|ER|OR|AR|AL|IL|UL|U|EY|ERT|ARD|ICK|IK|CK|K|C|D|T)$' then return 'M'; end if;
  return null;
end $f$;
create or replace function public._contas_sexo() returns trigger language plpgsql set search_path to '' as $f$
begin if new.sexo is null then new.sexo := public._sexo_do_nome(new.nome); end if; return new; end $f$;
drop trigger if exists contas_sexo on public.contas;
create trigger contas_sexo before insert on public.contas for each row execute function public._contas_sexo();
update public.contas set sexo = public._sexo_do_nome(nome) where sexo is null;
revoke all on function public._sexo_do_nome(text), public._contas_sexo() from public, anon, authenticated;

create or replace function public.ger_contas(p_token uuid) returns json language plpgsql security definer set search_path to '' as $f$
begin
  perform public._sessao_equipe(p_token);
  return coalesce((select json_agg(x order by x.nome) from (
    select id, numero, nome, usuario, grupo, saldo, papel, nivel, ativo, radialista, sexo from public.contas) x), '[]'::json);
end $f$;

drop function public.ger_criar_conta(uuid,text,text,text,text,text);
create function public.ger_criar_conta(p_token uuid, p_nome text, p_usuario text, p_pin text, p_grupo text default null, p_papel text default 'cliente', p_sexo text default null)
returns json language plpgsql security definer set search_path to '' as $f$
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
          case when sub then 'gerente' else 'cliente' end, case when sub then 'sub' else 'total' end, radio, nullif(p_sexo,''))
  returning * into r;
  if not sub then
    insert into public.notificacoes(conta_id, tipo, titulo, corpo, push) values (r.id, 'aviso',
      'Bem-vindo(a) ao AgaBank!', 'Sua conta nº ' || lpad(r.numero::text, 4, '0') || ' está aberta. Participe do retiro e junte Agapix!', false);
  end if;
  return json_build_object('id', r.id, 'numero', r.numero, 'sexo', r.sexo);
end $f$;

drop function public.ger_editar_conta(uuid,uuid,text,text,text,boolean);
create function public.ger_editar_conta(p_token uuid, p_conta uuid, p_nome text, p_grupo text, p_pin text default null, p_ativo boolean default true, p_sexo text default null)
returns void language plpgsql security definer set search_path to '' as $f$
declare g public.contas;
begin
  g := public._sessao(p_token, true);
  if p_conta = g.id and not p_ativo then raise exception 'Você não pode desativar a própria conta.'; end if;
  if p_pin is not null and p_pin <> '' and p_pin !~ '^[0-9]{4,6}$' then
    raise exception 'O PIN deve ter de 4 a 6 números.'; end if;
  update public.contas set nome = coalesce(nullif(trim(p_nome),''), nome),
    grupo = nullif(trim(coalesce(p_grupo,'')),''), ativo = p_ativo, sexo = coalesce(nullif(p_sexo,''), sexo),
    pin_hash = case when coalesce(p_pin,'') = '' then pin_hash else extensions.crypt(p_pin, extensions.gen_salt('bf')) end,
    falhas = 0, bloqueado_ate = null
   where id = p_conta;
  if coalesce(p_pin,'') <> '' and p_conta <> g.id then
    insert into public.notificacoes(conta_id, tipo, titulo, corpo, push) values (p_conta, 'seguranca',
      'Seu PIN foi alterado', 'O gerente cadastrou um PIN novo para a sua conta.', false);
  end if;
  if not p_ativo then delete from public.sessoes where conta_id = p_conta; end if;
end $f$;
grant execute on function public.ger_criar_conta(uuid,text,text,text,text,text,text), public.ger_editar_conta(uuid,uuid,text,text,text,boolean,text) to anon, authenticated, service_role;

-- cadastro em lote e contas dos quitados repassam o sexo escolhido
do $d$ declare f record; d text; begin
  for f in select oid from pg_proc where pronamespace='public'::regnamespace and proname in ('ger_criar_lote','ger_criar_quitados') loop
    d := pg_get_functiondef(f.oid);
    if position('p->>''sexo''' in d) = 0 then
      if position('p->>''grupo'', ''cliente'')' in d) = 0 then raise exception 'trecho não encontrado'; end if;
      execute replace(d, 'p->>''grupo'', ''cliente'')', 'p->>''grupo'', ''cliente'', p->>''sexo'')'); end if;
  end loop; end $d$;
notify pgrst, 'reload schema';
