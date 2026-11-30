// Uso do Claude: app de barra de menu do Mac com o uso (sessão de 5h e semana) de várias contas.
// Dois modos:
//  • local (padrão, versão pública): login de cada conta guardado no Chaveiro do Mac, consulta direto à Anthropic.
//  • servidor: se existir ~/.config/uso-claude/url.txt, lê um JSON pronto (o mesmo do widget do Scriptable).
// Montar com ./montar.sh
import SwiftUI
import AppKit
import CryptoKit
import Security
import ServiceManagement

// ───────── Dados ─────────
struct Janela: Decodable { let pct: Double; let zera: String? }
struct Conta: Decodable, Identifiable {
    var id: String { nome }
    let nome: String
    let plano: String?
    let h5: Janela
    let semana: Janela
    let ok: Bool?
    enum CodingKeys: String, CodingKey { case nome, plano, h5 = "5h", semana, ok }
}
struct Dados: Decodable { let atualizado: String; let contas: [Conta] }
// Gemini (Antigravity), só no modo servidor: arquivo "-gemini.json" ao lado do principal
struct GrupoG: Decodable, Identifiable { var id: String { nome }; let nome: String; let janela: String; let pct: Double; let zera: String?
    var j: Janela { Janela(pct: pct, zera: zera) }
    var dur: TimeInterval { janela == "5h" ? SESSAO : SEMANA } }
struct ContaG: Decodable, Identifiable { var id: String { nome }; let nome: String; let plano: String?; let grupos: [GrupoG]; let ok: Bool? }
struct DadosG: Decodable { let atualizado: String?; let contas: [ContaG] }
let CONTA_GEMINI = "Pessoal" // só no modo servidor

