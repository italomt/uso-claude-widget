// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-purple; icon-glyph: magic;
// Uso do Claude: todas as contas num widget só (uso de 5h e da semana).
// Login e consulta no próprio iPhone (Chaveiro); nada passa por outro servidor.
// Widget pequeno/médio/grande na tela inicial e retangular na tela bloqueada.
// As cópias "Claude · Anéis", "Claude ◯ Trabalho"... só mudam a linha abaixo (gerar-copias.py). Não editar à mão.
const FIXO = null
const URL_DADOS = ""
// Versão pública: login e consulta no próprio iPhone
const MODO = "local"
const SIM_EMBUTIDO = "// Imita\u00e7\u00e3o do Scriptable no navegador, pra ver os widgets no Mac sem o iPhone.\n// Roda o \"Uso do Claude.js\" de verdade e desenha com regras parecidas com as do SwiftUI.\n(function () {\n// INJETA_CSS: regras de layout usadas pelo desenho\nconst css = document.createElement(\"style\"); css.textContent = `\n.widget{position:relative;overflow:hidden;flex-shrink:0}.home{border-radius:22px}.acc{border-radius:14px;background:rgba(255,255,255,.10)}\n.st{display:flex;box-sizing:border-box;min-width:0}.st.v{flex-direction:column}.st.h{flex-direction:row}\n.tx{min-width:0;max-width:100%;flex-shrink:1;overflow:hidden}.tx.l1{white-space:nowrap;text-overflow:ellipsis}.lc{display:-webkit-box;-webkit-box-orient:vertical}\n.sp{min-width:0;min-height:0}.im{flex-shrink:0}`; document.head.appendChild(css)\nconst G = window\nclass Color { constructor(hex, a = 1) { this.hex = hex.startsWith(\"#\") ? hex : \"#\" + hex; this.alpha = a }\n  static white() { return new Color(\"#ffffff\") } static black() { return new Color(\"#000000\") } static gray() { return new Color(\"#8e8e93\") }\n  static clear() { return new Color(\"#000000\", 0) }\n  css(op = 1) { const h = this.hex.slice(1), n = parseInt(h.length === 3 ? h.split(\"\").map(c => c + c).join(\"\") : h.slice(0, 6), 16)\n    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${this.alpha * op})` } }\nclass Size { constructor(w, h) { this.width = w; this.height = h } }\nclass Point { constructor(x, y) { this.x = x; this.y = y } }\nclass Rect { constructor(x, y, w, h) { this.x = x; this.y = y; this.width = w; this.height = h } }\nconst fam = (w, size, extra = \"\") => ({ css: `${extra} ${w} ${size}px`, size })\nconst SYS = \"-apple-system,system-ui\", RND = \"SFR,ui-rounded,-apple-system,system-ui\", MONO = \"ui-monospace,Menlo\"\nconst F = (w, fam_) => s => ({ weight: w, size: s, family: fam_ })\nconst Font = {\n  systemFont: F(400, SYS), mediumSystemFont: F(500, SYS), semiboldSystemFont: F(600, SYS), boldSystemFont: F(700, SYS), heavySystemFont: F(800, SYS),\n  lightSystemFont: F(300, SYS), regularRoundedSystemFont: F(400, RND), mediumRoundedSystemFont: F(500, RND), semiboldRoundedSystemFont: F(600, RND),\n  boldRoundedSystemFont: F(700, RND), boldMonospacedSystemFont: F(700, MONO), regularMonospacedSystemFont: F(400, MONO), mediumMonospacedSystemFont: F(500, MONO),\n}\nclass Img { constructor(url, w, h) { this.url = url; this.size = new Size(w, h) } }\nclass Path { constructor() { this.ops = [] }\n  move(p) { this.ops.push(c => c.moveTo(p.x, p.y)) } addLine(p) { this.ops.push(c => c.lineTo(p.x, p.y)) }\n  addRect(r) { this.ops.push(c => c.rect(r.x, r.y, r.width, r.height)) }\n  addRoundedRect(r, rx) { this.ops.push(c => c.roundRect(r.x, r.y, r.width, r.height, Math.min(rx, r.height / 2, r.width / 2))) }\n  addEllipse(r) { this.ops.push(c => c.ellipse(r.x + r.width / 2, r.y + r.height / 2, r.width / 2, r.height / 2, 0, 0, 2 * Math.PI)) }\n  closeSubpath() { this.ops.push(c => c.closePath()) } }\nclass DrawContext { constructor() { this.size = new Size(100, 100); this.opaque = true; this.respectScreenScale = false; this._c = null; this._path = null; this._lw = 1 }\n  get ctx() { if (!this._c) { const cv = document.createElement(\"canvas\"); cv.width = this.size.width * 3; cv.height = this.size.height * 3\n      this._cv = cv; this._c = cv.getContext(\"2d\"); this._c.scale(3, 3) } return this._c }\n  addPath(p) { this._path = p } setFillColor(c) { this.ctx.fillStyle = c.css() } setStrokeColor(c) { this.ctx.strokeStyle = c.css() }\n  setLineWidth(w) { this.ctx.lineWidth = w }\n  _run() { const c = this.ctx; c.beginPath(); for (const o of this._path.ops) o(c) }\n  fillPath() { this._run(); this.ctx.fill() } strokePath() { this._run(); this.ctx.stroke() }\n  fillRect(r) { this.ctx.fillRect(r.x, r.y, r.width, r.height) } fillEllipse(r) { const c = this.ctx; c.beginPath(); c.ellipse(r.x + r.width / 2, r.y + r.height / 2, r.width / 2, r.height / 2, 0, 0, 7); c.fill() }\n  setFont(f) { this._font = f } setTextColor(c) { this._tc = c } drawText(t, p) { const c = this.ctx; c.font = `${this._font.weight} ${this._font.size}px ${this._font.family}`; c.fillStyle = this._tc.css(); c.textBaseline = \"top\"; c.fillText(t, p.x, p.y) }\n  getImage() { this.ctx; return new Img(this._cv.toDataURL(), this.size.width, this.size.height) } }\nconst GLIFOS = { \"arrow.clockwise\": \"\u21bb\", \"exclamationmark.triangle.fill\": \"\u26a0\", \"arrow.counterclockwise\": \"\u21ba\" }\nconst SFSymbol = { named(n) { const s = { _f: 12, applyFont(f) { this._f = f.size }, applySemiboldWeight() {}, applyBoldWeight() {}, applyMediumWeight() {} }\n  Object.defineProperty(s, \"image\", { get() { const d = new DrawContext(); d.size = new Size(20, 20); const c = d.ctx; c.fillStyle = \"#fff\"; c.font = \"700 17px -apple-system\"; c.textAlign = \"center\"; c.textBaseline = \"middle\"; c.fillText(GLIFOS[n] || \"\u2022\", 10, 11); const im = d.getImage(); im.symbol = true; return im } })\n  return s } }\n\n// ---------- \u00e1rvore do widget ----------\nclass Nodo { constructor(tipo) { this.tipo = tipo } }\nclass Stack extends Nodo { constructor(vert = false) { super(\"stack\"); this.vert = vert; this.filhos = []; this.align = \"start\"; this.pad = [0, 0, 0, 0]; this.size = null; this.backgroundColor = null; this.cornerRadius = 0; this.backgroundImage = null; this.spacing = 0 }\n  layoutVertically() { this.vert = true } layoutHorizontally() { this.vert = false }\n  topAlignContent() { this.align = \"start\" } centerAlignContent() { this.align = \"center\" } bottomAlignContent() { this.align = \"end\" }\n  setPadding(t, l, b, r) { this.pad = [t, l, b, r] } useDefaultPadding() {}\n  addStack() { const s = new Stack(); this.filhos.push(s); return s }\n  addSpacer(n) { const s = new Nodo(\"spacer\"); s.len = n; this.filhos.push(s); return s }\n  addText(t) { const x = new Nodo(\"text\"); Object.assign(x, { t, font: Font.systemFont(17), textColor: Color.white(), lineLimit: 0, minimumScaleFactor: 1, textOpacity: 1, alinh: \"left\" })\n    x.centerAlignText = () => x.alinh = \"center\"; x.leftAlignText = () => x.alinh = \"left\"; x.rightAlignText = () => x.alinh = \"right\"; this.filhos.push(x); return x }\n  addImage(img) { const x = new Nodo(\"image\"); Object.assign(x, { img, imageSize: null, tintColor: null, imageOpacity: 1, cornerRadius: 0 }); x.centerAlignImage = () => {}; this.filhos.push(x); return x }\n  addDate(d) { return this.addText(d.toLocaleString(\"pt-BR\")) }\n  setAction() {} }\nclass ListWidget extends Stack { constructor() { super(true); this.pad = null; this.lw = true; this.backgroundGradient = null }\n  async presentSmall() {} async presentMedium() {} async presentLarge() {} }\n\n// quem estica em cada eixo (como Spacer() no SwiftUI)\nfunction estica(n, eixoVert) {\n  if (n.tipo === \"spacer\") return n.len == null\n  if (n.tipo !== \"stack\") return false\n  if (n.size && (eixoVert ? n.size.height : n.size.width)) return false\n  return n.filhos.some(f => f.tipo === \"spacer\" ? (f.len == null && n.vert === eixoVert) : estica(f, eixoVert))\n}\nfunction render(n, pai) {\n  if (n.tipo === \"spacer\") { const d = document.createElement(\"div\"); d.className = \"sp\"\n    if (n.len == null) d.style.flex = \"1 1 0\"; else d.style.flex = `0 0 ${n.len}px`; return d }\n  if (n.tipo === \"text\") { const d = document.createElement(\"div\"); d.className = \"tx\"; d.textContent = n.t\n    d.style.font = `${n.font.weight} ${n.font.size}px/${1.19} ${n.font.family}`; d.style.color = n.textColor.css(n.textOpacity); d.style.textAlign = n.alinh\n    if (n.lineLimit === 1) d.classList.add(\"l1\"); else if (n.lineLimit > 1) { d.style.webkitLineClamp = n.lineLimit; d.classList.add(\"lc\") }\n    if (n.minimumScaleFactor < 1) { d.dataset.msf = n.minimumScaleFactor; d.dataset.fs = n.font.size } return d }\n  if (n.tipo === \"image\") { const d = document.createElement(\"div\"); d.className = \"im\"; const s = n.imageSize || n.img.size\n    d.style.width = s.width + \"px\"; d.style.height = s.height + \"px\"; d.style.opacity = n.imageOpacity\n    if (n.tintColor) { d.style.background = n.tintColor.css(); d.style.webkitMask = `url(${n.img.url}) center/contain no-repeat` }\n    else d.style.background = `url(${n.img.url}) center/100% 100% no-repeat`; return d }\n  const d = document.createElement(\"div\"); d.className = \"st \" + (n.vert ? \"v\" : \"h\")\n  const p = n.pad || [0, 0, 0, 0]; d.style.padding = p.map(x => x + \"px\").join(\" \")\n  d.style.alignItems = n.vert ? \"flex-start\" : { start: \"flex-start\", center: \"center\", end: \"flex-end\" }[n.align]\n  if (n.vert && n.align === \"center\") d.style.alignItems = \"center\"\n  if (n.backgroundColor) d.style.background = n.backgroundColor.css()\n  if (n.backgroundImage) d.style.background = `url(${n.backgroundImage.url}) center/100% 100% no-repeat`\n  if (n.cornerRadius) { d.style.borderRadius = n.cornerRadius + \"px\"; d.style.overflow = \"hidden\" }\n  // tamanho fixo = .frame(): o conte\u00fado fica centralizado dentro da caixa\n  if (n.size && !n.filhos.some(f => f.tipo === \"spacer\" && f.len == null)) d.style.justifyContent = \"center\"\n  if (n.size) { if (n.size.width) { d.style.width = n.size.width + \"px\"; d.style.flexShrink = 0 } if (n.size.height) { d.style.height = n.size.height + \"px\"; d.style.flexShrink = 0 } }\n  for (const f of n.filhos) {\n    const e = render(f, n)\n    if (f.tipo !== \"spacer\") {\n      const h = estica(f, false), v = estica(f, true)\n      if (n.vert) { if (h) e.style.alignSelf = \"stretch\"; if (v) e.style.flex = \"1 1 0\" }\n      else { if (h) e.style.flex = \"1 1 0\"; if (v) e.style.alignSelf = \"stretch\" }\n    }\n    d.appendChild(e)\n  }\n  return d\n}\nfunction encolher(raiz) {\n  for (const t of raiz.querySelectorAll(\".tx[data-msf]\")) { let fs = +t.dataset.fs, min = fs * +t.dataset.msf\n    while (t.scrollWidth > t.clientWidth + 0.5 && fs > min) { fs -= 0.5; t.style.fontSize = fs + \"px\" } }\n}\nfunction hojeFmt(d, fmt) {\n  const dias = [\"dom\", \"seg\", \"ter\", \"qua\", \"qui\", \"sex\", \"s\u00e1b\"], z = x => String(x).padStart(2, \"0\")\n  return fmt.replace(/'([^']*)'|EEE|HH|mm/g, (m, lit) => lit != null ? lit : m === \"EEE\" ? dias[d.getDay()] + \".\" : m === \"HH\" ? z(d.getHours()) : z(d.getMinutes()))\n}\nclass DateFormatter { constructor() { this.dateFormat = \"\" ; this.locale = \"pt_BR\" } string(d) { return hojeFmt(d, this.dateFormat) } }\n\nconst TAMANHOS = { small: [170, 170], medium: [364, 170], large: [364, 382], accessoryRectangular: [172, 76], accessoryCircular: [76, 76], accessoryInline: [240, 22] }\nG.SIM = { async rodar(fonte, dadosJSON, familia, parametro, aparelho) {\n  const ipad = aparelho && aparelho.ipad\n  let widget = null\n  const api = {\n    Color, Size, Point, Rect, Font, Path, DrawContext, SFSymbol, ListWidget, DateFormatter,\n    Request: class { constructor(u) { this.url = u } async loadJSON() { return JSON.parse(JSON.stringify(dadosJSON)) } async loadString() { return \"\" } },\n    config: { runsInWidget: true, runsInApp: false, widgetFamily: familia },\n    args: { widgetParameter: parametro || null, queryParameters: {}, widgetAction: null },\n    Script: { setWidget(w) { widget = w }, complete() {}, setShortcutOutput() {} },\n    URLScheme: { forRunningScript: () => \"scriptable:///run\" },\n    Device: { screenSize: () => ipad ? new Size(aparelho.tela[0], aparelho.tela[1]) : new Size(440, 956), systemVersion: () => \"26.1\", isPad: () => !!ipad },\n    Alert: class {}, WebView: class {}, LinearGradient: class {},\n  }\n  const nomes = Object.keys(api)\n  await new Function(...nomes, `return (async () => {\\n${fonte}\\n})()`)(...nomes.map(k => api[k]))\n  const [w, h] = (ipad && aparelho.tam[familia]) || TAMANHOS[familia], acc = familia.startsWith(\"accessory\")\n  const caixa = document.createElement(\"div\"); caixa.className = \"widget \" + (acc ? \"acc\" : \"home\"); caixa.style.width = w + \"px\"; caixa.style.height = h + \"px\"\n  if (!acc) caixa.style.background = widget.backgroundColor ? widget.backgroundColor.css() : \"#1c1c1e\"\n  if (widget.pad == null) widget.pad = acc ? [0, 0, 0, 0] : [16, 16, 16, 16]\n  const raiz = render(widget); raiz.style.justifyContent = estica(widget, true) ? \"flex-start\" : \"center\"\n  raiz.style.width = \"100%\"; raiz.style.height = \"100%\"\n  if (widget.backgroundImage) raiz.style.background = `url(${widget.backgroundImage.url}) center/100% 100% no-repeat`\n  caixa.appendChild(raiz); return caixa\n} , encolher }\n})()\n" // na versão pública, o simulador da galeria vem dentro do script
// ───────── MODO LOCAL (versão pública): login e consulta feitos no próprio iPhone ─────────
// Este bloco entra no script pelo gerar-publico.py. Nada passa por servidor nosso:
// o login fica no Chaveiro do iPhone e a consulta vai direto à Anthropic.
const OAUTH = {
  cliente: "9d1c250a-e61b-44d9-88ed-5944d1962f5e",
  autorizar: "https://claude.com/cai/oauth/authorize",
  token: "https://platform.claude.com/v1/oauth/token",
  voltar: "https://platform.claude.com/oauth/code/callback",
  escopo: "org:create_api_key user:profile user:inference user:sessions:claude_code user:mcp_servers user:file_upload user:plugins user:privacy_consents:write org:desktop_config",
  uso: "https://api.anthropic.com/api/oauth/usage",
  perfil: "https://api.anthropic.com/api/oauth/profile",
}
const PREFIXO = "Claude" // nome das cópias na lista Script; a versão de teste usa outro pra não misturar
const K_CONTAS = "usoclaude.contas"
const EM_SIM = typeof Keychain === "undefined" // dentro do simulador da galeria não há Chaveiro

