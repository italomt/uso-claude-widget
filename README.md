# Uso do Claude · widget pro iPhone

Veja quanto você já usou do Claude em **todas as suas contas**, direto na tela do iPhone ou do iPad: a **sessão de 5 horas** em destaque e a **semana** logo depois, com o ritmo e a hora em que cada uma zera.

Funciona no app gratuito [Scriptable](https://apps.apple.com/app/scriptable/id1405459188). Não precisa de computador nem de servidor: o login fica só no seu iPhone.

![Modelos no tamanho médio](imagens/modelos-medio.png)

## Instalar (2 minutos)

1. Instale o **[Scriptable](https://apps.apple.com/app/scriptable/id1405459188)** na App Store.
2. Abra a **[página de instalação](https://italomt.github.io/uso-claude-widget/)** no iPhone e toque em **Copiar instalador**.
3. No Scriptable, toque em **+**, cole o código e toque em **▶**. Pronto: o script **Uso do Claude** aparece na lista.

Na primeira vez que você abrir o **Uso do Claude**, ele mostra o passo a passo e pede pra entrar na sua conta do Claude. Dá pra adicionar quantas contas quiser.

## Como usar

- **Pôr o widget:** segure num espaço vazio da tela inicial › Editar › Adicionar widget › Scriptable. Toque no widget e, em **Script**, escolha o modelo: `Claude · Cartões`, `Claude · Anéis`, `Claude · Barras`, `Claude · Números` ou `Claude · Qual usar`.
- **Escolher as contas de cada modelo:** no app, `Uso do Claude` › **Configurar widgets**. Sem marcar nada, aparecem todas.
- **Tela bloqueada:** use `Uso do Claude` no retangular e `Claude ◯ nome da conta` no redondo. Na linha acima do relógio, `Uso do Claude` mostra a conta em uso agora; `Claude ◯ nome da conta` mostra sempre aquela conta.
- **Ver todos os modelos antes:** `Uso do Claude` › **Galeria de modelos**.

| Tamanho grande | Tela bloqueada |
| --- | --- |
| ![Grandes](imagens/grandes.png) | ![Tela bloqueada](imagens/tela-bloqueada.png) |

Com uma conta só, cada modelo vira uma tela dedicada a ela:

![Uma conta](imagens/uma-conta.png)

### Como ler

![O que cada cor quer dizer](imagens/cores.png)

- **Sessão (5 horas)** é o número principal; a semana vem depois.
- O **risquinho branco** na barra marca quanto do tempo já passou.
- **Cores:** verde = folga, azul = no ritmo, laranja = acima do ritmo, vermelho = a partir de 90%.
- Nos anéis, o **anel cheio** é a sessão e o **tracejado** é a semana.

### Atualização

O uso é lido no máximo a cada 5 minutos, e o iPhone redesenha o widget quando quer (costuma ser entre 5 e 15 minutos). Toque no **↻** do widget pra atualizar na hora, ou no widget pra abrir o painel completo.

Pra atualizar o script quando sair versão nova, rode o instalador de novo.

## Todos os modelos

Cada modelo nos três tamanhos (pequeno, médio e grande). As contas das imagens são inventadas.

### Cartões
![Cartões](imagens/modelo-cartoes.png)

### Anéis (sessão no anel cheio, semana no tracejado)
![Anéis](imagens/modelo-aneis.png)

### Barras
![Barras](imagens/modelo-barras.png)

### Números
![Números](imagens/modelo-numeros.png)

### Qual usar agora (a conta com mais folga em destaque)
![Qual usar agora](imagens/modelo-qual-usar.png)

### Com duas contas
![Duas contas](imagens/duas-contas.png)

### No iPad
![iPad](imagens/ipad.png)

### Painel completo e "Como usar"
Tocando no widget abre o painel completo; o "Como usar" aparece na primeira vez.

| Painel completo | Como usar |
| --- | --- |
| ![Painel](imagens/painel.png) | ![Como usar](imagens/como-usar.png) |

## No Mac (barra de menu)

> **Versão nova (30/11/2026).** Se algo não funcionar, abra uma [issue](https://github.com/italomt/uso-claude-widget/issues).

Um app pequeno pra barra de menu do Mac, com o mesmo visual e as mesmas cores do widget. Na barra fica a porcentagem da conta mais cheia (ou da que você marcar), e clicando abre o resumo de todas as contas com a sessão de 5 horas, a semana, o ritmo e a hora em que cada uma zera.

<img src="imagens/mac-painel.png" alt="Painel do app no Mac" width="294">

**Instalar**

1. Baixe o **[Uso-do-Claude-mac.zip](https://github.com/italomt/uso-claude-widget/releases/latest/download/Uso-do-Claude-mac.zip)** e abra o zip.
2. Arraste o **Uso do Claude** pra pasta **Aplicativos**.
3. Na primeira vez, clique com o **botão direito** no app › **Abrir** › **Abrir**. O Mac avisa que o desenvolvedor não foi identificado porque o app não é assinado pela Apple (isso custa US$ 99 por ano); o código está todo aqui no repositório.
4. Clique no ícone que aparece na barra de menu › **Adicionar conta**. O login do Claude abre no navegador: entre, clique em **Autorizar**, copie o código e cole no app. Repita pra cada conta.

**Como usar**

- **Marcar uma conta** no resumo faz ela aparecer na barra. Sem nenhuma marcada, a barra mostra a mais cheia.
- **↻** lê de novo na hora. Sozinho, o app lê no máximo a cada 5 minutos.
- **Botão direito num cartão** remove a conta.
- **Abrir junto com o Mac** fica no fim do painel.
- Na primeira leitura depois de uma atualização do app, o Mac pode pedir pra liberar o acesso ao Chaveiro: clique em **Sempre permitir**.

Funciona no macOS 13 ou mais novo, em Mac com Apple Silicon ou Intel. O código fica em [`mac/`](mac/); pra montar você mesmo, rode `mac/montar.sh` (precisa das ferramentas de linha de comando do Xcode).

## Privacidade

- O login fica **só no Chaveiro do seu iPhone** (ou do seu Mac, no app da barra de menu).
- A consulta vai **direto à Anthropic**. Nada passa por outro servidor.
- O código é aberto: está tudo em [`Uso do Claude.js`](Uso%20do%20Claude.js).

## Aviso

A leitura do uso usa o mesmo caminho do Claude Code, que **não é oficial pra apps de terceiros**. Pode parar de funcionar se a Anthropic mudar algo. Este projeto não tem ligação com a Anthropic.

## Licença

[MIT](LICENSE)