let isoFmt: ISO8601DateFormatter = {
    let f = ISO8601DateFormatter(); f.formatOptions = [.withInternetDateTime]; return f
}()
func lerData(_ s: String?) -> Date? {
    guard var s = s else { return nil }
    if let r = s.range(of: #"\.\d+"#, options: .regularExpression) { s.removeSubrange(r) }
    return isoFmt.date(from: s)
}

// ───────── Ritmo (mesma regra do widget) ─────────
let SESSAO: TimeInterval = 5 * 3600
let SEMANA: TimeInterval = 7 * 86400
enum Estado { case abaixo, no, acima, perto, cheio
    var nome: String {
        switch self {
        case .abaixo: return "Abaixo do ritmo"
        case .no: return "No ritmo"
        case .acima: return "Acima do ritmo"
        case .perto: return "Quase no limite"
        case .cheio: return "Limite atingido"
        }
    }
    var ns: NSColor {
        switch self {
        case .abaixo: return NSColor(srgbRed: 0x46/255, green: 0xc4/255, blue: 0x6a/255, alpha: 1)
        case .no: return NSColor(srgbRed: 0x3d/255, green: 0x8e/255, blue: 0xf0/255, alpha: 1)
        case .acima: return NSColor(srgbRed: 0xf0/255, green: 0xa2/255, blue: 0x3b/255, alpha: 1)
        case .perto, .cheio: return NSColor(srgbRed: 0xe5/255, green: 0x48/255, blue: 0x4d/255, alpha: 1)
        }
    }
    var cor: Color { Color(nsColor: ns) }
}
struct Ritmo { let passou: Double; let estado: Estado; let falta: TimeInterval?; let aberta: Bool }
func ritmo(_ j: Janela, _ dur: TimeInterval, _ agora: Date) -> Ritmo {
    let zera = lerData(j.zera)
    let falta = zera.map { max(0, $0.timeIntervalSince(agora)) } ?? dur
    let passou = min(1, max(0.02, 1 - falta / dur))
    let previsao = j.pct / passou
    var e = Estado.abaixo
    if j.pct >= 100 { e = .cheio }
    else if j.pct >= 90 { e = .perto }
    else if previsao > 100 { e = .acima }
    else if previsao >= 80 { e = .no }
    return Ritmo(passou: passou, estado: e, falta: zera == nil ? nil : falta, aberta: zera != nil)
}
func faltaTexto(_ s: TimeInterval) -> String {
    let m = max(0, Int((s / 60).rounded())), d = m / 1440, h = (m % 1440) / 60
    if d > 0 { return "\(d)d \(h)h" }
    if h > 0 { return "\(h)h \(m % 60)min" }
    return "\(m)min"
}

// ───────── Modo local: login no Chaveiro, consulta direto à Anthropic ─────────
// Mesmo caminho do widget do Scriptable (e do Claude Code). Não é oficial pra apps de terceiros.
enum OAuth {
    static let cliente = "9d1c250a-e61b-44d9-88ed-5944d1962f5e"
    static let autorizar = "https://claude.com/cai/oauth/authorize"
    static let token = URL(string: "https://platform.claude.com/v1/oauth/token")!
    static let voltar = "https://platform.claude.com/oauth/code/callback"
    static let escopo = "org:create_api_key user:profile user:inference user:sessions:claude_code user:mcp_servers user:file_upload user:plugins user:privacy_consents:write org:desktop_config"
    static let uso = URL(string: "https://api.anthropic.com/api/oauth/usage")!
    static let perfil = URL(string: "https://api.anthropic.com/api/oauth/profile")!
}
struct ContaLocal: Codable { var nome: String; var email: String; var plano: String; var acesso: String; var renovar: String; var expira: Double }
struct LoginPendente { let verificador: String; let estado: String }
struct ErroHTTP: Error { let status: Int }

enum Chaveiro {
    static let base: [String: Any] = [kSecClass as String: kSecClassGenericPassword,
                                      kSecAttrService as String: "uso-claude-mac", kSecAttrAccount as String: "contas"]
    static func ler() -> [ContaLocal] {
        var q = base; q[kSecReturnData as String] = true; q[kSecMatchLimit as String] = kSecMatchLimitOne
        var r: AnyObject?
        guard SecItemCopyMatching(q as CFDictionary, &r) == errSecSuccess, let d = r as? Data else { return [] }
        return (try? JSONDecoder().decode([ContaLocal].self, from: d)) ?? []
    }
    static func gravar(_ l: [ContaLocal]) {
        guard let d = try? JSONEncoder().encode(l) else { return }
        if SecItemUpdate(base as CFDictionary, [kSecValueData as String: d] as CFDictionary) == errSecItemNotFound {
            var a = base; a[kSecValueData as String] = d; SecItemAdd(a as CFDictionary, nil)
        }
    }
}

func pedir(_ url: URL, _ metodo: String, corpo: [String: String]? = nil, token: String? = nil) async throws -> [String: Any] {
    var r = URLRequest(url: url); r.httpMethod = metodo; r.timeoutInterval = 20
    r.setValue("application/json", forHTTPHeaderField: "Content-Type")
    if let t = token { r.setValue("Bearer \(t)", forHTTPHeaderField: "Authorization"); r.setValue("oauth-2025-04-20", forHTTPHeaderField: "anthropic-beta") }
    if let c = corpo { r.httpBody = try JSONSerialization.data(withJSONObject: c) }
    let (d, resp) = try await URLSession.shared.data(for: r)
    let st = (resp as? HTTPURLResponse)?.statusCode ?? 0
    guard (200..<300).contains(st) else { throw ErroHTTP(status: st) }
    return ((try? JSONSerialization.jsonObject(with: d)) as? [String: Any]) ?? [:]
}
func b64url(_ d: Data) -> String {
    d.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
}
func aleatorio() -> String {
    var b = [UInt8](repeating: 0, count: 32); _ = SecRandomCopyBytes(kSecRandomDefault, b.count, &b); return b64url(Data(b))
}

// Dados inventados pras imagens do README (abrir com --demo)
let DEMO = CommandLine.arguments.contains("--demo")
func dadosDemo() -> Dados {
    let f = { (h: Double) in isoFmt.string(from: Date().addingTimeInterval(h * 3600)) }
    return Dados(atualizado: isoFmt.string(from: Date()), contas: [
        Conta(nome: "Trabalho", plano: "team", h5: Janela(pct: 42, zera: f(3.2)), semana: Janela(pct: 61, zera: f(50)), ok: true),
        Conta(nome: "Pessoal", plano: "max", h5: Janela(pct: 0, zera: nil), semana: Janela(pct: 18, zera: f(120)), ok: true),
        Conta(nome: "Freela", plano: "pro", h5: Janela(pct: 93, zera: f(1.1)), semana: Janela(pct: 77, zera: f(30)), ok: true)])
}

// ───────── Loja ─────────
@MainActor final class Loja: ObservableObject {
    @Published var dados: Dados?
    @Published var gemini: ContaG?
    @Published var erro: String?
    @Published var carregando = false
    @Published var agora = Date()
    // Conta escolhida pra barra de menu (nil = automático: a mais cheia). Fica guardada no Mac.
    @Published var fixa: String? = UserDefaults.standard.string(forKey: "fixa") {
        didSet { UserDefaults.standard.set(fixa, forKey: "fixa"); aoMudar?() }
    }
    @Published var sobre: String?
    func alternarFixa(_ nome: String) { fixa = (fixa == nome) ? nil : nome }
    var aoMudar: (() -> Void)?

    // Modo local: login em andamento (a pessoa cola o código que o Claude mostra)
    @Published var login: LoginPendente? { didSet { aoMudar?() } }
    @Published var codigoColado = ""
    @Published var nomeNovo = ""
    @Published var msgLogin: String? { didSet { aoMudar?() } }
    var ultimaLocal: Date?
    var modoLocal: Bool { url == nil }

    let url: URL? = DEMO || CommandLine.arguments.contains("--local") ? nil : {
        let p = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent(".config/uso-claude/url.txt")
        guard let s = try? String(contentsOf: p, encoding: .utf8) else { return nil }
        return URL(string: s.trimmingCharacters(in: .whitespacesAndNewlines))
    }()

    // Botão ↻: pede leitura nova ao servidor (POST /uso/atualizar/<segredo>) e depois busca
    func lerAgora() async {
        if modoLocal { await carregarLocal(forcar: true); return }
        guard let url = url, !carregando else { return }
        carregando = true
        let segredo = url.deletingPathExtension().lastPathComponent
        if let u = URL(string: "atualizar/\(segredo)", relativeTo: url.deletingLastPathComponent()) {
            var req = URLRequest(url: u); req.httpMethod = "POST"; req.timeoutInterval = 120
            _ = try? await URLSession.shared.data(for: req)
        }
        carregando = false
        await carregar()
    }

    func carregar() async {
        guard let url = url else { await carregarLocal(forcar: false); return }
        if carregando { return }
        carregando = true
        var req = URLRequest(url: url)
        req.cachePolicy = .reloadIgnoringLocalCacheData
        req.timeoutInterval = 15
        do {
            let (d, _) = try await URLSession.shared.data(for: req)
            dados = try JSONDecoder().decode(Dados.self, from: d)
            erro = nil
            if let ug = URL(string: url.absoluteString.replacingOccurrences(of: ".json", with: "-gemini.json")) {
                var rg = URLRequest(url: ug); rg.cachePolicy = .reloadIgnoringLocalCacheData; rg.timeoutInterval = 15
                if let (dg, _) = try? await URLSession.shared.data(for: rg),
                   let g = try? JSONDecoder().decode(DadosG.self, from: dg) {
                    gemini = g.contas.first { $0.nome == CONTA_GEMINI }
                }
            }
        } catch {
            erro = "Sem resposta do servidor"
        }
        carregando = false
        agora = Date()
        aoMudar?()
    }

    // Lê o uso de cada conta, no máximo a cada 5 min (o ↻ força).
    func carregarLocal(forcar: Bool) async {
        if DEMO { dados = dadosDemo(); agora = Date(); aoMudar?(); return }
        if carregando { return }
        if !forcar, let u = ultimaLocal, Date().timeIntervalSince(u) < 300 { agora = Date(); aoMudar?(); return }
        carregando = true
        var todas = Chaveiro.ler(), saida: [Conta] = []
        for i in todas.indices {
            do {
                var tok = try await tokenValido(i, &todas)
                var u: [String: Any]
                do { u = try await pedir(OAuth.uso, "GET", token: tok) }
                catch let e as ErroHTTP where e.status == 401 {
                    todas[i].expira = 0; tok = try await tokenValido(i, &todas); u = try await pedir(OAuth.uso, "GET", token: tok)
                }
                func j(_ k: String) -> Janela {
                    let o = u[k] as? [String: Any]
                    return Janela(pct: ((o?["utilization"] as? Double) ?? 0).rounded(), zera: o?["resets_at"] as? String)
                }
                saida.append(Conta(nome: todas[i].nome, plano: todas[i].plano, h5: j("five_hour"), semana: j("seven_day"), ok: true))
            } catch {
                let velho = dados?.contas.first { $0.nome == todas[i].nome }
                saida.append(Conta(nome: todas[i].nome, plano: todas[i].plano, h5: velho?.h5 ?? Janela(pct: 0, zera: nil),
                                   semana: velho?.semana ?? Janela(pct: 0, zera: nil), ok: false))
            }
        }
        dados = Dados(atualizado: isoFmt.string(from: Date()), contas: saida)
        erro = saida.contains { $0.ok == false } ? "Alguma conta não respondeu. Se continuar, remova e entre de novo." : nil
        ultimaLocal = Date()
        carregando = false
        agora = Date()
        aoMudar?()
    }

    // Renova o acesso se faltar pouco. O Claude troca a chave de renovação a cada uso: grava na hora.
    func tokenValido(_ i: Int, _ todas: inout [ContaLocal]) async throws -> String {
        if todas[i].expira - Date().timeIntervalSince1970 > 300 { return todas[i].acesso }
        let r = try await pedir(OAuth.token, "POST", corpo: ["grant_type": "refresh_token", "refresh_token": todas[i].renovar, "client_id": OAuth.cliente])
        guard let a = r["access_token"] as? String else { throw ErroHTTP(status: 0) }
        todas[i].acesso = a
        if let n = r["refresh_token"] as? String { todas[i].renovar = n }
        todas[i].expira = Date().timeIntervalSince1970 + ((r["expires_in"] as? Double) ?? 3600)
        Chaveiro.gravar(todas)
        return a
    }

    func comecarLogin() {
        let v = aleatorio(), e = aleatorio()
        let desafio = b64url(Data(SHA256.hash(data: Data(v.utf8))))
        var c = URLComponents(string: OAuth.autorizar)!
        c.queryItems = [.init(name: "code", value: "true"), .init(name: "client_id", value: OAuth.cliente),
                        .init(name: "response_type", value: "code"), .init(name: "redirect_uri", value: OAuth.voltar),
                        .init(name: "scope", value: OAuth.escopo), .init(name: "code_challenge", value: desafio),
                        .init(name: "code_challenge_method", value: "S256"), .init(name: "state", value: e)]
        codigoColado = ""; nomeNovo = ""; msgLogin = nil
        login = LoginPendente(verificador: v, estado: e)
        if let u = c.url { NSWorkspace.shared.open(u) }
    }

    func terminarLogin() async {
        guard let l = login else { return }
        let partes = codigoColado.trimmingCharacters(in: .whitespacesAndNewlines).split(separator: "#", maxSplits: 1).map(String.init)
        guard let codigo = partes.first, !codigo.isEmpty else { msgLogin = "Cole o código que apareceu depois de Autorizar."; return }
        if partes.count > 1 && partes[1] != l.estado { msgLogin = "Esse código é de outro login. Clique em Entrar de novo."; return }
        let r: [String: Any]
        do {
            r = try await pedir(OAuth.token, "POST", corpo: ["grant_type": "authorization_code", "code": codigo, "redirect_uri": OAuth.voltar,
                                                            "client_id": OAuth.cliente, "code_verifier": l.verificador, "state": l.estado])
        } catch { msgLogin = "Não deu certo. O código vale poucos minutos: clique em Entrar de novo."; return }
        guard let acesso = r["access_token"] as? String, let renovar = r["refresh_token"] as? String else { msgLogin = "Resposta estranha do Claude. Tente de novo."; return }
        var email = "", plano = ""
        if let p = try? await pedir(OAuth.perfil, "GET", token: acesso) {
            let conta = p["account"] as? [String: Any] ?? [:], org = p["organization"] as? [String: Any] ?? [:]
            email = conta["email"] as? String ?? ""
            let tipo = (org["organization_type"] as? String ?? "").lowercased()
            plano = (conta["has_claude_max"] as? Bool ?? false) ? "max" : tipo.contains("team") ? "team"
                  : tipo.contains("enterprise") ? "enterprise" : (conta["has_claude_pro"] as? Bool ?? false) ? "pro" : ""
        }
        let sugerido = email.isEmpty ? "Minha conta" : String(email.split(separator: "@")[0])
        let nome = String((nomeNovo.trimmingCharacters(in: .whitespaces).isEmpty ? sugerido : nomeNovo.trimmingCharacters(in: .whitespaces)).prefix(24))
        var todas = Chaveiro.ler().filter { email.isEmpty || $0.email != email }
        todas.append(ContaLocal(nome: nome, email: email, plano: plano, acesso: acesso, renovar: renovar,
                                expira: Date().timeIntervalSince1970 + ((r["expires_in"] as? Double) ?? 3600)))
        Chaveiro.gravar(todas)
        login = nil; codigoColado = ""; nomeNovo = ""; msgLogin = nil
        await carregarLocal(forcar: true)
    }

    func removerConta(_ nome: String) {
        Chaveiro.gravar(Chaveiro.ler().filter { $0.nome != nome })
        if fixa == nome { fixa = nil }
        Task { await carregarLocal(forcar: true) }
    }
}

// ───────── Telas ─────────
let COL: CGFloat = 54
let LARGURA: CGFloat = 300

struct Barra: View {
    let pct: Double, marca: Double, cor: Color
    var altura: CGFloat = 6
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(Color.primary.opacity(0.12))
                if pct > 0 { Capsule().fill(cor).frame(width: max(altura, g.size.width * min(pct, 100) / 100)) }
                Rectangle().fill(Color.primary.opacity(0.85)).frame(width: altura > 4 ? 2 : 1.5)
                    .offset(x: min(g.size.width - 2, max(0, g.size.width * marca - 1)))
            }
        }
        .frame(height: altura)
    }
}