function contasK() { try { return Keychain.contains(K_CONTAS) ? JSON.parse(Keychain.get(K_CONTAS)) || [] : [] } catch (e) { return [] } }
function salvarContasK(l) { Keychain.set(K_CONTAS, JSON.stringify(l)) }
function arqLocal(n) { const fm = FileManager.local(); return fm.joinPath(fm.documentsDirectory(), n) }
function lerJSON(n) { try { const fm = FileManager.local(), c = arqLocal(n); return fm.fileExists(c) ? JSON.parse(fm.readString(c)) : null } catch (e) { return null } }
function gravarJSON(n, o) { FileManager.local().writeString(arqLocal(n), JSON.stringify(o)) }

async function pedir(url, metodo, corpo, token) {
  const r = new Request(url)
  r.method = metodo
  r.headers = Object.assign({ "Content-Type": "application/json" }, token ? { Authorization: "Bearer " + token, "anthropic-beta": "oauth-2025-04-20" } : {})
  if (corpo) r.body = JSON.stringify(corpo)
  let j = null
  try { j = await r.loadJSON() } catch (e) { j = null }
  const st = r.response ? r.response.statusCode : 0
  if (st < 200 || st >= 300) { const err = new Error(`HTTP ${st}`); err.status = st; throw err }
  return j
}

// Renova o acesso se faltar pouco. O Claude troca a chave a cada renovação: grava na hora no Chaveiro.
async function tokenValido(c, todas) {
  if (c.expira && c.expira - Date.now() > 5 * 60 * 1000) return c.acesso
  const r = await pedir(OAUTH.token, "POST", { grant_type: "refresh_token", refresh_token: c.renovar, client_id: OAUTH.cliente })
  c.acesso = r.access_token
  if (r.refresh_token) c.renovar = r.refresh_token
  c.expira = Date.now() + (r.expires_in || 3600) * 1000
  salvarContasK(todas)
  return c.acesso
}

// Lê o uso de todas as contas, no máximo a cada 5 min (o resto vem da memória).
// Trava: se outro widget começou a renovar há menos de 40 s, usa a memória (evita derrubar o login).
async function carregarLocal(forcar) {
  const cache = lerJSON("uso-claude-cache.json")
  if (!forcar && cache && Date.now() - cache.ts < 5 * 60 * 1000) return cache.dados
  const trava = lerJSON("uso-claude-trava.json")
  if (trava && Date.now() - trava.ts < 40 * 1000) return cache ? cache.dados : { contas: [] }
  gravarJSON("uso-claude-trava.json", { ts: Date.now() })
  const todas = contasK(), saida = []
  for (const c of todas) {
    try {
      let tok = await tokenValido(c, todas), u
      try { u = await pedir(OAUTH.uso, "GET", null, tok) }
      catch (e) { if (e.status !== 401) throw e; c.expira = 0; tok = await tokenValido(c, todas); u = await pedir(OAUTH.uso, "GET", null, tok) }
      const j = k => ({ pct: Math.round((u[k] || {}).utilization || 0), zera: (u[k] || {}).resets_at || null })
      saida.push({ nome: c.nome, plano: c.plano, "5h": j("five_hour"), semana: j("seven_day"), ok: true })
    } catch (e) {
      const velho = cache && (cache.dados.contas || []).find(x => x.nome === c.nome)
      saida.push(Object.assign({}, velho || {}, { nome: c.nome, plano: c.plano, ok: false, erro: e.status === 400 || e.status === 401 ? "entrar de novo" : "sem conexão" }))
    }
  }
  const dados = { atualizado: new Date().toISOString(), contas: saida }
  gravarJSON("uso-claude-cache.json", { ts: Date.now(), dados })
  try { FileManager.local().remove(arqLocal("uso-claude-trava.json")) } catch (e) {}
  return dados
}

// ---- SHA-256 e base64url (o Scriptable não tem cripto pronta) ----
function sha256Hex(ascii) {
  const rr = (v, a) => (v >>> a) | (v << (32 - a)), max = 2 ** 32
  let hash = [], k = [], pc = 0
  const comp = {}
  for (let c = 2; pc < 64; c++) {
    if (!comp[c]) { for (let i = 0; i < 313; i += c) comp[i] = c; hash[pc] = (c ** 0.5 * max) | 0; k[pc++] = (c ** (1 / 3) * max) | 0 }
  }
  const bits = ascii.length * 8, w0 = []
  ascii += "\x80"; while (ascii.length % 64 - 56) ascii += "\x00"
  for (let i = 0; i < ascii.length; i++) w0[i >> 2] |= ascii.charCodeAt(i) << ((3 - i) % 4) * 8
  w0[w0.length] = (bits / max) | 0; w0[w0.length] = bits
  for (let j = 0; j < w0.length;) {
    const w = w0.slice(j, j += 16), velho = hash
    hash = hash.slice(0, 8)
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4]
      const t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0)
      const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]))
      hash = [(t1 + t2) | 0].concat(hash); hash[4] = (hash[4] + t1) | 0
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + velho[i]) | 0
  }
  let out = ""
  for (let i = 0; i < 8; i++) for (let j = 3; j + 1; j--) { const b = (hash[i] >> (j * 8)) & 255; out += (b < 16 ? "0" : "") + b.toString(16) }
  return out
}
function base64url(bytes) {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
  let s = ""
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0)
    s += A[(n >> 18) & 63] + A[(n >> 12) & 63] + (i + 1 < bytes.length ? A[(n >> 6) & 63] : "") + (i + 2 < bytes.length ? A[n & 63] : "")
  }
  return s
}
const hexBytes = h => h.match(/../g).map(x => parseInt(x, 16))
const aleatorio = () => (UUID.string() + UUID.string() + UUID.string()).replace(/-/g, "").toLowerCase()

// Entrar numa conta: abre o login do Claude, a pessoa copia o código e cola aqui
async function adicionarConta() {
  const verificador = aleatorio(), estado = aleatorio().slice(0, 43)
  const desafio = base64url(hexBytes(sha256Hex(verificador)))
  const q = { code: "true", client_id: OAUTH.cliente, response_type: "code", redirect_uri: OAUTH.voltar, scope: OAUTH.escopo, code_challenge: desafio, code_challenge_method: "S256", state: estado }
  const url = OAUTH.autorizar + "?" + Object.entries(q).map(([a, b]) => a + "=" + encodeURIComponent(b)).join("&")
  const aviso = new Alert()
  aviso.title = "Entrar numa conta do Claude"
  aviso.message = "Vai abrir a página do Claude. Entre na conta, toque em Autorizar e COPIE o código que aparecer. Depois feche a página e volte aqui."
  aviso.addAction("Abrir o login"); aviso.addCancelAction("Cancelar")
  if (await aviso.presentAlert() < 0) return false
  await Safari.openInApp(url, false)
  const colar = new Alert()
  colar.title = "Cole o código"
  colar.message = "É o código que apareceu depois de Autorizar."
  colar.addTextField("código", (Pasteboard.paste() || "").includes("#") ? Pasteboard.paste() : "")
  colar.addAction("Entrar"); colar.addCancelAction("Cancelar")
  if (await colar.presentAlert() < 0) return false
  const [codigo, est] = colar.textFieldValue(0).trim().split("#")
  if (est && est !== estado) { await avisar("Esse código é de outro login", "Toque em Adicionar conta de novo e use o código novo."); return false }
  let r
  try { r = await pedir(OAUTH.token, "POST", { grant_type: "authorization_code", code: codigo, redirect_uri: OAUTH.voltar, client_id: OAUTH.cliente, code_verifier: verificador, state: estado }) }
  catch (e) { await avisar("Não deu certo", "O código pode ter vencido (vale poucos minutos). Tente de novo."); return false }
  let plano = "", email = "", org = ""
  try {
    const p = await pedir(OAUTH.perfil, "GET", null, r.access_token)
    email = (p.account || {}).email || ""
    org = (p.organization || {}).name || ""
    const tipo = ((p.organization || {}).organization_type || "").toLowerCase()
    plano = (p.account || {}).has_claude_max ? "max" : tipo.includes("team") ? "team" : tipo.includes("enterprise") ? "enterprise" : (p.account || {}).has_claude_pro ? "pro" : ""
  } catch (e) {}
  const nomeSugerido = email ? email.split("@")[0] : "Minha conta"
  const n = new Alert(); n.title = "Como chamar esta conta?"; n.message = email || org
  n.addTextField("nome curto", nomeSugerido); n.addAction("Salvar")
  await n.presentAlert()
  const nome = (n.textFieldValue(0) || nomeSugerido).trim().slice(0, 24)
  const todas = contasK().filter(c => c.email !== email || !email)
  todas.push({ nome, email, plano, acesso: r.access_token, renovar: r.refresh_token, expira: Date.now() + (r.expires_in || 3600) * 1000 })
  salvarContasK(todas)
  await carregarLocal(true)
  await criarCopias()
  return true
}

async function avisar(t, m) { const a = new Alert(); a.title = t; a.message = m; a.addAction("OK"); await a.presentAlert() }

// Menu de contas: adicionar, renomear, remover
async function gerenciarContas() {
  while (true) {
    const todas = contasK()
    const a = new Alert(); a.title = "Contas"; a.message = todas.length ? "Toque numa conta pra renomear ou remover." : "Nenhuma conta ainda."
    todas.forEach(c => a.addAction(`${c.nome}${c.plano ? " · " + c.plano.toUpperCase() : ""}`))
    a.addAction("➕ Adicionar conta"); a.addCancelAction("Fechar")
    const i = await a.presentSheet()
    if (i < 0) return
    if (i === todas.length) { await adicionarConta(); continue }
    const c = todas[i], o = new Alert(); o.title = c.nome; o.message = c.email
    o.addAction("Renomear"); o.addDestructiveAction("Remover"); o.addCancelAction("Voltar")
    const k = await o.presentAlert()
    if (k === 0) {
      const r = new Alert(); r.title = "Novo nome"; r.addTextField("nome", c.nome); r.addAction("Salvar"); await r.presentAlert()
      c.nome = (r.textFieldValue(0) || c.nome).trim().slice(0, 24); salvarContasK(todas)
    } else if (k === 1) salvarContasK(todas.filter((_, j) => j !== i))
    if (k === 0 || k === 1) { await carregarLocal(true); await criarCopias() }
  }
}

