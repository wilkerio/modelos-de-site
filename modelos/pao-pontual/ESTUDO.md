# Estudo: Pão Pontual

**Ideia em uma frase:** um site de padaria em que um painel de aeroporto vira as palhetas sem parar porque pão quente, como avião, tem hora certa de sair.

## Três ideias que passaram pela mesa
1. **Restaurante nordestino em xilogravura:** a goiva entalha a cena com a rolagem. Bonita, mas fica perto do Papel de Pé, que também é desenho recortado à mão.
2. **Oficina de vitral:** os vidros se juntam e a luz do dia muda a cor da página. Boa, mas repete a lógica de peças do Quarto de Volta.
3. **Padaria com painel de embarque (escolhida):** a pergunta que todo cliente de padaria faz é "que horas sai o pão?". O painel de partidas existe para responder a essa pergunta.

## O que estudei em 24/12/2026
- https://en.wikipedia.org/wiki/Split-flap_display : o painel de palhetas mostra letras e também desenhos fixos, e o barulho das palhetas chama a atenção quando a informação muda. Lição: a palheta só vira quando há notícia.
- https://www.vestaboard.com/ : vende o painel como objeto de decoração e junta vários para formar um maior. Lição: palheta colorida também desenha.
- https://craftofui.substack.com/p/time-travel-with-javascript : explica a mecânica com quatro metades, duas paradas e duas que giram, escurecendo no caminho.
- https://github.com/qrion25/splitflap : painel de letras e relógio. Quase todos param nas letras; nenhum que vi usa as palhetas para desenhar um objeto em volume.
- https://www.awwwards.com/websites/food-drink/ : lista da categoria de comida. Para fugir do comum, este modelo não usa foto.
- https://www.metropoles.com/gastronomia/comer/onze-padarias-artesanais-que-valem-a-pena-conhecer-em-brasilia : reportagem de 2017 sobre padarias do ramo. O que se destaca é o tempo de descanso da massa, a casca e o miolo. O tempo virou o tema do site.

## O que faz o estilo funcionar
- Placa de aeroporto: amarelo chapado, preto, seta grande, letra pensada para ser lida de longe.
- Palheta: corte horizontal no meio, cantos pouco redondos, eixo aparente e meia sombra enquanto gira.
- Vocabulário de viagem levado a sério: partida, portão, situação, bilhete, bagagem de mão. O humor vem do assunto, não de piada.

## A animação e por que ela ajuda a vender
- O pão é um volume calculado em código. Cada palheta lê um ponto dele e escolhe a cor mais próxima entre as pintadas no tambor. Quando o pão gira, só vira a palheta que mudou de cor.
- Na seção do preparo, a rolagem adianta o relógio e a mesma parede mostra a massa crescendo, recebendo o corte e dourando. O tempo, que justifica o preço, fica visível.
- O painel de partidas usa a hora do aparelho da pessoa e diz quanto falta para a próxima fornada.
- O bilhete monta o pedido e leva a pessoa para o WhatsApp.

## O que não vou copiar
Nenhum código, texto, imagem, nome ou marca das páginas acima. O motor das palhetas, o pão e os textos foram feitos para este modelo. Não há depoimento, prêmio, endereço nem número de clientes.