// Uma janela (5h ou semana): número + barrinha; o "zera em" fica no passar do mouse
struct Celula: View {
    let j: Janela?, dur: TimeInterval, agora: Date
    var body: some View {
        if let j = j {
            let r = ritmo(j, dur, agora)
            let parada = !r.aberta && j.pct == 0
            VStack(alignment: .trailing, spacing: 3) {
                Text("\(Int(j.pct))%").font(.system(size: 12, weight: .semibold)).monospacedDigit()
                    .foregroundStyle(parada ? Color.secondary : Color.primary)
                Barra(pct: j.pct, marca: r.passou, cor: r.estado.cor, altura: 4)
            }
            .frame(width: COL)
            .help(r.falta.map { "\(r.estado.nome) · zera em \(faltaTexto($0))" } ?? "Sem sessão aberta")
        } else {
            Text("–").font(.system(size: 12)).foregroundStyle(.tertiary).frame(width: COL, alignment: .trailing)
        }
    }
}

struct Linha: View {
    let nome: String, h5: Janela?, semana: Janela?, ok: Bool?, agora: Date
    var fixa = false
    var aoTocar: () -> Void = {}
    var sobre = false
    var aoPassar: (Bool) -> Void = { _ in }
    var body: some View {
        HStack(spacing: 10) {
            HStack(spacing: 6) {
                // caixinha: marcada = esta conta aparece na barra de menu
                Image(systemName: fixa ? "checkmark.square.fill" : "square")
                    .font(.system(size: 12))
                    .foregroundStyle(fixa ? Color(nsColor: NSColor(srgbRed: 0xd9/255, green: 0x77/255, blue: 0x57/255, alpha: 1))
                                          : Color.secondary.opacity(sobre ? 1 : 0.6))
                Text(nome).font(.system(size: 12)).lineLimit(1)
                    .foregroundStyle(ok == false ? Color.secondary : Color.primary)
            }
            Spacer(minLength: 0)
            Celula(j: h5, dur: SESSAO, agora: agora)
            Celula(j: semana, dur: SEMANA, agora: agora)
        }
        .padding(.vertical, 2).padding(.horizontal, 4).padding(.horizontal, -4)
        .background(RoundedRectangle(cornerRadius: 6).fill(Color.primary.opacity(sobre ? 0.07 : 0)))
        .contentShape(Rectangle())
        .onHover(perform: aoPassar)
        .onTapGesture(perform: aoTocar)
        .help(fixa ? "Desmarcar: a barra volta a mostrar a conta mais cheia" : "Marcar: esta conta aparece na barra")
    }
}