// Cria as cópias que aparecem na lista "Script" do widget (um por modelo e um redondo por conta)
async function criarCopias() {
  try {
    const fm = module.filename.includes("/Mobile Documents/") ? FileManager.iCloud() : FileManager.local()
    const pasta = fm.directory ? fm.directory(module.filename) : module.filename.replace(/\/[^/]+$/, "")
    let fonte = fm.readString(module.filename)
    fonte = fonte.replace(/^(\/\/ (Variables used by Scriptable\.|These must be at the very top|icon-color:)[^\n]*\n)+/, "").replace(/const FIXO = [^\n]*/, "const FIXO = null")
    const cab = (cor, icone) => `// Variables used by Scriptable.\n// These must be at the very top of the file. Do not edit.\n// icon-color: ${cor}; icon-glyph: ${icone};\n`
    const MODS = [["cartoes", "Cartões"], ["aneis", "Anéis"], ["barras", "Barras"], ["numeros", "Números"], ["melhor", "Qual usar"]]
    const novos = {}
    for (const [id, n] of MODS) novos[`${PREFIXO} · ${n}.js`] = cab("orange", "th-large") + fonte.replace("const FIXO = null", `const FIXO = { modelo: "${id}" }`)
    for (const c of contasK()) novos[`${PREFIXO} ◯ ${c.nome.replace(/[\/:]/g, "-")}.js`] = cab("blue", "circle") + fonte.replace("const FIXO = null", `const FIXO = { conta: ${JSON.stringify(c.nome)} }`)
    for (const arq of fm.listContents(pasta)) if (arq.startsWith(PREFIXO + " ◯ ") && !novos[arq]) fm.remove(fm.joinPath(pasta, arq))
    for (const [arq, txt] of Object.entries(novos)) fm.writeString(fm.joinPath(pasta, arq), txt)
  } catch (e) { console.log("cópias: " + e) }
}

// "Como usar": tela com os passos (abre sozinha na primeira vez)
function comoUsarHTML() {
  const passo = (n, t, d) => `<div class="p"><div class="n">${n}</div><div><b>${t}</b><p>${d}</p></div></div>`
  return `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><style>
  *{box-sizing:border-box}body{margin:0;padding:22px 18px 50px;background:#000;color:#f5f4ef;font:16px/1.45 -apple-system,system-ui}
  h1{font-size:30px;margin:6px 0 4px}.sub{color:#8e8d88;margin:0 0 18px}
  .p{display:flex;gap:14px;background:#1c1c1e;border-radius:18px;padding:14px 16px;margin-bottom:10px}
  .n{flex:0 0 30px;height:30px;border-radius:50%;background:#d97757;color:#000;font-weight:800;display:flex;align-items:center;justify-content:center}
  b{font-size:16px}p{margin:4px 0 0;color:#c7c6c1;font-size:14px}.k{color:#fff;background:#3a3a3c;border-radius:6px;padding:1px 6px;font-size:13px;white-space:nowrap}
  .aviso{background:#2a1d17;border:1px solid #d9775744;border-radius:16px;padding:14px 16px;margin-top:16px;color:#c7c6c1;font-size:13px}
  .aviso b{color:#f5f4ef;font-size:14px}</style>
  <h1>Como usar</h1><div class="sub">Seu uso do Claude (sessão de 5 horas e semana) em widgets, de todas as suas contas.</div>
  ${passo(1, "Entre nas suas contas", `No Scriptable, toque em <span class="k">Uso do Claude</span> › <span class="k">Contas</span> › <span class="k">Adicionar conta</span>. Entre no Claude, toque em Autorizar, copie o código e cole aqui. Repita pra cada conta.`)}
  ${passo(2, "Ponha o widget na tela", `Segure num espaço vazio da tela inicial › <span class="k">Editar</span> › <span class="k">Adicionar widget</span> › <span class="k">Scriptable</span>. Escolha o tamanho e toque no widget pra configurar.`)}
  ${passo(3, "Escolha o modelo na lista", `Em <span class="k">Script</span>, escolha um modelo: <span class="k">Claude · Anéis</span>, <span class="k">Claude · Barras</span>, <span class="k">Claude · Números</span>... Pra ver todos antes, use a <span class="k">Galeria de modelos</span>.`)}
  ${passo(4, "Escolha as contas (se quiser)", `Em <span class="k">Configurar widgets</span>, escolha o modelo e marque as contas que ele mostra. Sem marcar nada, aparecem todas.`)}
  ${passo(5, "Tela bloqueada", `Segure a tela bloqueada › <span class="k">Personalizar</span> › área dos widgets › <span class="k">Scriptable</span>. No retangular use <span class="k">Uso do Claude</span>; no redondo, <span class="k">Claude ◯ nome da conta</span>.`)}
  ${passo(6, "Como ler", `A <b>sessão</b> (5 horas) é o número principal; a semana vem depois. O risquinho branco na barra marca o tempo que já passou. Cor: verde folga, azul no ritmo, laranja acima do ritmo, vermelho a partir de 90%.`)}
  ${passo(7, "Atualização", `O uso é lido no máximo a cada 5 minutos; o iPhone redesenha o widget quando quer. Toque no <span class="k">↻</span> pra atualizar, ou no widget pra abrir o painel completo.`)}
  <div class="aviso"><b>Privacidade e aviso</b><br>O login fica só no Chaveiro do seu iPhone e a consulta vai direto à Anthropic: nada passa por outro servidor. A leitura do uso usa o mesmo caminho do Claude Code, que não é oficial pra apps de terceiros: pode parar de funcionar se a Anthropic mudar.</div>`
}
async function mostrarComoUsar() { const wv = new WebView(); await wv.loadHTML(comoUsarHTML()); await wv.present(true) }

const LOCAL = MODO === "local" && typeof Keychain !== "undefined"

const FUNDO = new Color("#1a1a19")
const TRILHO = new Color("#3a3a38")
const TEXTO = new Color("#f5f4ef")
const APAGADO = new Color("#9b9a94")
const LARANJA = new Color("#d97757") // cor do Claude
const CARTAO = new Color("#2c2c2a")

const JANELA = { sessao: 5 * 3600e3, semana: 7 * 86400e3 }
// Ritmo: quanto do tempo já passou e onde o uso deve chegar quando zerar
function ritmo(dado, tipo) {
  const falta = dado.zera ? new Date(dado.zera) - Date.now() : JANELA[tipo]
  const passou = Math.min(1, Math.max(0.02, 1 - falta / JANELA[tipo]))
  const previsao = Math.round(dado.pct / passou)
  let estado = "abaixo"
  if (dado.pct >= 100) estado = "cheio"
  else if (dado.pct >= 90) estado = "perto" // quase sem sobra: vermelho, seja qual for o ritmo
  else if (previsao > 100) estado = "acima"
  else if (previsao >= 80) estado = "no"
  return { passou, previsao, estado, falta }
}
const COR_RITMO = { abaixo: "#46c46a", no: "#3d8ef0", acima: "#f0a23b", perto: "#e5484d", cheio: "#e5484d" }
const NOME_RITMO = { abaixo: "Abaixo do ritmo", no: "No ritmo", acima: "Acima do ritmo", perto: "Quase no limite", cheio: "Limite atingido" }
function cor(dado, tipo) { return new Color(COR_RITMO[ritmo(dado, tipo).estado]) }
function faltaTexto(ms) {
  const m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60)
  return d ? `${d}d ${h}h` : h ? `${h}h ${m % 60}min` : `${m}min`
}

function hora(iso) {
  if (!iso) return ""
  const d = new Date(iso), agora = new Date()
  const f = new DateFormatter()
  f.locale = "pt_BR"
  f.dateFormat = d.toDateString() === agora.toDateString() ? "HH'h'mm" : "EEE HH'h'"
  return f.string(d).replace(".", "")
}

function barra(dado, tipo, largura, altura) {
  largura = LX(largura)
  const pct = dado.pct, corB = cor(dado, tipo), marca = ritmo(dado, tipo).passou
  const ctx = new DrawContext()
  ctx.size = new Size(largura, altura)
  const ALT = altura
  ctx.opaque = false
  ctx.respectScreenScale = true
  const r = altura / 2
  const trilho = new Path(); trilho.addRoundedRect(new Rect(0, 0, largura, altura), r, r)
  ctx.addPath(trilho); ctx.setFillColor(TRILHO); ctx.fillPath()
  const w = Math.max(altura, largura * Math.min(pct, 100) / 100)
  if (pct > 0) {
    const cheio = new Path(); cheio.addRoundedRect(new Rect(0, 0, w, altura), r, r)
    ctx.addPath(cheio); ctx.setFillColor(corB); ctx.fillPath()
  }
  const x = Math.min(largura - 2, Math.max(0, largura * marca - 1))
  ctx.setFillColor(Color.white()); ctx.fillRect(new Rect(x, 0, 2, altura))
  return ctx.getImage()
}

// Botão ↻ do widget: o toque roda o script com essa ação; basta terminar que o iPhone redesenha o widget
if (args.widgetAction?.id === "atualizar") { if (LOCAL) await carregarLocal(true); Script.complete(); return }


// ───────── Tamanho real do widget em cada aparelho (iPhone e iPad têm medidas diferentes) ─────────
// Os desenhos foram feitos no iPhone Pro Max (pequeno 170, médio 364x170, grande 364x382); EX/EY ajustam pro aparelho.
let EX = 1, EY = 1, EXTRA = 0
function medidas(fam) {
  const t = Device.screenSize(), menor = Math.min(t.width, t.height)
  let p, m, g
  if (Device.isPad && Device.isPad()) {
    EXTRA = 6 // margem a mais no iPad: as bordas do iPad comem mais
    if (menor >= 1024) [p, m, g] = [170, [379, 170], [379, 379]]
    else if (menor >= 834) [p, m, g] = [155, [342, 155], [342, 342]]
    else if (menor >= 810) [p, m, g] = [150, [325, 150], [325, 325]]
    else [p, m, g] = [141, [306, 141], [306, 306]]
  } else if (menor >= 428) [p, m, g] = [170, [364, 170], [364, 382]]
  else if (menor >= 414) [p, m, g] = [169, [360, 169], [360, 379]]
  else if (menor >= 390) [p, m, g] = [158, [338, 158], [338, 354]]
  else if (menor >= 375) [p, m, g] = [155, [329, 155], [329, 345]]
  else [p, m, g] = [141, [292, 141], [292, 311]]
  const ref = { small: [170, 170], medium: [364, 170], large: [364, 382] }[fam] || [364, 170]
  const real = { small: [p, p], medium: m, large: g }[fam] || m
  // a margem extra também encolhe o espaço útil
  EX = (real[0] - 2 * EXTRA) / ref[0]; EY = (real[1] - 2 * EXTRA) / ref[1]
  FE = Math.min(1, EX, EY)
}
const LX = n => Math.round(n * EX) // largura ajustada ao aparelho
let FE = 1 // letra ajustada ao aparelho (o iPad é mais baixo)
const F = new Proxy({}, { get: (_, k) => n => Font[k](Math.round(n * FE * 2) / 2) })

let dados
try {
  dados = LOCAL ? await carregarLocal() : await new Request(URL_DADOS).loadJSON()
} catch (e) {
  dados = { contas: [], erro: "Sem conexão" }
}
let PARAM = args.widgetParameter || "" // texto do campo Parameter do widget
let contas = dados.contas || [] // pode ser filtrado pelo Parameter do widget

function texto(pilha, t, fonte, corT) {
  const x = pilha.addText(t); x.font = fonte; x.textColor = corT; x.lineLimit = 1
  return x
}

// Uma linha de barra: "5h  [=====---]  79%"
function linhaBarra(pilha, rotulo, dado, largura, tipo) {
  const l = pilha.addStack(); l.centerAlignContent()
  const r = texto(l, rotulo, F.mediumSystemFont(10), APAGADO)
  l.addSpacer(4)
  l.addImage(barra(dado, tipo, largura, 6)).imageSize = new Size(LX(largura), 6)
  l.addSpacer(6)
  texto(l, `${dado.pct}%`, F.boldMonospacedSystemFont(11), cor(dado, tipo))
}

// Coluna: "Sessão   79%" em cima, barra embaixo, "zera 12h59" pequeno
function coluna(pilha, rotulo, dado, largura, tipo) {
  const col = pilha.addStack(); col.layoutVertically()
  const cab = col.addStack(); cab.size = new Size(LX(largura), 0); cab.bottomAlignContent()
  texto(cab, rotulo, F.mediumSystemFont(10), APAGADO)
  cab.addSpacer()
  texto(cab, `${dado.pct}%`, F.boldSystemFont(14), cor(dado, tipo))
  col.addSpacer(2)
  col.addImage(barra(dado, tipo, largura, 5)).imageSize = new Size(LX(largura), 5)
  col.addSpacer(1)
  texto(col, dado.zera ? `zera ${hora(dado.zera)}` : "livre", F.systemFont(8), APAGADO)
}

