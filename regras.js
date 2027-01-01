/* Corredor Sem Dor 2.0: REGRAS DO PLANO.
   Um arquivo só, lido pelo app E pelo painel, para os dois nunca mais discordarem.
   Não mexe em tela, internet nem banco: recebe dados e devolve o resultado. Por isso dá para testar sozinho (testes.js).
   Uso: const R = CSD_REGRAS({ EX, SIGNAL_MAP, GEMEOS })  // catálogo que já existe no index.html */
;(function (raiz) {
const DIA = 86400000
const ORDEM = ['tornozelo','quadril_mob','gluteo','propriocepcao','panturrilha','quadril_forca','flexores']
const ORDEM_TREINO = ['quadril_mob','tornozelo','propriocepcao','gluteo','quadril_forca','panturrilha','flexores'] // ordem dentro do treino (programas)
const NIVEIS = ['init','mid','adv']
const SALTOS = new Set(['e_agach_salto','e_saltos_quad','e_salto_lat_cong','e_salto_cong','e_aterrissagem_unilat'])
const FORA_DO_PLANO = new Set(['g_equilibrio'])                      // teste da avaliação nunca vira treino
const FORA_DOS_PROGRAMAS = new Set(['e_pe_fechado','e_prop_fechado']) // depois do Mês 3 (igual ao protótipo)
const BLOQUEIO_SEM_REPOR = Date.parse('2026-12-21T18:47:00Z')         // mesma data do app atual

/* Testes da 2.0: opção → achados. As respostas da versão atual continuam valendo (mesmos nomes). */
const TESTES = {
  agachamento:{calc:['tornozelo'],fundo:['tornozelo','quadril_mob'],dor_calc:['panturrilha','tornozelo'],dor_joelho:['quadril_forca']},
  pelvica:{nao_mant:['gluteo'],caimbra:['gluteo'],lombar:['gluteo','flexores']},
  equilibrio:{aberto_fail:['propriocepcao'],fechado_fail:['propriocepcao'],lado:['propriocepcao'],dor_pe:['tornozelo']},
  panturrilha:{nao_rep:['panturrilha'],dor_torn:['tornozelo'],dor_aquiles:['panturrilha'],caimbra_pant:['panturrilha'],vira:['propriocepcao']},
  stepdown:{controle:['quadril_forca'],valgo:['quadril_forca'],dor_frente:['quadril_forca'],tremor:['quadril_forca']},
  noventa:{nao_enc:['quadril_mob'],assim:['quadril_mob'],dor_virilha:['quadril_mob']},
  thomas:{levanta:['flexores'],dor:['flexores'],abre:['flexores','quadril_mob']}
}
/* Doses corrigidas para bater com os vídeos (1º/jan/2027). Os planos salvos guardam o texto antigo: troca ao ler. */
const DOSE_ANTIGA = {
  e_elev_pelv:{"3 séries · 12 reps": "3 séries · 8 reps cada lado", "3 séries · 15 reps": "3 séries · 10 reps cada lado", "3 séries · 12 reps unilateral": "3 séries · 12 reps cada lado"},
  e_coice:{"3 séries · 15 reps com elástico": "3 séries · 15 reps cada lado", "3 séries · 15 reps elástico + pausa no topo": "3 séries · 15 reps cada lado"},
  e_volta_mundo:{"3 séries · 30s · em pé": "3 séries · 30s cada lado · em pé", "3 séries · 30s · em pé com carga": "3 séries · 30s cada lado · em pé"},
  e_volta_mundo_4apoios:{"3 séries · 30s · 4 apoios": "3 séries · 30s cada lado · 4 apoios"},
  e_pe_fechado:{"3 séries · 45s": "3 séries · 45s cada lado", "3 séries · 60s · superfície instável": "3 séries · 60s cada lado"},
  e_prop_fechado:{"3 séries · 45s": "3 séries · 45s cada lado", "3 séries · 60s · superfície instável": "3 séries · 60s cada lado"},
  e_plant:{"3 séries · 12 reps · mãos na parede": "3 séries · 12 reps cada lado", "3 séries · 15 reps · sem apoio": "3 séries · 15 reps cada lado", "3 séries · 15 reps · superfície inclinada": "3 séries · 15 reps cada lado"},
  e_plant_6kg:{"3 séries · 12 reps": "3 séries · 12 reps cada lado", "3 séries · 15 reps · c/ peso extra de 6kg": "3 séries · 15 reps cada lado · c/ peso extra de 6kg"},
  e_iliopsoas:{"3 séries · 60s": "3 séries · 60s cada lado", "3 séries · 60s com elevação de braço": "3 séries · 60s cada lado"},
  e_iliopsoas_esp:{"3 séries · 60s": "3 séries · 60s cada lado", "3 séries · 60s com elevação de braço": "3 séries · 60s cada lado"},
  e_noventa:{"3 séries · 60s cada lado": "3 séries · 60s alternando os lados", "3 séries · 60s + rotação ativa": "3 séries · 60s alternando os lados", "3 séries · 90s + pressão ativa": "3 séries · 90s alternando os lados"},
  g_cocoras:{"2 séries · 30 segundos": "2 séries · 60 segundos", "2 séries · 45 segundos": "2 séries · 60 segundos"},
  e_cocoras:{"3 séries · 45s": "3 séries · 60s", "3 séries · 60s com carga leve": "3 séries · 60s"},
  g_terra:{"3 séries · 10 reps": "3 séries · 10 reps cada lado", "3 séries · 12 reps": "3 séries · 12 reps cada lado"},
  e_prancha_lat:{"3 séries · 10 reps": "3 séries · 10 reps cada lado", "3 séries · 12 reps": "3 séries · 12 reps cada lado"},
  e_escalador:{"3 séries · 10 reps": "3 séries · 10 reps cada lado", "3 séries · 12 reps": "3 séries · 12 reps cada lado"},
  e_sentar_levantar_1pe:{"2 séries · 6 reps": "2 séries · 6 reps cada lado", "3 séries · 8 reps": "3 séries · 8 reps cada lado", "3 séries · 10 reps": "3 séries · 10 reps cada lado"},
  g_panturrilha:{"3 séries · 8 reps · mãos na parede": "3 séries · 8 reps cada lado · mãos na parede", "3 séries · 10 reps": "3 séries · 10 reps cada lado", "3 séries · 12 reps": "3 séries · 12 reps cada lado"},
  e_bulg:{"3 séries · 10 reps": "3 séries · 10 reps cada lado", "3 séries · 10 reps com carga": "3 séries · 10 reps cada lado"},
  e_prop_step:{"3 séries · 8 reps": "3 séries · 8 reps cada lado", "3 séries · 10 reps com pausa": "3 séries · 10 reps cada lado"},
  e_step_esp:{"3 séries · 10 reps": "3 séries · 10 reps cada lado", "3 séries · 12 reps com pausa no fundo": "3 séries · 12 reps cada lado"},
  e_skatista:{"3 séries · 10 reps": "3 séries · 10 reps cada lado", "3 séries · 12 reps + pausa": "3 séries · 12 reps cada lado"},
  e_meio_ajoel:{"3 séries · 12 reps cada lado": "3 séries · 60s cada lado", "3 séries · 15 reps": "3 séries · 60s cada lado", "3 séries · 15 reps com elástico": "3 séries · 60s cada lado"},
  e_agach_ponta:{"3 séries · 12 reps unilateral": "3 séries · 12 reps"},
  e_prop_ponta:{"3 séries · 10 reps unilateral": "3 séries · 10 reps"}
}
const doseAtual = (id, d) => DOSE_ANTIGA[id]?.[d] || d
const unico = l => [...new Set(l)]
const lista = v => Array.isArray(v) ? v : []

/* ═════ 1. AVALIAÇÃO ═════
   a = { dor, intens 0–10, tempo/correndo/diaadia/mudou/sono/estresse (pontos 0–2), menosDe6Meses, corridas 0–5, outras 0|2|3,
         alertas:[], fratura, pontos:[{principal,sinais}], testes:{id:[opções]}, doeu:{'teste.opção':'leve|moderada|forte'} } */
function nota(a) {
  let n = 0
  if (a.dor) { const v = a.intens || 0; n += (v <= 3 ? 0 : v <= 6 ? 1 : 2) + (a.tempo||0) + (a.correndo||0) + (a.diaadia||0) }
  n += (a.mudou||0) + Math.ceil(((a.sono||0) + (a.estresse||0)) / 2)
  const fortes = Object.keys(TESTES).filter(t => lista(a.testes?.[t]).some(o => a.doeu?.[t + '.' + o] === 'forte'))
  return n + (fortes.length >= 2 ? 2 : 0)
}
function achados(testes) {               // cada teste soma no máximo 2 no mesmo achado
  const out = {}
  Object.keys(TESTES).forEach(t => {
    const c = {}
    unico(lista(testes?.[t])).forEach(o => lista(TESTES[t][o]).forEach(s => c[s] = (c[s]||0) + 1))
    Object.keys(c).forEach(s => out[s] = (out[s]||0) + Math.min(2, c[s]))
  })
  return out
}
function nivelDoTeste(testes) { const e = lista(testes?.equilibrio); return e.includes('aberto_fail') ? 0 : e.includes('fechado_fail') ? 1 : 2 }
function avaliar(a) {
  const n = nota(a), alerta = lista(a.alertas).length > 0
  const faixa = alerta || a.fratura || n >= 10 ? 'vermelha' : n >= 5 ? 'amarela' : 'verde'
  const sinais = achados(a.testes), pts = lista(a.pontos), pr = pts.find(p => p.principal)
  const peso = s => (pr && lista(pr.sinais).includes(s) ? 2 : 0) + (pts.some(p => lista(p.sinais).includes(s)) ? 1 : 0)
  const ordem = Object.keys(sinais).sort((x, y) => sinais[y]-sinais[x] || peso(y)-peso(x) || ORDEM.indexOf(x)-ORDEM.indexOf(y))
  const base = nivelDoTeste(a.testes)
  const motivo = alerta ? 'alerta' : n >= 10 ? 'nota' : a.fratura ? 'fratura' : null
  return { nota:n, faixa, motivo, sinais, ordem, critico:ordem[0] || null, base, menosDe6Meses:!!a.menosDe6Meses,
           nivel:nivelDoMes({ mes:0, faixa, menosDe6Meses:a.menosDe6Meses, base }),
           maxSemana:maxPorSemana({ faixa, mes:0, corridas:a.corridas, outras:a.outras }) }
}
/* Dose: só o Mês 1 desce. "Segurar" (piorou na reavaliação) = não passa do nível que a pessoa já usava. */
function nivelDoMes({ mes, faixa, menosDe6Meses, base, anterior, segurar }) {
  let n = base
  if (mes === 0) n = faixa === 'vermelha' ? 0 : faixa === 'amarela' || menosDe6Meses ? Math.max(0, base - 1) : base
  return segurar && anterior != null ? Math.min(n, anterior) : n
}
/* Saltos: verde sempre · amarela a partir do Mês 2 · vermelha (nota, alerta ou fratura) a partir do Mês 3 · alerta agora = não */
function podeSaltar({ mes, faixa, alertaAgora }) {
  if (alertaAgora) return false
  if (faixa === 'vermelha') return mes >= 2
  return faixa === 'amarela' ? mes >= 1 : true
}
function maxPorSemana({ faixa, mes, corridas, outras }) {
  return (faixa === 'vermelha' && mes === 0) || (corridas||0) + (outras||0) >= 6 ? 4 : 5
}

/* ═════ 2. TREINOS E CALENDÁRIO ═════
   Cada ciclo (4 semanas) tem uma fila numerada: 1, 2, 3... = A, B, C, A, B, C... O número identifica o treino,
   então marcar o mesmo treino em dois celulares conta uma vez só. Datas no formato 'AAAA-MM-DD', do aparelho. */
const letra = n => 'ABC'[(n - 1) % 3]
const ms = d => { const [a, m, x] = String(d).slice(0, 10).split('-').map(Number); return Date.UTC(a, m - 1, x) }
const dias = (de, ate) => Math.round((ms(ate) - ms(de)) / DIA)
const mais = (d, n) => new Date(ms(d) + n * DIA).toISOString().slice(0, 10)
const diaSemana = d => (new Date(ms(d)).getUTCDay() + 6) % 7   // 0 = segunda
const segunda = d => mais(d, -diaSemana(d))
const validos = f => lista(f).filter(x => !x.desfeito)
function proximo(feitos) { const s = new Set(validos(feitos).map(x => x.ordem)); let n = 1; while (s.has(n)) n++; return n }
const semanas = freq => Array.from({ length:4 }, (_, w) => Array.from({ length:freq }, (_, i) => letra(w * freq + i + 1)).join(''))
/* quantos treinos a semana pede; a 1ª semana só cobra os dias a partir do começo do ciclo */
function metaDaSemana(diasTreino, seg, inicio) { let n = 0; for (let i = 0; i < 7; i++) { const d = mais(seg, i); if (d >= inicio && treinaEm(diasTreino, d)) n++ } return n }
/* diasTreino = [0,2,4] ou, para quem já trocou os dias, uma função dia → dias que valiam naquele dia (o passado não é cobrado pela regra nova) */
const treinaEm = (diasTreino, d) => (typeof diasTreino === 'function' ? diasTreino(d) : diasTreino).includes(diaSemana(d))

/* O que o painel mostra. A ordem importa: quem parou vem antes de "treinou pouco". */
function situacao({ inicio, hoje, feitos, freq, mes, ultimo }) {
  const f = validos(feitos), dt = f.map(x => x.dia).sort(), ult = [ultimo, dt[dt.length - 1], inicio].filter(Boolean).sort().pop()
  const parado = dias(ult, hoje), passou = dias(inicio, hoje), total = freq * 4
  const r = { semana:Math.min(4, Math.max(1, Math.floor(passou / 7) + 1)), feitos:f.length, total, parado, passou }
  if (parado > 30) return { ...r, tela:'voltar_do_inicio' }
  if (parado >= 21) return { ...r, tela:'recomecar_mes' }
  if (passou >= 28) return { ...r, tela:f.length * 2 < total ? 'sugerir_repetir' : mes === 2 ? 'avaliacao_final' : 'reavaliar' }
  return { ...r, tela:'normal' }
}
/* Dias no ritmo: descanso conta; só quebra se a semana fecha sem a meta, com 1 semana livre a cada 4. */
function sequencia({ inicio, hoje, feitos, diasTreino }) {
  const dt = validos(feitos).map(x => x.dia); let desde = inicio, livre = null
  for (let s = segunda(inicio); mais(s, 7) <= hoje; s = mais(s, 7)) {
    const fim = mais(s, 7), n = dt.filter(d => d >= s && d < fim).length
    if (n >= metaDaSemana(diasTreino, s, inicio)) continue
    if (livre == null || dias(livre, s) >= 28) { livre = s; continue }
    desde = fim
  }
  const treinou = dt.includes(hoje), seg = segunda(hoje), meta = metaDaSemana(diasTreino, seg, inicio)
  const cheia = dt.filter(d => d >= seg).length >= meta, hojeTreina = treinaEm(diasTreino, hoje)
  const acesa = treinou || cheia || !hojeTreina
  return { dias:Math.max(0, dias(desde, hoje)) + (acesa ? 1 : 0), acesa }
}
/* Dor da semana: valores do mais antigo ao mais novo; null = não respondeu */
function dor(valores) {
  const v = lista(valores), u = v.slice(-4), [a, b] = v.slice(-2)
  return { subiu2:v.length > 1 && a != null && b != null && b - a >= 2,
           subindo3:u.length === 4 && u.every(x => x != null) && u[1] > u[0] && u[2] > u[1] && u[3] > u[2] }
}
/* Junta o que está no aparelho com o que está na conta: mesma chave = vale a mudança mais recente */
function juntar(a, b, chave = x => x.ciclo + ':' + x.ordem) {
  const m = new Map(); [...lista(a), ...lista(b)].forEach(x => { const k = chave(x), y = m.get(k); if (!y || x.em > y.em) m.set(k, x) })
  return [...m.values()].sort((x, y) => x.em < y.em ? -1 : x.em > y.em ? 1 : 0)
}
const rascunhoVale = (salvoEm, agora) => agora - salvoEm <= 7 * DIA   // avaliação pela metade: até 7 dias
const CORTE = 70
function recomendar(antes, agora, areas) {
  return agora > antes || agora === antes && agora > 3 ? 'whatsapp' : agora <= 2 && Object.values(areas).every(v => v >= CORTE) ? 'manut' : 'foco'
}

raiz.CSD_REGRAS = function ({ EX, SIGNAL_MAP, GEMEOS }) {
  const nome = id => EX[id]?.name
  const doMes = (s, m, k) => unico(SIGNAL_MAP[s]?.months?.[m]?.[k] || []).filter(id => EX[id])
  const todos = (s, m) => unico(['a','b','c'].flatMap(k => doMes(s, m, k)))
  const geral = nv => [nv === 0 ? 'g_volta_mundo_4apoios' : 'g_volta_mundo','g_cocoras','g_prancha','g_panturrilha','g_terra','g_equilibrio','g_stepdown'].filter(id => EX[id])
  function basicos(m, nv) {
    if (!m) return ['e_prop_fechado','e_agach_ponta']
    const g = geral(nv), o = (m * 3) % g.length, out = []
    ;[o, o + 2].forEach(i => { for (let k = 0; k < g.length; k++) { const id = g[(i + k) % g.length]; if (!FORA_DO_PLANO.has(id) && !out.includes(id)) { out.push(id); break } } })
    return out
  }
  /* bloco do achado: quem já treinava acompanha o mês; achado novo começa no Mês 1 */
  const bloco = (s, mes, antes, blocos) => { const g = blocos?.[s] || 0; return (antes?.[s]||0) > 0 || g > 0 ? Math.max(g, Math.min(2, mes)) : g }
  function proximosBlocos({ mes, antes, blocos, agora }) {
    const out = {}
    ORDEM.forEach(s => { if ((antes?.[s]||0) > 0 || (blocos?.[s]||0) > 0) out[s] = Math.min(2, Math.max(blocos?.[s]||0, mes) + 1); else if ((agora?.[s]||0) > 0) out[s] = 0 })
    return out
  }

  /* ═════ 3. TREINOS DOS MESES 1 A 3 ═════  Mesma escolha do app atual; a 2.0 só tira os saltos quando a faixa pede.
     p = { mes 0–2, sinais, antes, blocos, critico, nivel 0–2, listaAnterior, saltos, bloqueios } */
  function montarMes(p) {
    const { mes, sinais = {}, antes = {}, critico, nivel = 1, listaAnterior, saltos = true } = p, blocos = { ...(p.blocos || {}) }
    let sg = ORDEM.filter(s => (antes[s]||0) > 0 || (sinais[s]||0) > 0 || (blocos[s]||0) > 0)
    const ant = lista(listaAnterior).filter(Array.isArray)
    if (!sg.length && mes > 0 && ant.length) {          // sem achados: segue a progressão do que a pessoa fez
      const fez = new Set(ant.flat())
      ORDEM.forEach(s => { if ([0,1,2].some(m => todos(s, m).some(id => fez.has(id)))) { sg.push(s); if (blocos[s] === undefined) blocos[s] = Math.min(2, mes) } })
    }
    const B = s => bloco(s, mes, antes, blocos), usados = new Set(), escolhida = {}, fora = {}, foraTela = {}
    if (mes > 0) {
      sg.forEach(s => todos(s, mes - 1).forEach(id => usados.add(id)))
      // igual ao app no ar: ao abrir o treino, ele confere a versão "assistida" sem olhar a lista do mês anterior
      sg.forEach(s => { const pool = todos(s, B(s)); pool.filter(id => /_assist$/.test(id)).forEach(id => { const pl = id.replace(/_assist$/, ''); if (pool.includes(pl) && !usados.has(pl)) (foraTela[pl] = foraTela[pl] || new Set()).add(id) }) })
      if (ant.length >= 3) ant.flat().forEach(id => usados.add(id))
      sg.forEach(s => { const pool = todos(s, B(s)); pool.filter(id => /_assist$/.test(id)).forEach(id => {
        const pl = id.replace(/_assist$/, '')
        if (pool.includes(pl) && !usados.has(pl)) { escolhida[pl] = pl; (fora[pl] = fora[pl] || new Set()).add(id) } else escolhida[pl] = escolhida[pl] || id
      }) })
    }
    const vezes = {}
    let treinos = ['a','b','c'].map(k => {
      const ids = [], nomes = new Set(), fam = new Set()
      const poe = id => {
        if (!id || !EX[id] || ids.includes(id) || nomes.has(nome(id)) || GEMEOS[id] && ids.includes(GEMEOS[id]) || (vezes[id]||0) >= 2) return
        const f = id.replace(/_assist$/, '')
        if (fora[f]?.has(id) || escolhida[f] && escolhida[f] !== id && EX[escolhida[f]] || fam.has(f) && EX[f] && f !== id) return
        ids.push(id); nomes.add(nome(id)); fam.add(f); vezes[id] = (vezes[id]||0) + 1
      }
      const outros = (s, m) => unico(['a','b','c'].filter(x => x !== k).flatMap(x => doMes(s, m, x)))
      sg.forEach(s => {
        const b = B(s), aqui = doMes(s, b, k), novo = id => !usados.has(id)
        if (!mes) return aqui.forEach(poe)
        let l = aqui.filter(novo)
        if (!l.length) l = outros(s, b).filter(novo)
        for (let t = b + 1; t <= 2 && !l.length; t++) { const ok = id => novo(id) && (vezes[id]||0) < 2; l = unico([...doMes(s, t, k).filter(ok), ...outros(s, t).filter(ok)]) }
        ;(l.length ? l : aqui).forEach(poe)
      })
      if (critico) doMes(critico, B(critico), k).filter(id => !usados.has(id)).forEach(poe)
      if (!ids.length) basicos(mes, nivel).forEach(poe)
      return ids
    })
    if (!saltos) treinos = semSaltos(treinos, sg, B)
    return { base:treinos, treinos:completar(treinos, { mes, nivel, bloqueios:p.bloqueios, fora:foraTela }), blocos }
  }
  /* no lugar do salto entra outro exercício do MESMO achado (bloco atual, depois o anterior); se não houver, o bloco geral completa */
  function semSaltos(treinos, sg, B) {
    const out = treinos.map(t => t.filter(id => !SALTOS.has(id))), conta = id => out.filter(t => t.includes(id)).length
    treinos.forEach((t, i) => t.filter(id => SALTOS.has(id)).forEach(salto => {
      const s = sg.find(x => todos(x, B(x)).includes(salto)); if (!s) return
      const cand = [...todos(s, B(s)), ...(B(s) ? todos(s, B(s) - 1) : [])]
      const id = cand.find(c => !SALTOS.has(c) && !out[i].some(x => nome(x) === nome(c) || GEMEOS[c] === x) && conta(c) < 2)
      if (id) out[i].push(id)
    }))
    return out
  }
  function completar(treinos, { mes, nivel, bloqueios, fora = {} }) {
    return treinos.map((t, i) => {
      const bl = lista(bloqueios).filter(b => b.active !== false && (b.session_idx == null || Number(b.session_idx) === i))
      const novo = b => Date.parse(b.created_at) >= BLOQUEIO_SEM_REPOR
      const velhos = new Set(bl.filter(b => !novo(b)).map(b => b.exercise_id)), novos = new Set(bl.filter(novo).map(b => b.exercise_id))
      const l = unico(t).filter(id => EX[id] && !FORA_DO_PLANO.has(id) && !fora[id.replace(/_assist$/, '')]?.has(id) && !velhos.has(id))
      if (l.length < 5) {
        const nm = new Set(l.map(nome)), g = geral(nivel).filter(id => !l.includes(id) && !nm.has(nome(id)) && !velhos.has(id)), o = g.length ? (mes * 3 + i * 2) % g.length : 0
        for (let k = 0; k < g.length && l.length < 5; k++) { const id = g[(k + o) % g.length]; if (!FORA_DO_PLANO.has(id)) l.push(id) }
      }
      return l.slice(0, 6).filter(id => !novos.has(id))
    })
  }
  const dose = (id, nv) => { const e = EX[id]; return (nv === 0 ? e.di || e.dm : nv === 2 ? e.da || e.dm : e.dm) }

  /* ═════ 4. "NÃO CONSIGO FAZER" ═════  mesmo achado: até 3 do mês, até 2 do anterior; só sem nenhum, até 2 do seguinte. Nunca salto. */
  function substitutos({ id, achado, mes, noTreino }) {
    const vis = new Set([id, ...lista(noTreino)].map(nome))
    const pega = m => (m < 0 || m > 2 ? [] : todos(achado, m)).filter(x => !SALTOS.has(x) && !FORA_DOS_PROGRAMAS.has(x) && !vis.has(nome(x)) && vis.add(nome(x)))
    const agora = pega(mes).slice(0, 3), antes = pega(mes - 1).slice(0, 2)
    return { agora, antes, depois:agora.length || antes.length ? [] : pega(mes + 1).slice(0, 2) }
  }

  /* ═════ 5. PROGRAMAS DEPOIS DO MÊS 3 ═════  hist = [[ids do ciclo 1], [ids do ciclo 2], ...] */
  const AREAS = { mobilidade:['quadril_mob','tornozelo'], estabilidade:['gluteo','propriocepcao','flexores'], controle_motor:['quadril_forca','gluteo'], propulsao:['panturrilha','quadril_forca'], equilibrio:['propriocepcao','tornozelo'] }
  const TAM = { manut:[4,3], evoluir:[6,4], foco:[6,5] }
  const VEZES = { manut:[2,3], evoluir:[3,5], foco:[3,5] }
  const alvos = (programa, area, notas) => programa === 'foco' && area ? AREAS[area] : unico(Object.entries(notas).sort((a, b) => a[1] - b[1]).slice(0, 2).flatMap(([a]) => AREAS[a]))
  const doses = id => [EX[id].di, EX[id].dm, EX[id].da].filter(Boolean)
  function montarPrograma({ programa, alvo, hist, leve }) {
    const M = Object.fromEntries(ORDEM.map(s => [s, [0,1,2].map(m => todos(s, m).filter(id => !FORA_DOS_PROGRAMAS.has(id)))]))
    const vezes = {}, ult = {}, meses = {}
    hist.forEach((c, i) => unico(c.map(nome)).forEach(n => { vezes[n] = (vezes[n]||0) + 1; ult[n] = i }))
    ORDEM.forEach(s => { const ns = new Set(M[s].flat().map(nome)); meses[s] = hist.filter(c => unico(c.map(nome)).filter(n => ns.has(n)).length >= Math.min(2, M[s][0].length)).length })
    const lst = as => { const out = [], vis = new Set(); as.forEach((s, ia) => M[s].forEach((ids, m) => ids.forEach((id, p) => { const n = nome(id); if (vis.has(n) || m > meses[s] || leve && SALTOS.has(id)) return; vis.add(n); out.push({ id, n, s, m, ia, p }) }))); return out }
    const novos = as => lst(as).filter(x => !vezes[x.n]).sort((x, y) => x.m - y.m || x.p - y.p || x.ia - y.ia)
    const igual = x => new Set(doses(x.id)).size < 2 ? 1 : 0
    const antigos = as => lst(as).filter(x => vezes[x.n]).sort((x, y) => igual(x) - igual(y) || ult[x.n] - ult[y.n] || vezes[x.n] - vezes[y.n])
    const [tam, daArea] = TAM[programa], T = [[],[],[]], usa = {}
    const poe = (l, max) => l.forEach(x => { for (const t of [...T].sort((a, b) => a.length - b.length)) if ((usa[x.n]||0) < 2 && t.length < max && !t.some(y => y.n === x.n)) { t.push(x); usa[x.n] = (usa[x.n]||0) + 1 } })
    const velhos = antigos(alvo), fila = [...novos(alvo), ...velhos], um = alvo.map(s => fila.find(x => x.s === s)).filter(Boolean), vez = [...um, ...fila.filter(x => !um.includes(x))]
    const resto = ORDEM.filter(s => !alvo.includes(s))
    poe(vez, daArea); poe(novos(resto), tam); poe(vez, tam)
    poe(antigos(resto), tam)   // acabaram as opções (área pequena e sem saltos): completa com o que foi feito há mais tempo
    return T.map(t => t.sort((x, y) => ORDEM_TREINO.indexOf(x.s) - ORDEM_TREINO.indexOf(y.s)).map(x => {
      const d = doses(x.id), v = leve ? 0 : vezes[x.n] || 0, q = v < d.length ? v : d.length - 1 - (v - d.length + 1) % 2
      return { id:x.id, achado:x.s, novo:!vezes[x.n], dose:d[Math.max(0, q)] } }))
  }
  return { ORDEM, NIVEIS, SALTOS, TESTES, AREAS, VEZES, nota, achados, avaliar, nivelDoMes, podeSaltar, maxPorSemana, letra, semanas, proximo, metaDaSemana, treinaEm, situacao, sequencia, dor, juntar, rascunhoVale, recomendar, proximosBlocos, montarMes, completar, dose, doseAtual, substitutos, alvos, montarPrograma, segunda, mais, dias }
}
if (typeof module !== 'undefined') module.exports = raiz.CSD_REGRAS
})(typeof window !== 'undefined' ? window : globalThis)