struct LinhaUso: View {
    let titulo: String, j: Janela, dur: TimeInterval, agora: Date
    var body: some View {
        let r = ritmo(j, dur, agora)
        if !r.aberta && j.pct == 0 {
            HStack(alignment: .firstTextBaseline) {
                Text(titulo).font(.system(size: 11)).foregroundStyle(.secondary)
                Text("· sem sessão aberta").font(.system(size: 10)).foregroundStyle(.tertiary)
                Spacer()
                Text("0%").font(.system(size: 13, weight: .semibold)).monospacedDigit().foregroundStyle(.secondary)
            }
        } else {
        VStack(alignment: .leading, spacing: 3) {
            HStack(alignment: .firstTextBaseline) {
                Text(titulo).font(.system(size: 11)).foregroundStyle(.secondary)
                Spacer()
                Text("\(Int(j.pct))%").font(.system(size: 15, weight: .semibold)).monospacedDigit()
            }
            Barra(pct: j.pct, marca: r.passou, cor: r.estado.cor)
            HStack {
                if r.aberta || j.pct > 0 { Text(r.estado.nome).foregroundStyle(r.estado.cor) }
                Spacer()
                if let f = r.falta { Text("zera em \(faltaTexto(f))") } else { Text("sem sessão aberta") }
            }
            .font(.system(size: 10))
            .foregroundStyle(.secondary)
        }
        }
    }
}