// Coluna pequena do modo compacto: "ses  79%" e barra fina
function mini(pilha, rotulo, dado, tipo, larg = 100) {
  const col = pilha.addStack(); col.layoutVertically()
  const cab = col.addStack(); cab.size = new Size(LX(larg), 0); cab.bottomAlignContent()
  if (rotulo) texto(cab, rotulo, F.systemFont(8), APAGADO)
  cab.addSpacer()
  texto(cab, `${dado.pct}%`, F.boldSystemFont(11), cor(dado, tipo))
  col.addSpacer(1)
  col.addImage(barra(dado, tipo, larg, 4)).imageSize = new Size(LX(larg), 4)
}

// Rodapé discreto: hora da última leitura feita 
function botaoAtualizar(pilha, d = 18) {
  const b = pilha.addStack()
  b.size = new Size(d, d); b.cornerRadius = d / 2
  b.backgroundColor = new Color("#ffffff", 0.12); b.centerAlignContent()
  const sim = SFSymbol.named("arrow.clockwise"); sim.applySemiboldWeight()
  const im = b.addImage(sim.image); im.imageSize = new Size(9, 9); im.tintColor = APAGADO
  b.setAction("Atualizar", { id: "atualizar" })
}

// Rodapé discreto: hora da última leitura feita  e botão de atualizar
function rodape(w) {
  const r = w.addStack(); r.centerAlignContent(); r.addSpacer()
  if (dados.atualizado) { texto(r, `atualizado ${hora(dados.atualizado)}`, F.systemFont(8), APAGADO); r.addSpacer(5) }
  botaoAtualizar(r, 16)
}


// Mesmo tamanho de letra em todos os nomes: o maior nome define o tamanho
function nomeIgual(pilha, c, base, largura) {
  const maior = Math.max(...contas.map(x => x.nome.length), 1)
  const tam = Math.min(base * FE, Math.floor(LX(largura) / (maior * 0.6) * 2) / 2) / FE
  const t = texto(pilha, c.nome, F.semiboldSystemFont(tam), TEXTO); t.minimumScaleFactor = 0.75
  return t
}

// Nome curto: até 14 letras; nome maior vira as primeiras palavras que cabem
function nomeCurto(n, max = 14) {
  if (n.length <= max) return n
  let r = ""
  for (const p of n.split(/\s+/)) { if ((r + " " + p).trim().length > max) break; r = (r + " " + p).trim() }
  return r || n.slice(0, max)
}
function nomeConta(pilha, c, tamanhoFonte) {
  const t = texto(pilha, nomeCurto(c.nome, 18), F.semiboldSystemFont(tamanhoFonte), TEXTO)
  t.minimumScaleFactor = 0.6 // encolhe o nome em vez de cortar com "..."
  return t
}

function montarTelaInicial(tamanho) {
  // Cada conta num cartão próprio (fundo mais claro, cantos redondos), pra não ficar tudo junto
  const w = new ListWidget()
  w.backgroundColor = FUNDO
  w.setPadding(9 + EXTRA, 10 + EXTRA, 5 + EXTRA, 10 + EXTRA)
  if (dados.erro) texto(w, dados.erro, F.systemFont(11), APAGADO)

  // Pequeno: todas as contas, uma faixa cada (nome em cima, sessão e semana embaixo)
  if (tamanho === "small") {
    w.setPadding(7 + EXTRA, 7 + EXTRA, 6 + EXTRA, 7 + EXTRA)
    contas.forEach((c, i) => {
      if (i > 0) w.addSpacer(4)
      const b = w.addStack(); b.layoutVertically()
      b.backgroundColor = CARTAO; b.cornerRadius = 8; b.setPadding(4, 7, 5, 7)
      const n = b.addStack(); n.centerAlignContent(); nomeConta(n, c, 10); n.addSpacer()
      b.addSpacer() // divide a altura igual entre os cartões
      if (!c["5h"]) { texto(b, "logar de novo", F.systemFont(8), APAGADO); return }
      const l = b.addStack(); l.centerAlignContent()
      mini(l, "", c["5h"], "sessao", 58); l.addSpacer(); mini(l, "", c.semana, "semana", 58)
    })
    // sem rodapé no pequeno: os cartões ocupam a altura toda
    return w
  }

  // Médio com 3 ou mais contas: uma linha compacta por conta, ocupando a largura toda
  if (tamanho === "medium" && contas.length > 2) {
    contas.slice(0, 4).forEach((c, i) => {
      if (i > 0) w.addSpacer()
      const l = w.addStack(); l.centerAlignContent()
      l.backgroundColor = CARTAO; l.cornerRadius = 9; l.setPadding(6, 9, 6, 9)
      const n = l.addStack(); n.size = new Size(LX(108), 0)
      nomeConta(n, c, 12); n.addSpacer()
      if (!c["5h"]) { l.addSpacer(); texto(l, "precisa logar de novo", F.systemFont(10), APAGADO); return }
      l.addSpacer()
      mini(l, "ses", c["5h"], "sessao", 98)
      l.addSpacer(10)
      mini(l, "sem", c.semana, "semana", 98)
    })
    w.addSpacer(4)
    rodape(w)
    return w
  }

  // Médio com até 2 contas, grande e o vertical alto: cartões completos, espalhados na altura
  const grande = tamanho !== "medium"
  const max = grande ? contas.length : 2
  if (grande) {
    w.setPadding(12 + EXTRA, 12 + EXTRA, 8 + EXTRA, 12 + EXTRA)
    const topo = w.addStack(); topo.centerAlignContent()
    texto(topo, "Claude", F.boldSystemFont(14), LARANJA)
    topo.addSpacer()
    if (dados.atualizado) { texto(topo, `atualizado ${hora(dados.atualizado)}`, F.systemFont(9), APAGADO); topo.addSpacer(6) }
    botaoAtualizar(topo)
    w.addSpacer(8)
  }
  const largura = grande ? 148 : 135
  contas.slice(0, max).forEach((c, i) => {
    if (i > 0) w.addSpacer(grande ? 8 : 6)
    const bloco = w.addStack(); bloco.layoutVertically()
    bloco.backgroundColor = CARTAO
    bloco.cornerRadius = grande ? 13 : 11
    bloco.setPadding(grande ? 10 : 7, 11, grande ? 9 : 6, 11)
    const cab = bloco.addStack(); cab.centerAlignContent()
    nomeConta(cab, c, grande ? 15 : 13)
    if (c.plano) { cab.addSpacer(4); texto(cab, c.plano.toUpperCase(), F.mediumSystemFont(8), APAGADO) }
    cab.addSpacer()
    if (!c["5h"]) { texto(bloco, "precisa logar de novo", F.systemFont(10), APAGADO); return }
    if (c.ok === false) texto(cab, "dado antigo", F.systemFont(9), new Color("#e5484d"))
    if (grande) bloco.addSpacer(); else bloco.addSpacer(3) // no grande o cartão estica até preencher
    // Como no Usage for Claude: rótulo, % em destaque e barra embaixo; Sessão e Semana lado a lado
    const lado = bloco.addStack()
    coluna(lado, "Sessão", c["5h"], largura, "sessao")
    lado.addSpacer()
    coluna(lado, "Semana", c.semana, largura, "semana")
  })
  if (contas.length > max) { w.addSpacer(4); texto(w, `+${contas.length - max} contas`, F.systemFont(9), APAGADO) }
  if (!grande) w.addSpacer()
  if (!grande) rodape(w)
  return w
}

