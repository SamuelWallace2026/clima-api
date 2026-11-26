# Clima Agora

Site de previsão do tempo feito com **HTML, CSS e JavaScript**, que consome a API gratuita **Open-Meteo**. Basta digitar o nome de uma cidade para ver o clima de agora e a previsão dos próximos 5 dias.

Atividade desenvolvida na UniJaguaribe (Aracati/CE).

## Funcionalidades

- Busca de qualquer cidade pelo nome
- Atalhos para cidades prontas (São Paulo, Rio de Janeiro, Salvador e Lisboa)
- Clima atual: temperatura, sensação térmica, umidade, vento e chuva
- Previsão dos próximos 5 dias, com ícones
- Mensagens de carregamento e de erro (por exemplo, cidade não encontrada)
- Layout responsivo, que se adapta ao celular
- Fundo animado conforme o clima: chuva desenhada na tela e, opcionalmente, vídeos de fundo

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Estrutura | HTML5 semântico |
| Aparência | CSS3 (variáveis, Flexbox, Grid e media queries) |
| Comportamento | JavaScript (fetch, async/await e canvas) |
| Dados | API Open-Meteo (geocodificação e previsão), sem necessidade de chave |

## Como funciona

1. O usuário digita uma cidade.
2. A API de geocodificação converte o nome em latitude e longitude.
3. A API de previsão devolve o clima atual e os próximos dias.
4. O JavaScript escreve os dados na página e escolhe o fundo de acordo com o código do clima.

## Estrutura do projeto

```
clima-agora/
├── index.html    # estrutura da página
├── style.css     # aparência e layout responsivo
├── script.js     # chamadas à API e atualização da tela
└── videos/       # vídeos de fundo (opcional)
```

## Como executar

1. Baixe ou clone o repositório.
2. Abra o arquivo `index.html` no navegador, ou use a extensão **Live Server** do VS Code.
3. É necessário ter conexão com a internet.

## Vídeos de fundo (opcional)

Para ter vídeos no fundo, crie uma pasta `videos` e adicione arquivos MP4 com estes nomes:

| Clima | Arquivo |
| --- | --- |
| Chuva e trovoada | `videos/chuva.mp4` |
| Nublado e neblina | `videos/nublado.mp4` |
| Céu limpo | `videos/sol.mp4` |
| Neve | `videos/neve.mp4` |

Se um vídeo não existir, o site usa o fundo em degradê, e a chuva continua sendo desenhada na tela.

## Créditos

- Dados de clima: [Open-Meteo](https://open-meteo.com/)

## Autor

**Samuel Wallace Liberato Queiroz**
Estudante de Engenharia de Software, UniJaguaribe, Aracati/CE
[github.com/SamuelWallace2026](https://github.com/SamuelWallace2026)
