// Instalador do Uso do Claude (widgets de uso do Claude pro Scriptable)
// Cole este código num script novo do Scriptable e toque em ▶. Pra atualizar depois, rode de novo.
const URL = "https://raw.githubusercontent.com/italomt/uso-claude-widget/main/Uso%20do%20Claude.js"
const codigo = await new Request(URL).loadString()
if (!codigo.includes("const MODO = \"local\"")) throw new Error("Não consegui baixar o script. Confira a internet e tente de novo.")
const fm = module.filename.includes("/Mobile Documents/") ? FileManager.iCloud() : FileManager.local()
const pasta = module.filename.replace(/\/[^/]+$/, "")
fm.writeString(fm.joinPath(pasta, "Uso do Claude.js"), codigo)
const a = new Alert()
a.title = "Pronto!"
a.message = "O script \"Uso do Claude\" foi instalado. Ao abrir, ele mostra o passo a passo e pede pra você entrar na sua conta do Claude."
a.addAction("Abrir agora")
a.addCancelAction("Depois")
if (await a.presentAlert() === 0) Safari.open("scriptable:///run/" + encodeURIComponent("Uso do Claude"))
Script.complete()