// ───────── Modelos do widget da tela inicial ─────────
// Escolha no widget de verdade: campo "Parameter" = cartoes, aneis, barras, numeros ou melhor
const MODELOS = [
  ["cartoes", "Cartões"], ["aneis", "Anéis duplos"], ["barras", "Barras"],
  ["numeros", "Números grandes"], ["melhor", "Qual usar agora"],
]
const semAcento = t => (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim()
// Parameter do widget: modelo e/ou contas. Ex.: "aneis", "barras trabalho, pessoal", "numeros 1, 3", "trabalho"
function acharConta(t) {
  t = semAcento(t); if (!t) return null
  const todas = dados.contas || []
  if (/^\d+$/.test(t)) return todas[+t - 1] || null
  return todas.find(c => semAcento(c.nome) === t) || todas.find(c => semAcento(c.nome).startsWith(t)) || null
}
// Configurações escolhidas tocando no app ("Configurar widgets"), salvas no iCloud: padrao, a, b, c
const CFG_NOME = "uso-claude-widgets.json"
let CFG = {}
async function lerConfig() {
  try {
    const fm = fmConfig(), cam = fm.joinPath(fm.documentsDirectory(), CFG_NOME)
    if (!fm.fileExists(cam)) return {}
    if (!fm.isFileDownloaded(cam)) await fm.downloadFileFromiCloud(cam)
    const o = JSON.parse(fm.readString(cam) || "{}") // arquivo ainda não baixado do iCloud vem vazio
    return o && typeof o === "object" ? o : {}
  } catch (e) { return {} }
}
function fmConfig() { try { return module.filename.includes("/Mobile Documents/") ? FileManager.iCloud() : FileManager.local() } catch (e) { return FileManager.iCloud() } }
function salvarConfig() {
  const fm = fmConfig()
  fm.writeString(fm.joinPath(fm.documentsDirectory(), CFG_NOME), JSON.stringify(CFG))
}
function presetDoParametro() {
  if (!CFG || typeof CFG !== "object") CFG = {}
  if (FIXO && FIXO.modelo) return { modelo: FIXO.modelo, contas: (CFG["m:" + FIXO.modelo] || {}).contas || [] }
  if (FIXO && FIXO.conta) return { modelo: "cartoes", contas: [FIXO.conta] }
  const p = semAcento(PARAM)
  return CFG[p || "padrao"] || null
}

function lerParametro() {
  const preset = presetDoParametro()
  if (preset) return { modelo: preset.modelo || "cartoes", escolhidas: (preset.contas || []).map(acharConta).filter(Boolean) }
  const tudo = semAcento(PARAM)
  let modelo = "cartoes", resto = tudo
  achou: for (const [id, nome] of MODELOS) {
    for (const chave of [semAcento(nome), id]) {
      if (tudo.startsWith(chave)) { modelo = id; resto = tudo.slice(chave.length); break achou }
    }
  }
  const escolhidas = resto.split(/[,;+]/).map(acharConta).filter(Boolean)
  return { modelo, escolhidas: [...new Set(escolhidas)] }
}
function modeloDoParametro() { return lerParametro().modelo }

function fundoWidget(pad = 10) {
  const w = new ListWidget(); w.backgroundColor = FUNDO; pad += EXTRA; w.setPadding(pad, pad, pad, pad); return w
}

// Anel duplo desenhado: por fora a sessão, por dentro a semana, cor pelo ritmo
function imagemAneis(c, tam) {
  const ctx = new DrawContext()
  ctx.size = new Size(tam, tam); ctx.opaque = false; ctx.respectScreenScale = true
  const esp = Math.max(4, Math.round(tam * 0.09)), centro = tam / 2
  const arco = (raio, frac, corA, largura) => {
    const path = new Path(), passos = Math.max(2, Math.round(90 * frac))
    for (let k = 0; k <= passos; k++) {
      const a = -Math.PI / 2 + 2 * Math.PI * frac * k / passos
      const pt = new Point(centro + raio * Math.cos(a), centro + raio * Math.sin(a))
      k ? path.addLine(pt) : path.move(pt)
    }
    ctx.addPath(path); ctx.setStrokeColor(corA); ctx.setLineWidth(largura); ctx.strokePath()
  }
  const ponta = (raio, frac, corA) => { // ponta arredondada
    const a = -Math.PI / 2 + 2 * Math.PI * frac
    for (const ang of [-Math.PI / 2, a]) {
      ctx.setFillColor(corA)
      ctx.fillEllipse(new Rect(centro + raio * Math.cos(ang) - esp / 2, centro + raio * Math.sin(ang) - esp / 2, esp, esp))
    }
  }
  // Tracejado: pedaços de arco com vão entre eles (o Scriptable não tem linha tracejada pronta)
  const tracejado = (raio, frac, corA, largura) => {
    const N = Math.max(18, Math.round(2 * Math.PI * raio / 7)), cheio = 0.55 // traços longos: cada um ~2x a espessura, vão menor
    for (let k = 0; k < N; k++) {
      const ini = k / N, fim = Math.min((k + cheio) / N, frac)
      if (ini >= frac) break
      const path = new Path(), passos = 6
      for (let q = 0; q <= passos; q++) {
        const a = -Math.PI / 2 + 2 * Math.PI * (ini + (fim - ini) * q / passos)
        const pt = new Point(centro + raio * Math.cos(a), centro + raio * Math.sin(a))
        q ? path.addLine(pt) : path.move(pt)
      }
      ctx.addPath(path); ctx.setStrokeColor(corA); ctx.setLineWidth(largura); ctx.strokePath()
    }
  }
  // Sessão = anel cheio por fora (a principal); semana = anel tracejado por dentro
  const fino = Math.max(2, Math.round(esp * 0.35))
  const rFora = tam / 2 - esp / 2 - 1, rDentro = rFora - esp / 2 - fino / 2 - 4
  const ses = c["5h"], sem = c.semana
  const corS = cor(ses, "sessao"), corW = cor(sem, "semana")
  arco(rFora, 1, new Color(corS.hex, 0.22), esp)
  const fS = Math.min(1, ses.pct / 100)
  if (fS > 0) { arco(rFora, fS, corS, esp); ponta(rFora, fS, corS) }
  tracejado(rDentro, 1, new Color("#ffffff", 0.10), fino)
  const fW = Math.min(1, sem.pct / 100)
  if (fW > 0) tracejado(rDentro, fW, new Color(corW.hex, 0.75), fino)
  return ctx.getImage()
}

function blocoAnel(pilha, c, tam, comRotulos) {
  tam = Math.round(tam * Math.min(EX, EY))
  const col = pilha.addStack(); col.layoutVertically(); col.centerAlignContent()
  col.size = new Size(LX(tam + 8), 0)
  const linhaNome = col.addStack(); linhaNome.addSpacer()
  nomeIgual(linhaNome, c, tam > 90 ? 13 : 11, tam + 8)
  linhaNome.addSpacer()
  col.addSpacer(3)
  const anel = col.addStack(); anel.size = new Size(tam, tam)
  anel.backgroundImage = imagemAneis(c, tam); anel.layoutVertically(); anel.centerAlignContent()
  // no meio, só a sessão (a principal)
  const l = anel.addStack(); l.addSpacer(); l.bottomAlignContent()
  texto(l, `${c["5h"].pct}`, F.boldRoundedSystemFont(Math.round(tam * 0.26)), cor(c["5h"], "sessao"))
  texto(l, "%", F.boldRoundedSystemFont(Math.round(tam * 0.13)), cor(c["5h"], "sessao")); l.addSpacer()
  if (comRotulos) { const r = anel.addStack(); r.addSpacer(); texto(r, "sessão", F.mediumSystemFont(Math.round(tam * 0.075)), APAGADO); r.addSpacer() }
  // embaixo do anel: ritmo e hora de zerar da SESSÃO (a principal); sem sessão aberta, quando zera a semana
  if (tam >= 70) {
    col.addSpacer(tam > 90 ? 6 : 3)
    const d = c["5h"], r = ritmo(d, "sessao"), parada = !d.zera && d.pct === 0
    const l1 = col.addStack(); l1.addSpacer(); texto(l1, parada ? "Sessão livre" : NOME_RITMO[r.estado], F.semiboldSystemFont(tam > 90 ? 11 : 8), parada ? APAGADO : new Color(COR_RITMO[r.estado])); l1.addSpacer()
    const l2 = col.addStack(); l2.addSpacer(); texto(l2, d.zera ? (tam > 130 ? `zera ${hora(d.zera)} · semana ${c.semana.pct}%` : `${hora(d.zera)} · sem ${c.semana.pct}%`) : `semana ${c.semana.pct}%`, F.systemFont(tam > 90 ? 10 : 8), APAGADO); l2.addSpacer()
  }
  return col
}

function montarAneis(tamanho) {
  const w = fundoWidget(tamanho === "small" ? 8 : 10)
  const lista = contas.filter(c => c["5h"]).slice(0, 4), n = lista.length
  const fila = (itens, tam, rot) => { const l = w.addStack(); l.centerAlignContent(); l.addSpacer(); itens.forEach((c, i) => { if (i) l.addSpacer(); blocoAnel(l, c, tam, rot) }); l.addSpacer() }
  if (tamanho === "medium" && n === 1) {
    const c = lista[0], l = w.addStack(); l.centerAlignContent()
    blocoAnel(l, c, 112, true); l.addSpacer(14)
    const col = l.addStack(); col.layoutVertically()
    secao(col, "Sessão", c["5h"], "sessao", 180, { rot: 10, pct: 18, barra: 6, info: 8, prev: true }); col.addSpacer(8)
    secao(col, "Semana", c.semana, "semana", 180, { rot: 10, pct: 18, barra: 6, info: 8, prev: true })
    return w
  }
  if (tamanho === "medium") {
    w.addSpacer(); fila(lista, n <= 2 ? 92 : n === 3 ? 84 : 76, n <= 2); w.addSpacer(); rodape(w); return w
  }
  const pequeno = tamanho === "small"
  w.addSpacer()
  if (n <= 2) fila(lista, pequeno ? (n === 1 ? 100 : 62) : (n === 1 ? 200 : 158), !pequeno || n === 1)
  else { fila(lista.slice(0, 2), pequeno ? 54 : 112, !pequeno); w.addSpacer(); fila(lista.slice(2), pequeno ? 54 : 112, !pequeno) }
  w.addSpacer()
  if (!pequeno) rodape(w)
  return w
}

// Barras (como a referência): nome, e embaixo "Sessão 25%" e "Semana 62%" com barra cheia
function blocoBarras(pilha, c, largura, grande) {
  const b = pilha.addStack(); b.layoutVertically(); b.size = new Size(LX(largura + 18), 0)
  b.backgroundColor = CARTAO; b.cornerRadius = 11; b.setPadding(7, 9, 7, 9)
  const cab = b.addStack(); nomeConta(cab, c, grande ? 13 : 12)
  if (c.plano && grande) { cab.addSpacer(4); texto(cab, c.plano.toUpperCase(), F.mediumSystemFont(8), APAGADO) }
  cab.addSpacer()
  for (const [rot, d, tipo] of [["Sessão", c["5h"], "sessao"], ["Semana", c.semana, "semana"]]) {
    b.addSpacer() // espaço igual entre as linhas, cartão estica
    const l = b.addStack(); l.bottomAlignContent()
    texto(l, rot, F.mediumSystemFont(grande ? 11 : 9), TEXTO); l.addSpacer(4)
    texto(l, `${d.pct}%`, F.boldSystemFont(grande ? 13 : 11), cor(d, tipo))
    l.addSpacer()
    if (grande) texto(l, d.zera ? `zera ${hora(d.zera)}` : "livre", F.systemFont(9), APAGADO)
    b.addSpacer(2)
    b.addImage(barra(d, tipo, largura, grande ? 6 : 5)).imageSize = new Size(LX(largura), grande ? 6 : 5)
  }
}

function montarBarras(tamanho) {
  const w = fundoWidget(tamanho === "small" ? 7 : 10)
  const lista = contas.filter(c => c["5h"])
  if (tamanho === "large") {
    lista.slice(0, 4).forEach((c, i) => { if (i) w.addSpacer(6); blocoBarras(w, c, 326, true) })
    w.addSpacer(4); rodape(w); return w
  }
  if (tamanho === "medium" && lista.length === 3) {
    const l = w.addStack(); lista.forEach((c, i) => { if (i) l.addSpacer(6); blocoBarras(l, c, 92, false) })
    return w
  }
  if (tamanho === "medium") {
    for (let lin = 0; lin < 2; lin++) {
      const l = w.addStack()
      lista.slice(lin * 2, lin * 2 + 2).forEach((c, i) => { if (i) l.addSpacer(6); blocoBarras(l, c, 151, false) })
      if (lin === 0) w.addSpacer(6)
    }
    return w
  }
  // pequeno com até 2 contas: sessão e semana de cada
  if (lista.length <= 2) {
    lista.forEach((c, i) => {
      if (i) w.addSpacer()
      nomeConta(w, c, 12); w.addSpacer(3)
      for (const [rot, d, tipo] of [["sessão", c["5h"], "sessao"], ["semana", c.semana, "semana"]]) {
        const l = w.addStack(); texto(l, rot, F.mediumSystemFont(9), APAGADO); l.addSpacer(); texto(l, `${d.pct}%`, F.boldSystemFont(11), cor(d, tipo))
        w.addSpacer(2); w.addImage(barra(d, tipo, 156, 5)).imageSize = new Size(LX(156), 5); w.addSpacer(4)
      }
    })
    return w
  }
  // pequeno: a sessão de cada conta em destaque, a semana pequena ao lado
  texto(w, "Sessão", F.semiboldSystemFont(10), APAGADO); w.addSpacer(4)
  lista.slice(0, 4).forEach((c, i) => {
    if (i) w.addSpacer()
    const l = w.addStack(); l.bottomAlignContent(); nomeConta(l, c, 11); l.addSpacer()
    texto(l, `sem ${c.semana.pct}%`, F.systemFont(8), APAGADO); l.addSpacer(6)
    texto(l, `${c["5h"].pct}%`, F.boldSystemFont(11), cor(c["5h"], "sessao"))
    w.addSpacer(2)
    w.addImage(barra(c["5h"], "sessao", 156, 5)).imageSize = new Size(LX(156), 5)
  })
  return w
}

// Números grandes: a semana de cada conta em destaque, a sessão pequena embaixo
function blocoNumero(pilha, c, grande, larg, folga = false) {
  // número grande em cima, barras de semana e sessão no meio, nome embaixo
  const b = pilha.addStack(); b.layoutVertically(); b.size = new Size(LX(larg), 0)
  b.backgroundColor = CARTAO; b.cornerRadius = 12
  const px = grande ? 14 : 8; b.setPadding(grande ? 10 : 8, px, grande ? 10 : 8, px)
  const dentro = larg - 2 * px
  const t = texto(b, `${c["5h"].pct}%`, F.boldRoundedSystemFont(folga ? 64 : grande ? 40 : 24), cor(c["5h"], "sessao")); t.minimumScaleFactor = 0.7
  b.addSpacer()
  const estreito = dentro < 70
  for (const [rot, d, tipo] of [["sessão", c["5h"], "sessao"], ["semana", c.semana, "semana"]]) {
    const l = b.addStack(); l.bottomAlignContent()
    texto(l, estreito ? rot.slice(0, 3) : rot, F.mediumSystemFont(grande ? 10 : 8), APAGADO); l.addSpacer()
    texto(l, estreito ? `${d.pct}%` : d.zera ? hora(d.zera) : "livre", F.mediumSystemFont(grande ? 10 : 8), APAGADO)
    b.addSpacer(2)
    b.addImage(barra(d, tipo, dentro, grande ? 6 : 4)).imageSize = new Size(LX(dentro), grande ? 6 : 4)
    if (folga) { b.addSpacer(2); texto(b, previsaoCurta(d, tipo), F.systemFont(9), APAGADO) }
    b.addSpacer(Math.round((grande ? 8 : 5) * FE))
  }
  b.addSpacer()
  nomeIgual(b, c, grande ? 15 : 11, dentro)
  texto(b, `semana ${c.semana.pct}%`, F.systemFont(grande ? 10 : 8), APAGADO)
}

function montarNumeros(tamanho) {
  const w = fundoWidget(tamanho === "small" ? 7 : 10)
  const lista = contas.filter(c => c["5h"])
  if (tamanho === "medium") {
    const l = w.addStack()
    const nn = Math.min(4, lista.length), lg = Math.floor((344 - 6 * (nn - 1)) / nn)
    lista.slice(0, 4).forEach((c, i) => { if (i) l.addSpacer(6); blocoNumero(l, c, false, lg) })
    w.addSpacer(6); rodape(w); return w
  }
  const grande = tamanho === "large", poucas = lista.length <= 2
  const larg = poucas ? Math.floor(((grande ? 344 : 156) - (lista.length - 1) * (grande ? 10 : 6)) / Math.max(1, lista.length)) : grande ? 167 : 75
  if (grande && poucas) { // uma fileira de cartões altos
    const t = w.addStack(); texto(t, "Sessão do Claude", F.boldSystemFont(14), LARANJA); w.addSpacer(8)
    const l = w.addStack(); lista.forEach((c, i) => { if (i) l.addSpacer(10); blocoNumero(l, c, true, larg, true) })
    w.addSpacer(10); rodape(w); return w
  }
  if (!grande && lista.length === 2) {
    const l = w.addStack(); lista.forEach((c, i) => { if (i) l.addSpacer(6); blocoNumero(l, c, false, 75) })
    return w
  }
  if (!grande && lista.length === 3) {
    lista.forEach((c, i) => {
      if (i) w.addSpacer(5)
      const b = w.addStack(); b.centerAlignContent(); b.backgroundColor = CARTAO; b.cornerRadius = 10; b.setPadding(5, 9, 5, 9)
      texto(b, `${c["5h"].pct}%`, F.boldRoundedSystemFont(20), cor(c["5h"], "sessao")); b.addSpacer(8)
      const n = b.addStack(); n.layoutVertically(); nomeIgual(n, c, 11, 70); texto(n, `semana ${c.semana.pct}%`, F.systemFont(8), APAGADO)
      b.addSpacer()
    })
    return w
  }
  if (!grande) { // pequeno: sem barras, não cabe
    for (let lin = 0; lin < 2; lin++) {
      const l = w.addStack()
      lista.slice(lin * 2, lin * 2 + 2).forEach((c, i) => {
        if (i) l.addSpacer(6)
        const b = l.addStack(); b.layoutVertically(); b.size = new Size(LX(larg), 0)
        b.backgroundColor = CARTAO; b.cornerRadius = 12; b.setPadding(8, 8, 8, 8)
        texto(b, `${c["5h"].pct}%`, F.boldRoundedSystemFont(24), cor(c["5h"], "sessao")).minimumScaleFactor = 0.7
        b.addSpacer()
        nomeIgual(b, c, 11, larg - 16)
        texto(b, `semana ${c.semana.pct}%`, F.systemFont(8), APAGADO)
      })
      if (lin === 0) w.addSpacer(6)
    }
    return w
  }
  if (grande && EY > 0.9) { const t = w.addStack(); texto(t, "Sessão do Claude", F.boldSystemFont(14), LARANJA); w.addSpacer(8) }
  for (let lin = 0; lin < 2; lin++) {
    const l = w.addStack()
    const fila = lista.slice(lin * 2, lin * 2 + 2)
    fila.forEach((c, i) => { if (i) l.addSpacer(grande ? 10 : 6); blocoNumero(l, c, grande, fila.length === 1 ? 344 : larg) })
    if (lin === 0) w.addSpacer(grande ? 10 : 5)
  }
  if (grande) w.addSpacer(10)
  if (grande) rodape(w)
  return w
}

// Qual usar agora: a conta com mais folga na semana (e com a sessão abaixo de 90%)
function montarMelhor(tamanho) {
  // A conta com mais folga (semana) e sessão abaixo de 90% em destaque; as outras com sessão, semana e hora de zerar
  const p = tamanho === "small", med = tamanho === "medium"
  const w = fundoWidget(10)
  const lista = contas.filter(c => c["5h"])
  const ordem = [...lista].sort((a, b) => (a["5h"].pct >= 90) - (b["5h"].pct >= 90) || a.semana.pct - b.semana.pct)
  const m = ordem[0]
  if (!m) { texto(w, "Sem dados", F.systemFont(12), APAGADO); return w }
  const outras = ordem.slice(1)
  const barras = (pilha, larg, alt, fs) => {
    for (const [rot, d, tipo] of [["Sessão", m["5h"], "sessao"], ["Semana", m.semana, "semana"]]) {
      const l = pilha.addStack(); l.bottomAlignContent()
      texto(l, rot, F.mediumSystemFont(fs), APAGADO); l.addSpacer(4)
      texto(l, `${d.pct}%`, F.boldSystemFont(fs + 1), cor(d, tipo)); l.addSpacer()
      texto(l, d.zera ? `zera ${hora(d.zera)}` : "livre", F.systemFont(fs - 1), APAGADO)
      pilha.addSpacer(2)
      pilha.addImage(barra(d, tipo, larg, alt)).imageSize = new Size(LX(larg), alt)
      pilha.addSpacer()
    }
  }
  const cabeca = (pilha, fNome) => {
    texto(pilha, "USE AGORA", F.semiboldSystemFont(9), LARANJA)
    const n = texto(pilha, m.nome, F.boldSystemFont(fNome), TEXTO); n.minimumScaleFactor = 0.5
    texto(pilha, `sessão ${m["5h"].pct}% · semana ${m.semana.pct}%`, F.semiboldSystemFont(p ? 10 : 12), cor(m["5h"], "sessao")).minimumScaleFactor = 0.8
  }
  if (p) {
    cabeca(w, 17); w.addSpacer()
    barras(w, 150, 5, 9)
    texto(w, "sessão: " + outras.map(c => `${c.nome.slice(0, 3)} ${c["5h"].pct}%`).join(" · "), F.systemFont(8), APAGADO).minimumScaleFactor = 0.8
    return w
  }
  if (med) {
    const l = w.addStack()
    const esq = l.addStack(); esq.layoutVertically(); esq.size = new Size(LX(166), 0)
    cabeca(esq, 19); esq.addSpacer(); barras(esq, 166, 5, 9)
    l.addSpacer(12)
    const dir = l.addStack(); dir.layoutVertically()
    if (outras.length === 1) {
      const o = outras[0]
      texto(dir, "A outra conta", F.semiboldSystemFont(9), APAGADO); dir.addSpacer(2)
      nomeIgual(dir, o, 13, 160); dir.addSpacer()
      secao(dir, "Sessão", o["5h"], "sessao", 166, { rot: 9, pct: 12, barra: 5, info: 8 }); dir.addSpacer()
      secao(dir, "Semana", o.semana, "semana", 166, { rot: 9, pct: 12, barra: 5, info: 8 })
      return w
    }
    texto(dir, "Sessão das outras", F.semiboldSystemFont(9), APAGADO); dir.addSpacer()
    outras.forEach(c => {
      const r = dir.addStack(); r.bottomAlignContent()
      nomeIgual(r, c, 11, 100); r.addSpacer(); texto(r, `${c["5h"].pct}%`, F.boldSystemFont(11), cor(c["5h"], "sessao"))
      dir.addSpacer(2)
      dir.addImage(barra(c["5h"], "sessao", 166, 5)).imageSize = new Size(LX(166), 5)
      const z = dir.addStack(); texto(z, `semana ${c.semana.pct}%`, F.systemFont(8), APAGADO); z.addSpacer(); texto(z, c["5h"].zera ? `zera ${hora(c["5h"].zera)}` : "livre", F.systemFont(8), APAGADO)
      dir.addSpacer()
    })
    return w
  }
  // grande
  const topo = w.addStack(); topo.centerAlignContent()
  texto(topo, "USE AGORA", F.semiboldSystemFont(10), LARANJA); topo.addSpacer()
  if (dados.atualizado) { texto(topo, `atualizado ${hora(dados.atualizado)}`, F.systemFont(9), APAGADO); topo.addSpacer(6) }
  botaoAtualizar(topo)
  const n = texto(w, m.nome, F.boldSystemFont(outras.length >= 3 ? 22 : 28), TEXTO); n.minimumScaleFactor = 0.5
  texto(w, `sessão ${m["5h"].pct}% · sobra ${100 - m.semana.pct}% da semana`, F.semiboldSystemFont(12), cor(m["5h"], "sessao")).lineLimit = 1
  w.addSpacer(8)
  if (outras.length <= 2) {
    secao(w, "Sessão", m["5h"], "sessao", 344, { rot: 12, pct: 22, barra: 8, info: 10, prev: true }); w.addSpacer()
    secao(w, "Semana", m.semana, "semana", 344, { rot: 12, pct: 22, barra: 8, info: 10, prev: true }); w.addSpacer()
  } else barras(w, 344, 8, 11)
  texto(w, outras.length === 1 ? "A outra conta" : "As outras contas", F.semiboldSystemFont(10), APAGADO); w.addSpacer(5)
  outras.forEach((c, i) => {
    if (i) w.addSpacer(6)
    const b = w.addStack(); b.layoutVertically(); b.backgroundColor = CARTAO; b.cornerRadius = 10; b.setPadding(6, 10, 7, 10)
    const r = b.addStack(); r.bottomAlignContent()
    nomeIgual(r, c, 13, 150); r.addSpacer()
    texto(r, `semana ${c.semana.pct}%`, F.systemFont(10), APAGADO); r.addSpacer(8)
    texto(r, `sessão ${c["5h"].pct}%`, F.boldSystemFont(12), cor(c["5h"], "sessao"))
    b.addSpacer(3)
    b.addImage(barra(c["5h"], "sessao", 324, 5)).imageSize = new Size(LX(324), 5)
    b.addSpacer(2)
    const z = b.addStack(); z.addSpacer(); texto(z, c.semana.zera ? `zera ${hora(c.semana.zera)}` : "", F.systemFont(8), APAGADO)
  })
  return w
}

// ───────── Uma conta só (ou pouco espaço sobrando): sessão e semana em destaque ─────────
function previsaoCurta(d, tipo) {
  const r = ritmo(d, tipo)
  if (!d.zera) return "abre quando usar"
  if (d.pct >= 100) return `libera em ${faltaTexto(r.falta)}`
  if (r.previsao <= 100) return `deve chegar a ~${r.previsao}%`
  return `acaba em ~${faltaTexto((100 - d.pct) / (d.pct / (r.passou * JANELA[tipo])))}`
}
// Uma seção (Sessão ou Semana): rótulo e % grande, barra, ritmo e hora de zerar, previsão
function secao(pilha, rot, d, tipo, larg, g) {
  const r = ritmo(d, tipo), parada = !d.zera && d.pct === 0
  const corR = parada ? APAGADO : new Color(COR_RITMO[r.estado])
  const l = pilha.addStack(); l.bottomAlignContent()
  texto(l, rot, F.semiboldSystemFont(g.rot), APAGADO); l.addSpacer()
  texto(l, `${d.pct}%`, F.boldRoundedSystemFont(g.pct), cor(d, tipo))
  pilha.addSpacer(3)
  pilha.addImage(barra(d, tipo, larg, g.barra)).imageSize = new Size(LX(larg), g.barra)
  pilha.addSpacer(3)
  const z = pilha.addStack()
  texto(z, parada ? "Livre" : NOME_RITMO[r.estado], F.semiboldSystemFont(g.info), corR); z.addSpacer()
  texto(z, d.zera ? `zera ${hora(d.zera)}` : "", F.systemFont(g.info), APAGADO)
  if (g.prev) texto(pilha, previsaoCurta(d, tipo), F.systemFont(g.info), APAGADO)
}
function cabecalhoConta(pilha, c, fs) {
  const cab = pilha.addStack(); cab.bottomAlignContent()
  nomeConta(cab, c, fs)
  if (c.plano) { cab.addSpacer(5); texto(cab, c.plano.toUpperCase(), F.mediumSystemFont(Math.round(fs * 0.55)), APAGADO) }
  cab.addSpacer()
}
function topoClaude(w, titulo) {
  const topo = w.addStack(); topo.centerAlignContent()
  texto(topo, titulo || "Claude", F.boldSystemFont(13), LARANJA); topo.addSpacer()
  if (dados.atualizado) { texto(topo, `atualizado ${hora(dados.atualizado)}`, F.systemFont(9), APAGADO); topo.addSpacer(6) }
  botaoAtualizar(topo)
}
function montarUma(tamanho, c, selo) {
  const w = fundoWidget(tamanho === "small" ? 10 : 12)
  if (selo && tamanho !== "large") texto(w, selo, F.semiboldSystemFont(9), LARANJA)
  if (tamanho === "small") {
    cabecalhoConta(w, c, 13); w.addSpacer()
    secao(w, "Sessão", c["5h"], "sessao", 146, { rot: 10, pct: 16, barra: 6, info: 8 }); w.addSpacer()
    secao(w, "Semana", c.semana, "semana", 146, { rot: 10, pct: 16, barra: 6, info: 8 })
    return w
  }
  if (tamanho === "medium") {
    cabecalhoConta(w, c, 15); w.addSpacer()
    const l = w.addStack()
    for (const [i, [rot, d, tipo]] of [["Sessão", c["5h"], "sessao"], ["Semana", c.semana, "semana"]].entries()) {
      if (i) l.addSpacer(16)
      const col = l.addStack(); col.layoutVertically(); col.size = new Size(LX(162), 0)
      secao(col, rot, d, tipo, 162, { rot: 11, pct: 26, barra: 7, info: 9, prev: true })
    }
    w.addSpacer(); rodape(w); return w
  }
  topoClaude(w, selo)
  w.addSpacer(6); cabecalhoConta(w, c, 24); w.addSpacer()
  secao(w, "Sessão", c["5h"], "sessao", 340, { rot: 13, pct: 40, barra: 10, info: 11, prev: true }); w.addSpacer()
  secao(w, "Semana", c.semana, "semana", 340, { rot: 13, pct: 40, barra: 10, info: 11, prev: true })
  w.addSpacer()
  return w
}
// Cartão rico de uma conta: sessão e semana lado a lado, com ritmo e previsão
function cartaoRico(pilha, c) {
  const b = pilha.addStack(); b.layoutVertically(); b.backgroundColor = CARTAO; b.cornerRadius = 14; b.setPadding(11, 12, 11, 12)
  cabecalhoConta(b, c, 16); b.addSpacer()
  const l = b.addStack()
  for (const [i, [rot, d, tipo]] of [["Sessão", c["5h"], "sessao"], ["Semana", c.semana, "semana"]].entries()) {
    if (i) l.addSpacer(14)
    const col = l.addStack(); col.layoutVertically(); col.size = new Size(LX(153), 0)
    secao(col, rot, d, tipo, 153, { rot: 11, pct: 24, barra: 7, info: 9, prev: true })
  }
  b.addSpacer()
}

// Uma conta, modelo Barras: barras grossas de ponta a ponta
function montarBarrasUma(tamanho, c) {
  const w = fundoWidget(tamanho === "small" ? 10 : 12)
  const p = tamanho === "small", g = tamanho === "large"
  const larg = p ? 146 : 340, alt = p ? 12 : g ? 20 : 14
  cabecalhoConta(w, c, p ? 13 : g ? 22 : 15); w.addSpacer()
  for (const [i, [rot, d, tipo]] of [["Sessão", c["5h"], "sessao"], ["Semana", c.semana, "semana"]].entries()) {
    if (i) w.addSpacer()
    const l = w.addStack(); l.bottomAlignContent()
    texto(l, rot, F.semiboldSystemFont(p ? 10 : 12), APAGADO); l.addSpacer()
    texto(l, `${d.pct}%`, F.boldRoundedSystemFont(p ? 14 : g ? 28 : 18), cor(d, tipo))
    w.addSpacer(3)
    w.addImage(barra(d, tipo, larg, alt)).imageSize = new Size(LX(larg), alt)
    w.addSpacer(3)
    const z = w.addStack()
    texto(z, d.zera ? `zera ${hora(d.zera)}` : "livre", F.systemFont(p ? 8 : 10), APAGADO); z.addSpacer()
    if (!p) texto(z, previsaoCurta(d, tipo), F.systemFont(10), APAGADO)
  }
  w.addSpacer(); if (!p) rodape(w)
  return w
}

// Uma conta, modelo Números: a sessão num número enorme, a semana menor ao lado (ou embaixo)
function montarNumerosUma(tamanho, c) {
  const w = fundoWidget(tamanho === "small" ? 10 : 12)
  const card = (pilha, rot, d, tipo, fs, larg) => {
    const b = pilha.addStack(); b.layoutVertically(); b.backgroundColor = CARTAO; b.cornerRadius = 14; b.setPadding(10, 12, 10, 12)
    if (larg) b.size = new Size(LX(larg), 0)
    texto(b, rot, F.semiboldSystemFont(11), APAGADO)
    texto(b, `${d.pct}%`, F.boldRoundedSystemFont(fs), cor(d, tipo)).minimumScaleFactor = 0.6
    b.addSpacer()
    texto(b, d.zera ? `zera ${hora(d.zera)}` : "livre", F.systemFont(10), APAGADO)
    texto(b, previsaoCurta(d, tipo), F.systemFont(10), APAGADO)
  }
  if (tamanho === "small") {
    cabecalhoConta(w, c, 12); w.addSpacer()
    texto(w, `${c["5h"].pct}%`, F.boldRoundedSystemFont(46), cor(c["5h"], "sessao")).minimumScaleFactor = 0.6
    texto(w, "sessão", F.semiboldSystemFont(10), APAGADO); w.addSpacer()
    const l = w.addStack(); texto(l, "semana", F.systemFont(10), APAGADO); l.addSpacer(); texto(l, `${c.semana.pct}%`, F.boldSystemFont(14), cor(c.semana, "semana"))
    return w
  }
  cabecalhoConta(w, c, tamanho === "large" ? 20 : 14); w.addSpacer(6)
  if (tamanho === "medium") {
    const l = w.addStack(); card(l, "Sessão", c["5h"], "sessao", 44, 196); l.addSpacer(8); card(l, "Semana", c.semana, "semana", 28, 136)
    return w
  }
  card(w, "Sessão", c["5h"], "sessao", 88, 340); w.addSpacer(8); card(w, "Semana", c.semana, "semana", 44, 340)
  w.addSpacer(6); rodape(w)
  return w
}

// Sem dados pra mostrar: explica o que fazer, em vez de widget em branco
function montarVazio(tamanho) {
  const w = fundoWidget(12)
  const semRede = !!dados.erro, caidas = contas.filter(c => !c["5h"])
  texto(w, "Uso do Claude", F.boldSystemFont(tamanho === "small" ? 12 : 14), LARANJA)
  w.addSpacer()
  const t1 = semRede ? "Sem conexão" : caidas.length ? "Entre de novo na conta" : "Nenhuma conta ainda"
  const t2 = semRede ? "Mostro de novo assim que a internet voltar." : caidas.length
    ? `${caidas.map(c => c.nome).join(", ")}: abra o Uso do Claude › Contas.` : "Abra o Uso do Claude no app pra entrar na sua conta."
  texto(w, t1, F.boldSystemFont(tamanho === "small" ? 15 : 18), TEXTO).minimumScaleFactor = 0.7
  w.addSpacer(4)
  const d = texto(w, t2, F.systemFont(tamanho === "small" ? 10 : 12), APAGADO); d.lineLimit = 3
  w.addSpacer()
  return w
}

function montarModelo(tamanho, modelo) {
  const ativas = contas.filter(c => c["5h"])
  if (!ativas.length) return montarVazio(tamanho)
  if (ativas.length === 1 && modelo === "barras") return montarBarrasUma(tamanho, ativas[0])
  if (ativas.length === 1 && modelo === "numeros") return montarNumerosUma(tamanho, ativas[0])
  if (ativas.length === 1 && modelo === "melhor") return montarUma(tamanho, ativas[0], "USE AGORA")
  if (ativas.length === 1 && modelo !== "aneis") return montarUma(tamanho, ativas[0])
  if (tamanho === "large" && ativas.length === 2 && (modelo === "cartoes" || modelo === "barras")) {
    const w = fundoWidget(10); topoClaude(w); w.addSpacer(8)
    ativas.forEach((c, i) => { if (i) w.addSpacer(8); cartaoRico(w, c) })
    return w
  }
  if (tamanho === "small" && ativas.length === 2 && modelo === "cartoes") return montarBarras("small")
  if (modelo === "aneis") return montarAneis(tamanho)
  if (modelo === "barras") return montarBarras(tamanho)
  if (modelo === "numeros") return montarNumeros(tamanho)
  if (modelo === "melhor") return montarMelhor(tamanho)
  return montarTelaInicial(tamanho)
}

// Tela bloqueada: o iOS pinta tudo num tom só, então 90% ou mais ganha ⚠︎ em vez de vermelho
const BRANCO = Color.white()
const alerta = d => d && d.pct >= 90 ? "⚠︎ " : ""
const curto = d => d ? `${alerta(d)}${d.pct}%` : "-"

// Retangular: todas as contas, uma linha cada ("Trabalho   9  61")
function montarRetangular() {
  // Tabela alinhada: nome | ses | sem (em %, sem o símbolo pra caber); 90%+ ganha triângulo de alerta
  const w = new ListWidget()
  w.setPadding(0 + EXTRA, 4 + EXTRA, 0 + EXTRA, 4 + EXTRA)
  const NOME = 92, SES = 26, SEM = 36
  const fonte = F.semiboldRoundedSystemFont(12)
  const num = F.boldRoundedSystemFont(13)
  const celula = (l, larg, d) => {
    const s = l.addStack(); s.size = new Size(larg, 0); s.centerAlignContent(); s.addSpacer()
    if (d && d.pct >= 90) {
      const sim = SFSymbol.named("exclamationmark.triangle.fill"); sim.applyFont(F.boldSystemFont(9))
      const im = s.addImage(sim.image); im.imageSize = new Size(10, 10); im.tintColor = BRANCO
      s.addSpacer(1)
    }
    texto(s, d ? String(d.pct) : "-", num, BRANCO)
  }
  const rotulo = (l, larg, t) => {
    const s = l.addStack(); s.size = new Size(larg, 0); s.addSpacer()
    texto(s, t, F.mediumSystemFont(9), BRANCO).textOpacity = 0.6
  }
  const topo = w.addStack(); topo.centerAlignContent()
  const n0 = topo.addStack(); n0.size = new Size(NOME, 0)
  texto(n0, "Claude %", F.boldSystemFont(9), BRANCO).textOpacity = 0.6; n0.addSpacer()
  rotulo(topo, SES, "ses"); rotulo(topo, SEM, "sem")
  for (const c of contas.slice(0, 4)) {
    const l = w.addStack(); l.centerAlignContent()
    const n = l.addStack(); n.size = new Size(NOME, 0)
    const t = texto(n, nomeCurto(c.nome), fonte, BRANCO); t.minimumScaleFactor = 0.6
    n.addSpacer()
    if (!c["5h"]) { const s = l.addStack(); s.size = new Size(SES + SEM, 0); s.addSpacer(); texto(s, "logar", F.systemFont(11), BRANCO); continue }
    celula(l, SES, c["5h"])
    celula(l, SEM, c.semana)
  }
  if (!contas.length) texto(w, dados.erro || "Nenhuma conta", F.systemFont(11), BRANCO)
  return w
}


// Redondo: anel da semana de UMA conta. Qual conta: no "Parâmetro" do widget (ex.: Trabalho); sem nada, a primeira
function montarRedondo() {
  const pr = presetDoParametro()
  const c = (pr && pr.contas && acharConta(pr.contas[0])) || acharConta(PARAM) || contas[0]
  const w = new ListWidget()
  if (!c || !c["5h"]) { const l = w.addStack(); l.addSpacer(); texto(l, dados.erro ? "sem rede" : "entrar", F.semiboldSystemFont(10), BRANCO); l.addSpacer(); return w }
  const tam = 64, ctx = new DrawContext()
  ctx.size = new Size(tam, tam); ctx.opaque = false; ctx.respectScreenScale = true
  const raio = tam / 2 - 4, centro = new Point(tam / 2, tam / 2)
  const arco = (frac, alfa) => {
    const path = new Path(), passos = Math.max(2, Math.round(60 * frac))
    for (let k = 0; k <= passos; k++) {
      const a = -Math.PI / 2 + 2 * Math.PI * frac * k / passos
      const pt = new Point(centro.x + raio * Math.cos(a), centro.y + raio * Math.sin(a))
      k ? path.addLine(pt) : path.move(pt)
    }
    ctx.addPath(path); ctx.setStrokeColor(new Color("#ffffff", alfa)); ctx.setLineWidth(6); ctx.strokePath()
  }
  arco(1, 0.25); arco(Math.min(1, c["5h"].pct / 100), 1)
  w.backgroundImage = ctx.getImage()
  // tudo centralizado: linha com espaço dos dois lados
  const meio = (t, f, op = 1) => { const l = w.addStack(); l.addSpacer(); const x = texto(l, t, f, BRANCO); x.textOpacity = op; x.minimumScaleFactor = 0.6; l.addSpacer() }
  w.addSpacer()
  meio(`${c["5h"].pct}${c["5h"].pct >= 90 ? "!" : ""}`, F.boldRoundedSystemFont(20))
  meio(c.nome.includes(" ") ? c.nome.split(" ").map(x => x[0]).join("").toUpperCase() : c.nome.slice(0, 5), F.semiboldSystemFont(9), 0.85)
  w.addSpacer()
  return w
}

// Linha (acima do relógio): semana de cada conta, curtinho
function montarLinha() {
  // Linha acima do relógio: UMA conta. Com "Claude ◯ conta" na lista Script, é essa; senão, a conta atual
  // (a sessão aberta mais recente: a janela de 5h que zera mais tarde começou por último). Cabe ~24 letras.
  const w = new ListWidget()
  const ativas = contas.filter(c => c["5h"])
  const abertas = ativas.filter(c => c["5h"].zera).sort((a, b) => new Date(b["5h"].zera) - new Date(a["5h"].zera))
  const c = (FIXO && FIXO.conta && acharConta(FIXO.conta)) || abertas[0] || ativas[0]
  if (!c) { texto(w, dados.erro ? "Claude: sem conexão" : "Claude: entre na conta", F.systemFont(12), BRANCO); return w }
  const d = c["5h"], nome = nomeCurto(c.nome, 9), icone = ["○", "◔", "◑", "◕", "●"][Math.min(4, Math.round(d.pct / 25))]
  const t = !d.zera ? `○ ${nome} livre` : `${icone} ${nome} ${d.pct}%${d.pct >= 90 ? "!" : ""} · ${hora(d.zera)}`
  texto(w, t, F.semiboldSystemFont(12), BRANCO)
  return w
}

function previsaoTexto(dado, tipo, r) {
  if (dado.pct >= 100) return `Liberado de novo em ${faltaTexto(r.falta)}`
  if (r.previsao <= 100) return `Nesse ritmo, chega a ~${r.previsao}% quando zerar`
  // Uso por milissegundo até agora, projetado até bater 100%
  const usado = r.passou * JANELA[tipo]
  const ate100 = (100 - dado.pct) / (dado.pct / usado)
  return `Nesse ritmo, acaba em ~${faltaTexto(ate100)} (antes de zerar)`
}

function metade(titulo, d, tipo) {
  // Sessão ou Semana: número, selo do ritmo, barra com risquinho, zera em, previsão
  const r = ritmo(d, tipo), parada = !d.zera && d.pct === 0
  const c = parada ? "#8e8d88" : COR_RITMO[r.estado], selo = parada ? "Livre" : NOME_RITMO[r.estado]
  const prev = !d.zera ? "Abre quando você usar" : d.pct >= 100 ? `Liberado em ${faltaTexto(r.falta)}`
    : r.previsao <= 100 ? `Deve chegar a ~${r.previsao}%` : `Acaba em ~${faltaTexto((100 - d.pct) / (d.pct / (r.passou * JANELA[tipo])))}`
  return `<div class="m"><div class="rot">${titulo}</div><div class="pct" style="color:${c}">${d.pct}<small>%</small></div>
  <div class="selo" style="color:${c};background:${c}22">${selo}</div>
  <div class="trilho"><div class="cheio" style="width:${Math.min(100, d.pct)}%;background:${c}"></div><div class="marca" style="left:${r.passou * 100}%"></div></div>
  <div class="li">${d.zera ? "Zera em " + faltaTexto(r.falta) : "Sem uso agora"}</div><div class="li fraco">${prev}</div></div>`
}

function painelHTML() {
  const lista = contas.filter(c => c["5h"])
  const ordem = [...lista].sort((a, b) => (a["5h"].pct >= 90) - (b["5h"].pct >= 90) || a.semana.pct - b.semana.pct)
  const m = ordem[0]
  const topo = m ? `<div class="use"><div><div class="k">USE AGORA</div><div class="n">${m.nome}</div></div>
    <div class="dir"><b style="color:${COR_RITMO[ritmo(m["5h"], "sessao").estado]}">${m["5h"].pct}%</b><span>sessão · semana ${m.semana.pct}%</span></div></div>` : ""
  const cartoes = dados.erro ? `<p class="fraco">${dados.erro}</p>` : contas.map(c => `<div class="card">
    <div class="cab"><b>${c.nome}</b><span>${(c.plano || "").toUpperCase()}</span>${c.ok === false ? '<span class="velho">dado antigo</span>' : ""}</div>
    ${c["5h"] ? `<div class="par">${metade("Sessão", c["5h"], "sessao")}${metade("Semana", c.semana, "semana")}</div>` : '<p class="fraco">Precisa logar de novo</p>'}</div>`).join("")
  return `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><style>
  *{box-sizing:border-box}body{margin:0;padding:20px 14px 40px;background:#000;color:#f5f4ef;font:15px -apple-system,system-ui}
  h1{font-size:30px;margin:8px 4px 2px}.sub{color:#8e8d88;font-size:12px;margin:0 4px 14px}
  .use{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(120deg,#3a2419,#1c1c1e);border:1px solid #d9775744;border-radius:18px;padding:14px 16px;margin-bottom:12px}
  .use .k{color:#d97757;font-size:11px;font-weight:700;letter-spacing:.04em}.use .n{font-size:22px;font-weight:700;margin-top:2px}
  .use .dir{text-align:right}.use .dir b{display:block;font:700 30px ui-rounded,-apple-system;line-height:1}.use .dir span{color:#8e8d88;font-size:11px}
  .card{background:#1c1c1e;border-radius:18px;padding:12px 14px 14px;margin-bottom:10px}
  .cab{display:flex;align-items:baseline;gap:8px;margin-bottom:10px}.cab b{font-size:17px}.cab span{font-size:10px;color:#8e8d88;font-weight:600}.velho{color:#e5484d!important}
  .par{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .rot{color:#8e8d88;font-size:12px;font-weight:600}.pct{font:700 34px ui-rounded,-apple-system;line-height:1.05}.pct small{font-size:18px}
  .selo{display:inline-block;font-size:10px;font-weight:600;padding:2px 8px;border-radius:99px;margin:4px 0 8px}
  .trilho{position:relative;height:7px;background:#3a3a3c;border-radius:99px;margin-bottom:7px}.cheio{height:100%;border-radius:99px}
  .marca{position:absolute;top:-3px;width:2px;height:13px;background:#fff;border-radius:1px;margin-left:-1px}
  .li{font-size:12px;margin-top:2px}.fraco{color:#8e8d88}</style>
  <h1>Uso do Claude</h1><div class="sub">Atualizado às ${hora(dados.atualizado)} · o risquinho branco marca o tempo que já passou</div>${topo}${cartoes}`
}

// Galeria de arrastar: roda ESTE script no simulador (sim.js, servido ) e mostra o widget de verdade
const URL_SIM = URL_DADOS.replace(/[^/]+\.json$/, "sim.js")
function galeriaHTML() {
  let fonte = ""
  try { const fm = FileManager.iCloud(); fonte = fm.readString(module.filename) } catch (e) { fonte = FileManager.local().readString(module.filename) }
  const seguro = x => JSON.stringify(x).replace(/<\//g, "<\\/")
  return `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><meta charset="utf-8">
<style>*{box-sizing:border-box}body{margin:0;background:#2c2c2e;color:#f5f4ef;font:15px -apple-system,system-ui;overflow-x:hidden}
h1{text-align:center;font-size:24px;margin:26px 0 4px}.sub{text-align:center;color:#98979a;font-size:14px;margin-bottom:16px}
.abas{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:0 12px 10px}.abas button{border:0;border-radius:99px;padding:7px 11px;background:#3a3a3c;color:#fff;font:600 14px -apple-system}.abas button.on{background:#fff;color:#000}
.trilho{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none}.trilho::-webkit-scrollbar{display:none}
.pag{flex:0 0 100vw;width:100vw;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:440px;padding:10px}
.pag .widget{box-shadow:0 10px 30px #0008}.nome{font:700 19px -apple-system;margin-top:22px}.par{color:#98979a;font-size:13px;margin-top:6px}.par b{color:#fff;background:#3a3a3c;padding:2px 8px;border-radius:6px}
.pontos{display:flex;gap:8px;justify-content:center;margin:8px 0 30px}.pontos i{width:8px;height:8px;border-radius:50%;background:#666}.pontos i.on{background:#fff}
.acc{background:rgba(255,255,255,.14)!important}</style>
<h1>Modelos do widget</h1><div class="sub">Arraste pro lado pra ver cada modelo</div>
<div class="abas" id="abas"></div><div class="trilho" id="trilho"></div><div class="pontos" id="pontos"></div>
${SIM_EMBUTIDO ? "<script>" + SIM_EMBUTIDO.replace(/<\//g, "<\\/") + "</script>" : `<script src="${URL_SIM}"></script>`}<script>
const FONTE = ${seguro(fonte)}, DADOS = ${seguro(dados)}
const MOD = ${seguro(MODELOS)}
const TAM = [["small","Pequeno"],["medium","Médio"],["large","Grande"],["lock","Tela bloqueada"]]
let tam = "medium"
async function desenha() {
  abas.innerHTML = TAM.map(([id, n]) => '<button class="' + (id === tam ? "on" : "") + '" onclick="tam=&quot;' + id + '&quot;;desenha()">' + n + '</button>').join("")
  trilho.innerHTML = ""
  const lista = tam === "lock" ? [["accessoryRectangular", "", "Retangular", "Uso do Claude"], ["accessoryCircular", "1", "Redondo", "Claude ◯ nome da conta"], ["accessoryInline", "", "Linha acima do relógio", "Uso do Claude"]]
    : MOD.map(([id, n]) => [tam, id, n, "Claude · " + n])
  for (const [fam, par, nome, dica] of lista) {
    const pag = document.createElement("div"); pag.className = "pag"
    try { pag.appendChild(await SIM.rodar(FONTE, DADOS, fam, par)) } catch (e) { pag.textContent = "Erro: " + e.message }
    pag.insertAdjacentHTML("beforeend", '<div class="nome">' + nome + '</div><div class="par">No widget, em Script: <b>' + dica + '</b></div>')
    trilho.appendChild(pag)
  }
  SIM.encolher(document.body); trilho.scrollLeft = 0; marca()
}
function marca() { const i = Math.round(trilho.scrollLeft / trilho.clientWidth); pontos.innerHTML = [...trilho.children].map((_, k) => '<i class="' + (k === i ? "on" : "") + '"></i>').join("") }
trilho.addEventListener("scroll", marca); desenha()
</script>`
}

// Escolher modelo e contas tocando; salva em Padrão, A, B ou C
async function configurarWidgets(modeloFixo) {
  // Escolha só tocando: o modelo e as contas que ele mostra. No widget, escolha o script "Claude · <modelo>".
  CFG = await lerConfig()
  const resumo = id => { const c = CFG["m:" + id]; return c && c.contas && c.contas.length ? c.contas.join(", ") : "todas as contas" }
  const m = new Alert(); m.title = "Configurar widgets"; m.message = "Qual modelo? Depois você marca as contas dele."
  MODELOS.forEach(([id, n]) => m.addAction(`${n}: ${resumo(id)}`)); m.addCancelAction("Cancelar")
  const im = modeloFixo ? MODELOS.findIndex(x => x[0] === modeloFixo) : await m.presentSheet(); if (im < 0) return
  const id = MODELOS[im][0], nomeMod = MODELOS[im][1]
  const todas = (dados.contas || []).map(c => c.nome), marcadas = new Set((CFG["m:" + id] || {}).contas || [])
  while (true) {
    const a = new Alert(); a.title = `${nomeMod}: quais contas?`; a.message = "Toque pra marcar ou desmarcar. Nenhuma marcada = todas."
    todas.forEach(n => a.addAction(`${marcadas.has(n) ? "✅" : "⬜️"}  ${n}`)); a.addAction("Pronto")
    const ia = await a.presentSheet()
    if (ia < 0 || ia === todas.length) break
    marcadas.has(todas[ia]) ? marcadas.delete(todas[ia]) : marcadas.add(todas[ia])
  }
  CFG["m:" + id] = { contas: todas.filter(n => marcadas.has(n)) }
  salvarConfig()
  const ok = new Alert(); ok.title = "Salvo"
  ok.message = `No widget, toque em Script e escolha "Claude · ${nomeMod}". O Parameter fica vazio.`
  ok.addAction("Ver como ficou"); ok.addCancelAction("Fechar")
  if (await ok.presentAlert() === 0) {
    const escolhidas = CFG["m:" + id].contas.map(acharConta).filter(Boolean); if (escolhidas.length) contas = escolhidas
    await montarModelo("medium", id).presentMedium()
  }
}

function textoCompleto() {
  if (dados.erro) return dados.erro
  return contas.map(c => !c["5h"] ? `${c.nome}: precisa logar de novo` :
    `${c.nome}${c.ok === false ? " (dado antigo)" : ""}\n5h: ${c["5h"].pct}% · zera ${hora(c["5h"].zera)}\nSemana: ${c.semana.pct}% · zera ${hora(c.semana.zera)}`
  ).join("\n\n") || "Nenhuma conta logada"
}

if (config.runsInWidget) {
  const fam = config.widgetFamily || "medium"
  CFG = await lerConfig()
  if (!fam.startsWith("accessory")) medidas(fam)
  if (!fam.startsWith("accessory") || fam === "accessoryRectangular" || fam === "accessoryInline") {
    const { escolhidas } = lerParametro()
    if (escolhidas.length) contas = escolhidas
  }
  const w = fam === "accessoryRectangular" ? montarRetangular()
    : fam === "accessoryCircular" ? montarRedondo()
    : fam === "accessoryInline" ? montarLinha()
    : montarModelo(fam, modeloDoParametro())
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000)
  w.url = URLScheme.forRunningScript() + "?painel=1" // tocar no widget abre o painel
  Script.setWidget(w)
} else if (config.runsInApp) {
  if (args.queryParameters?.painel) {
    // Veio de um toque no widget: abre o painel completo
    const wv = new WebView()
    await wv.loadHTML(painelHTML())
    await wv.present(true)
  } else {
    CFG = await lerConfig()
    const abrirPainel = async () => { const wv = new WebView(); await wv.loadHTML(painelHTML()); await wv.present(true) }
    const mostrar = async (w, tamanho) => tamanho === "small" ? w.presentSmall() : tamanho === "medium" ? w.presentMedium() : w.presentLarge()
    const TAMS = [["small", "Prévia: pequeno"], ["medium", "Prévia: médio"], ["large", "Prévia: grande"]]
    const menu = new Alert()
    if (FIXO && FIXO.modelo) {
      // Cópia de um modelo só: escolher as contas dele e ver nos 3 tamanhos
      const nomeMod = (MODELOS.find(x => x[0] === FIXO.modelo) || [, FIXO.modelo])[1]
      const escolhidas = ((CFG["m:" + FIXO.modelo] || {}).contas || []).map(acharConta).filter(Boolean)
      menu.title = `Claude · ${nomeMod}`
      menu.message = `Contas: ${escolhidas.length ? escolhidas.map(c => c.nome).join(", ") : "todas"}`
      for (const op of ["Escolher contas", ...TAMS.map(t => t[1]), "Painel completo"]) menu.addAction(op)
      menu.addCancelAction("Fechar")
      const e = await menu.presentSheet()
      if (e === 0) await configurarWidgets(FIXO.modelo)
      else if (e >= 1 && e <= 3) { if (escolhidas.length) contas = escolhidas; await mostrar(montarModelo(TAMS[e - 1][0], FIXO.modelo), TAMS[e - 1][0]) }
      else if (e === 4) await abrirPainel()
    } else if (FIXO && FIXO.conta) {
      // Cópia de uma conta (redondo da tela bloqueada): ver essa conta nos 3 tamanhos
      const c = acharConta(FIXO.conta)
      menu.title = `Claude ◯ ${FIXO.conta}`
      menu.message = "Use este script no redondo da tela bloqueada."
      for (const op of [...TAMS.map(t => t[1]), "Painel completo"]) menu.addAction(op)
      menu.addCancelAction("Fechar")
      const e = await menu.presentSheet()
      if (e >= 0 && e <= 2 && c) await mostrar(montarUma(TAMS[e][0], c), TAMS[e][0])
      else if (e === 3) await abrirPainel()
    } else {
      // Script principal: galeria primeiro, painel completo por último
      menu.title = "Uso do Claude"
      if (LOCAL) await criarCopias() // mantém as cópias da lista Script sempre com o código desta versão
      if (LOCAL && !contasK().length) { await mostrarComoUsar(); if (await adicionarConta()) return Script.complete() }
      const extras = LOCAL ? ["Como usar", "Contas"] : []
      for (const op of [...extras, "Galeria de modelos (arrastar)", "Configurar widgets (escolher tocando)", ...TAMS.map(t => t[1]), "Painel completo"]) menu.addAction(op)
      menu.addCancelAction("Fechar")
      let e = await menu.presentSheet()
      if (LOCAL && e === 0) { await mostrarComoUsar(); e = -1 }
      else if (LOCAL && e === 1) { await gerenciarContas(); e = -1 }
      else if (LOCAL && e > 1) e -= 2
      if (e === 0) { const wv = new WebView(); await wv.loadHTML(galeriaHTML()); await wv.present(true) }
      else if (e === 1) await configurarWidgets()
      else if (e === 5) await abrirPainel()
      else if (e >= 2) {
        const tamanho = TAMS[e - 2][0]
        const m = new Alert(); m.title = "Qual modelo?"
        for (const [, nome] of MODELOS) m.addAction(nome)
        m.addCancelAction("Voltar")
        const k = await m.presentSheet()
        if (k >= 0) {
          const escolhidas = ((CFG["m:" + MODELOS[k][0]] || {}).contas || []).map(acharConta).filter(Boolean)
          if (escolhidas.length) contas = escolhidas
          await mostrar(montarModelo(tamanho, MODELOS[k][0]), tamanho)
        }
      }
    }
  }
} else {
  Script.setShortcutOutput(textoCompleto())
}
Script.complete()