struct Cabeca: View {
    let nome: String, plano: String?, ok: Bool?, extra: String?
    var body: some View {
        HStack(spacing: 6) {
            Text(nome).font(.system(size: 13, weight: .semibold))
            if let p = plano {
                Text(p.capitalized).font(.system(size: 10, weight: .medium))
                    .padding(.horizontal, 6).padding(.vertical, 1)
                    .background(Capsule().fill(Color.primary.opacity(0.1)))
                    .foregroundStyle(.secondary)
            }
            if let e = extra { Text(e).font(.system(size: 10)).foregroundStyle(.tertiary).lineLimit(1) }
            Spacer()
            if ok == false {
                Text("sem leitura").font(.system(size: 10)).foregroundStyle(Estado.perto.cor)
            }
        }
    }
}

struct CartaoGemini: View {
    let conta: ContaG, agora: Date
    var body: some View {
        VStack(alignment: .leading, spacing: 7) {
            Cabeca(nome: "Gemini", plano: conta.plano, ok: conta.ok, extra: nil)
            ForEach(conta.grupos.filter { $0.nome.hasPrefix("Gemini") }) { g in
                LinhaUso(titulo: g.janela == "5h" ? "Sessão (5h)" : "Semana", j: g.j, dur: g.dur, agora: agora)
            }
        }
        .padding(10)
        .background(RoundedRectangle(cornerRadius: 10).fill(Color.blue.opacity(0.08)))
    }
}

