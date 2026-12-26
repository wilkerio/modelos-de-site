# Pavio Longo

Livraria inventada que só abre quando escurece. "Pavio longo" é o contrário de pavio curto: gente paciente, e vela que dura.

## Ideia em uma frase

Um site de livraria noturna em que a tinta desenha a cena na página do livro e a câmera entra nela, porque é isso que ler faz.

## O que foi estudado

- **The Manor** (https://www.awwwards.com/sites/the-manor): uma casa ao luar que a pessoa percorre. Fica a lição de que o lugar conta a história antes do texto.
- **Noite dos Livros** (https://braziljournal.com/no-dia-do-livro-passe-a-noite-numa-livraria-de-rua): livrarias de rua que abrem de noite. Mostra que o horário já é um motivo para ir.
- **Geometria da folha que vira** (https://ggcrunchy.github.io/projects/GeometryArticles/PageCurl.html): como dobrar um plano em volta de um cilindro. Serviu para entender a conta; o código daqui foi escrito do zero.

## As três ideias

1. **O livro que vira lugar** (escolhida). A tela inteira é a folha: a foto nasce como gravura a bico de pena, ganha cor de aquarela, a câmera entra e a página vira.
2. Uma estante para andar de lado, puxando livros pela lombada. Descartada: vira catálogo, e a casa vende a noite, não o estoque.
3. Um quarto escuro iluminado pela vela do mouse. Descartada: esconde o texto e não funciona bem no celular.

Do estudo vieram ainda a vela que mede a leitura e o convite que fecha com cera.

## O que não foi copiado

Nenhum texto, imagem, marca, personagem ou código dos sites acima. O clima de biblioteca antiga e noite de neblina é de domínio de todos; nomes, textos e desenhos são próprios.

## Fotos

Todas são fotos de verdade, da licença gratuita do Unsplash, conferidas na página de cada uma.

| Onde | Foto | Autor | Página | Por que |
| --- | --- | --- | --- | --- |
| Abertura | Castelo de Eltz na neblina, Alemanha | Cederic Vandenberghe | https://unsplash.com/photos/21DP3hytVHw | O caminho de pedra puxa o olhar para dentro |
| O salão | Paredes de livros | Nikolai Sidorov | https://unsplash.com/photos/RBGIWOZJVU0 | As estantes cercam quem entra |
| Trilhos | Trem a vapor na neblina, Maramures, Romênia | Marian Strinoiu | https://unsplash.com/photos/vBR1z9nTlqo | O trem vem na direção da câmera |
| Mata | Trilha na névoa, Taunus, Alemanha | Patrick Mueller | https://unsplash.com/photos/5sAl6dHUHBg | A trilha some no escuro |
| A noite | Escada em caracol de biblioteca, Dublin | Gunnar Ridderström | https://unsplash.com/photos/uqsBwD7mSME | As horas sobem degrau por degrau |
| Convite | Coruja, Estônia | Erik Karits | https://unsplash.com/photos/8lfIK-6TgBk | Quem está acordado a essa hora |
| Dúvidas | Lanterna com vela e livros | Diana Parkhouse | https://unsplash.com/photos/7H9qvU5GBrw | Vela com vidro em volta, perto de livro |

A vela que mede a leitura, a carta e o lacre são desenhos próprios em SVG e CSS.

## Como funciona

- **A folha** (`js/tinta.js` e `js/livro.js`): um só desenho em WebGL2, sem biblioteca. A rolagem controla a tinta, a cor, a entrada na cena e a dobra da página. Em aparelho lento, ele usa menos pontos na tela.
- **A vela** (`js/vela.js`): cada hora escolhida gasta um pedaço da cera, a 40 páginas por hora.
- **O convite** (`js/carta.js`): o nome aparece à tinta, a carta dobra e recebe o lacre. Nada é enviado nem guardado.
- **Sem movimento ou sem WebGL**: as cenas viram páginas paradas, com as mesmas fotos e todos os textos.