struct CartaoConta: View {
    let conta: Conta, agora: Date
    var body: some View {
        VStack(alignment: .leading, spacing: 7) {
            Cabeca(nome: conta.nome, plano: conta.plano, ok: conta.ok, extra: nil)
            LinhaUso(titulo: "Sessão (5h)", j: conta.h5, dur: SESSAO, agora: agora)
            LinhaUso(titulo: "Semana", j: conta.semana, dur: SEMANA, agora: agora)
        }
        .padding(10)
        .background(RoundedRectangle(cornerRadius: 10).fill(Color.primary.opacity(0.05)))
    }
}

// Conteúdo inteiro: resumo em cima, cartões embaixo. O Painel põe isso numa rolagem
// quando passa da altura da tela (o AppDelegate mede o Conteudo e limita o tamanho).
struct Conteudo: View {
    @ObservedObject var loja: Loja
    var rodape: String {
        guard let d = loja.dados, let t = lerData(d.atualizado) else { return "" }
        let m = Int(loja.agora.timeIntervalSince(t) / 60)
        let f = DateFormatter(); f.dateFormat = "HH:mm"
        let fonte = loja.modoLocal ? "Lido" : "Servidor leu"
        let lido = m < 1 ? "\(fonte) agora" : "\(fonte) há \(faltaTexto(Double(m) * 60))"
        return "\(lido) · buscado às \(f.string(from: loja.agora))"
    }
    var geminiH5: Janela? { loja.gemini?.grupos.first { $0.nome.hasPrefix("Gemini") && $0.janela == "5h" }?.j }
    var geminiSem: Janela? { loja.gemini?.grupos.first { $0.nome.hasPrefix("Gemini") && $0.janela != "5h" }?.j }
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text("Uso do Claude").font(.system(size: 14, weight: .bold))
                Spacer()
                Button { Task { await loja.lerAgora() } } label: {
                    if loja.carregando { ProgressView().controlSize(.small) }
                    else { Image(systemName: "arrow.clockwise") }
                }
                .buttonStyle(.borderless).disabled(loja.carregando).help(loja.modoLocal ? "Ler de novo" : "Pedir leitura nova ao servidor")
            }
            if let e = loja.erro { Text(e).font(.system(size: 11)).foregroundStyle(Estado.acima.cor) }
            if let d = loja.dados, !d.contas.isEmpty {
                // Resumo: uma linha por conta
                VStack(alignment: .leading, spacing: 8) {
                    HStack(spacing: 10) {
                        Text("Resumo").font(.system(size: 10, weight: .semibold))
                        Spacer()
                        Text("5h").frame(width: COL, alignment: .trailing)
                        Text("Semana").frame(width: COL, alignment: .trailing)
                    }
                    .font(.system(size: 10)).foregroundStyle(.secondary)
                    ForEach(d.contas) { c in Linha(nome: c.nome, h5: c.h5, semana: c.semana, ok: c.ok, agora: loja.agora,
                                                    fixa: loja.fixa == c.nome, aoTocar: { loja.alternarFixa(c.nome) },
                                                    sobre: loja.sobre == c.nome, aoPassar: { loja.sobre = $0 ? c.nome : nil }) }
                    if let g = loja.gemini {
                        Linha(nome: "Gemini", h5: geminiH5, semana: geminiSem, ok: g.ok, agora: loja.agora,
                              fixa: loja.fixa == "Gemini", aoTocar: { loja.alternarFixa("Gemini") },
                              sobre: loja.sobre == "Gemini", aoPassar: { loja.sobre = $0 ? "Gemini" : nil })
                    }
                    Text(loja.fixa == nil ? "Nenhuma marcada: a barra mostra a mais cheia" : "A conta marcada aparece na barra")
                        .font(.system(size: 9)).foregroundStyle(.tertiary).lineLimit(1)
                }
                .padding(10)
                .background(RoundedRectangle(cornerRadius: 10).fill(Color.primary.opacity(0.05)))
                // Detalhe: os cartões
                ForEach(d.contas) { c in
                    CartaoConta(conta: c, agora: loja.agora)
                        .contextMenu { if loja.modoLocal { Button("Remover \(c.nome)") { loja.removerConta(c.nome) } } }
                }
                if let g = loja.gemini { CartaoGemini(conta: g, agora: loja.agora) }
            } else if loja.erro == nil && !loja.modoLocal {
                ProgressView().frame(maxWidth: .infinity)
            }
            if loja.modoLocal { AreaLogin(loja: loja) }
            HStack {
                Text(rodape).font(.system(size: 10)).foregroundStyle(.secondary)
                Spacer()
                Button("Sair") { NSApp.terminate(nil) }.buttonStyle(.borderless).font(.system(size: 10))
            }
        }
        .padding(14)
        .frame(width: LARGURA)
    }
}

// Modo local: adicionar conta (abre o login do Claude no navegador e a pessoa cola o código)
struct AreaLogin: View {
    @ObservedObject var loja: Loja
    var body: some View {
        if loja.login != nil {
            VStack(alignment: .leading, spacing: 7) {
                Text("Entrar numa conta").font(.system(size: 12, weight: .semibold))
                Text("No navegador, entre na conta, clique em Autorizar e copie o código. Depois cole aqui:")
                    .font(.system(size: 11)).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
                TextField("código", text: $loja.codigoColado).textFieldStyle(.roundedBorder).font(.system(size: 11))
                TextField("nome curto (opcional, ex.: Trabalho)", text: $loja.nomeNovo).textFieldStyle(.roundedBorder).font(.system(size: 11))
                if let m = loja.msgLogin { Text(m).font(.system(size: 10)).foregroundStyle(Estado.acima.cor).fixedSize(horizontal: false, vertical: true) }
                HStack {
                    Button("Cancelar") { loja.login = nil }.buttonStyle(.borderless).font(.system(size: 11))
                    Spacer()
                    Button("Abrir o login de novo") { loja.comecarLogin() }.buttonStyle(.borderless).font(.system(size: 11))
                    Button("Entrar") { Task { await loja.terminarLogin() } }.keyboardShortcut(.defaultAction).font(.system(size: 11))
                }
            }
            .padding(10)
            .background(RoundedRectangle(cornerRadius: 10).fill(Color.primary.opacity(0.05)))
        } else {
            VStack(alignment: .leading, spacing: 4) {
                if (loja.dados?.contas ?? []).isEmpty {
                    Text("Veja aqui quanto você já usou do Claude em cada conta: a sessão de 5 horas e a semana.")
                        .font(.system(size: 11)).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
                }
                Button { loja.comecarLogin() } label: { Label("Adicionar conta", systemImage: "plus") }
                    .buttonStyle(.borderless).font(.system(size: 11))
                if !(loja.dados?.contas ?? []).isEmpty {
                    Text("Botão direito num cartão pra remover a conta.").font(.system(size: 9)).foregroundStyle(.tertiary)
                }
                Toggle("Abrir junto com o Mac", isOn: Binding(
                    get: { SMAppService.mainApp.status == .enabled },
                    set: { liga in
                        if liga { try? SMAppService.mainApp.register() } else { try? SMAppService.mainApp.unregister() }
                        loja.objectWillChange.send()
                    }))
                    .toggleStyle(.checkbox).font(.system(size: 11))
            }
        }
    }
}

struct Painel: View {
    @ObservedObject var loja: Loja
    var body: some View {
        ScrollView(.vertical, showsIndicators: false) { Conteudo(loja: loja) }
            .background(Color(red: 0x1a/255, green: 0x1a/255, blue: 0x19/255))
            .environment(\.colorScheme, .dark)
    }
}

// ───────── Barra de menu ─────────
@MainActor final class AppDelegate: NSObject, NSApplicationDelegate {
    var item: NSStatusItem!
    let pop = NSPopover()
    let loja = Loja()
    var timer: Timer?

    func applicationDidFinishLaunching(_ n: Notification) {
        item = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        item.button?.target = self
        item.button?.action = #selector(alternar)
        pop.behavior = .transient
        pop.appearance = NSAppearance(named: .darkAqua)
        let host = NSHostingController(rootView: Painel(loja: loja))
        host.sizingOptions = []
        pop.contentViewController = host
        pop.animates = false
        ajustarTamanho()
        loja.aoMudar = { [weak self] in self?.atualizarBarra(); self?.ajustarTamanho() }
        atualizarBarra()
        Task { await loja.carregar() }
        timer = Timer.scheduledTimer(withTimeInterval: 60, repeats: true) { [weak self] _ in
            Task { @MainActor in await self?.loja.carregar() }
        }
    }

    // O painel muda de altura quando os dados chegam: medir e reancorar embaixo do ícone
    func ajustarTamanho() {
        let medidor = NSHostingController(rootView: Conteudo(loja: loja))
        let alto = medidor.sizeThatFits(in: NSSize(width: LARGURA, height: 5000)).height
        let tela = (item.button?.window?.screen ?? NSScreen.main)?.visibleFrame.height ?? 800
        let t = NSSize(width: LARGURA, height: min(alto, tela - 30))
        if t != pop.contentSize {
            pop.contentSize = t
            if pop.isShown, let b = item.button { pop.show(relativeTo: b.bounds, of: b, preferredEdge: .minY) }
        }
    }

    @objc func alternar() {
        guard let b = item.button else { return }
        if pop.isShown { pop.performClose(nil); return }
        if loja.login != nil, loja.codigoColado.isEmpty,
           let c = NSPasteboard.general.string(forType: .string), c.contains("#"), c.count < 300 {
            loja.codigoColado = c.trimmingCharacters(in: .whitespacesAndNewlines)
        }
        Task { await loja.carregar() }
        pop.show(relativeTo: b.bounds, of: b, preferredEdge: .minY)
        NSApp.activate(ignoringOtherApps: true)
    }

    // Na barra: o maior número entre as contas, com a bolinha na cor do ritmo
    func atualizarBarra() {
        guard let b = item.button else { return }
        let fonte = NSFont.monospacedDigitSystemFont(ofSize: 13, weight: .medium)
        let s = NSMutableAttributedString()
        var pior: (pct: Double, estado: Estado, nome: String)?
        let curto: [String: String] = [:]
        // conta marcada que sumiu (removida, renomeada) = volta ao automático
        let existe = (loja.dados?.contas ?? []).contains { $0.nome == loja.fixa } || (loja.fixa == "Gemini" && loja.gemini != nil)
        let f = existe ? loja.fixa : nil
        for c in loja.dados?.contas ?? [] where c.ok != false && (f == nil || f == c.nome) {
            for (j, dur) in [(c.h5, SESSAO), (c.semana, SEMANA)] where j.pct > (pior?.pct ?? -1) {
                pior = (j.pct, ritmo(j, dur, Date()).estado, curto[c.nome] ?? c.nome)
            }
        }
        for g in (loja.gemini?.grupos ?? []) where (f == nil || f == "Gemini") && g.nome.hasPrefix("Gemini") && g.pct > (pior?.pct ?? -1) {
            pior = (g.pct, ritmo(g.j, g.dur, Date()).estado, "Gemini")
        }
        if let p = pior {
            s.append(NSAttributedString(string: "● ", attributes: [.foregroundColor: p.estado.ns, .font: NSFont.systemFont(ofSize: 10), .baselineOffset: 1]))
            s.append(NSAttributedString(string: "\(Int(p.pct))%", attributes: [.font: fonte]))
        } else {
            s.append(NSAttributedString(string: "Claude –", attributes: [.font: fonte]))
        }
        b.attributedTitle = s
        b.toolTip = f.map { "Uso do Claude · \($0)" } ?? "Uso do Claude · conta mais cheia"
    }
}

@main enum UsoClaude {
    @MainActor static func main() {
        let app = NSApplication.shared
        let d = AppDelegate()
        app.delegate = d
        app.setActivationPolicy(.accessory)
        app.run()
    }
}
