# Direção artística unificada — UNDERMARKET

Esta é a fonte oficial para **imagens geradas, sprites, Canvas e elementos desenhados em código**. A IA pode criar conteúdo novo, mas não pode reinventar a identidade artística. Referências aprovadas são normativas; imagens provisórias ou geradas depois não as substituem automaticamente.

## Referências oficiais

| Uso | Arquivo | Regra extraída |
| --- | --- | --- |
| Personagem-base | `public/referencias/personagem_base_poses_box07.png` | Cabeça quadrangular, corpo adulto angular e segmentado, contorno escuro, olhos pequenos, roupas em blocos de cor. |
| Bar Abrigo | `public/sprites/interiores/bar_abrigo/sala_vazia.jpg` e `C:/Users/soare/Downloads/Gemini_Generated_Image_1m7mh51m7mh51m7m.jpg` | Corte lateral frontal, estrutura urbana subterrânea e móveis em camadas. A imagem do Gemini é referência conceitual; NPCs e luzes devem ser assets independentes. |
| Comércio brasileiro | `public/sprites/mercados/mercado_bar.jpg` | Cotidiano comercial e materiais reconhecíveis. O retrato ali tem escala de diálogo, não de personagem de corpo inteiro. |
| Região urbana D04 | `docs/referencias/referencia_distrito04.jpg` | Arquitetura comercial e residencial da cidade subterrânea. |

Se uma referência local não estiver acessível, solicite-a antes de alegar fidelidade visual. Para novos ambientes, consulte também o guia mestre de visual e lore. Uma obra posterior não vira referência oficial sem aprovação explícita.

## Linguagem visual

Pixel art 2D **geométrica, angular, modular e atmosférica**, em cidade subterrânea brasileira estabelecida. Formas e silhuetas legíveis, contornos escuros consistentes, pixels intencionais, sombras em blocos de 2–3 tons por material e paletas predominantemente dessaturadas. Há espaço para concreto, alvenaria, metal, madeira, comércio e cultura; a cidade não é um bunker uniforme. Nenhum céu aberto ou horizonte externo.

Personagens de corpo inteiro seguem o personagem-base: cabeça quadrangular, rosto simples, olhos pequenos, cabelo em massas angulares, tronco retangular, membros segmentados e calçados angulares. Diversidade de idade, corpo, profissão, roupa e pose ocorre dentro dessa anatomia. Evite chibi, anime, voxel, anatomia realista incompatível e figuras vetoriais arredondadas. Retratos de diálogo podem ter mais detalhe, mas preservam a mesma identidade.

Câmera predominante: lateral ou frontal, arquitetura próxima da ortogonal, verticais retas e profundidade controlada. Salas independentes top-down 3/4 já existentes continuam sendo uma exceção de câmera estabelecida pelo `GUIA_CODEX_INTERIORES_E_ESTUDIO.md`; não converter automaticamente uma cena lateral para essa câmera.

## Composição e código

Fundo arquitetônico, paredes e piso; móveis estáticos; interativos; NPCs; oclusão; luz e efeitos são camadas distintas quando precisam ser controlados. NPC, porta interativa, elevador, máquina, informação dinâmica, item coletável e luz intermitente não devem ser pintados permanentemente no fundo final. Imagem completa pode servir como conceito, não como substituta das camadas jogáveis.

O código deve parecer desenhado pelo mesmo artista: mesma grade, espessura de contorno, paleta, sombreamento, perspectiva, escala e densidade de detalhes. Retângulos genéricos, gradientes arbitrários, emojis ou ícones modernos não são acabamento definitivo. Use sprite quando o procedimento não alcançar a referência. Luz dinâmica pode complementar a arte, sem destruir a definição dos pixels.

## Parâmetros verificados no projeto (15/12/2026)

| Item | Estado observado | Consequência |
| --- | --- | --- |
| Bar Abrigo | Canvas lógico `1366×768`; sala e móveis em JPG/PNG independentes; `imageSmoothingEnabled = false`; imagens dimensionadas pela altura e proporção natural. | Preservar camadas e escala da imagem. |
| Personagem no Bar | `drawUnifiedCharacter`, escalas `3.5–3.8`, âncora em `footY`; perfil do catálogo. | Comparar visualmente com o personagem-base. Escala numérica isolada não prova coerência. |
| Centro Cultural | Imagens `1344×756` desenhadas proporcionalmente em altura `556`; protagonistas em `drawUnifiedCharacter`; plateia e artistas estão pintados nos JPGs. | Pessoas pintadas não respondem a interações ou troca de figurino e divergem do sistema de NPCs. Tratar como pendência de separação de camadas, sem redesenhar imagens aprovadas automaticamente. |
| Salas top-down | Canvas lógico `800×600`, personagem atual em escala `2.2`, `imageSmoothingEnabled = false`. | O guia antigo cita `1.75`; o código atual é a medida efetiva. Revalidar escala com o personagem-base antes de congelar uma constante global. |

Ainda não foi medida uma única densidade de pixels, espessura de contorno ou unidade de escala válida para **todas** as cenas. Não inventar esses valores. Cada cena deve registrar resolução lógica, dimensões nativas, âncora, linha do chão, ordem de camadas e método de interpolação; só centralizar constantes após comprovar compatibilidade entre câmeras.

## Protocolo obrigatório

1. Consultar referência oficial correspondente e identificar câmera, escala e função do asset.
2. Separar elementos estáticos dos controlados pelo código antes da geração.
3. Gerar com as referências visuais anexadas quando a ferramenta permitir; declarar quando não permitir.
4. Comparar lado a lado com personagem-base, bar, comércio e região urbana; verificar pixel, contorno, geometria, proporção, paleta, perspectiva e iluminação.
5. Testar dentro da cena real, incluindo oclusão, porta, NPC, objeto e luz. Corrigir falhas antes de promover ao acervo oficial.
6. Registrar evidências e estado de aprovação. Aprovação técnica não equivale à aprovação artística do usuário.

Para móveis interativos, registrar no código o ponto do assento, a distância de aproximação, a pose correspondente, a linha do chão e a camada que cobre o personagem. Testar sentar e levantar por teclado e clique. No Bar Abrigo, a mesa comunitária e o balcão usam a mesma linha visual de piso. O balcão e seus bancos são assets independentes; os assentos clicáveis têm posição declarada no código. O personagem é desenhado antes da mesa comunitária, que cobre suas pernas, e sobre o banco do balcão, para que o tronco permaneça visível.

### Regras simples de interação visual

- A direção do personagem sentado é definida pelo destino da interação: no balcão, as costas ficam voltadas para a câmera e o rosto para o atendente; à mesa, a pose acompanha a posição da mesa.
- Cada assento visível precisa de área clicável, distância de aproximação para teclado, pose, âncora dos pés e ordem de desenho coerente com o móvel.
- Clicar ou apertar `E` perto senta; `E` novamente ou movimento levanta. Se o móvel for ocultado, o assento deixa de existir e o personagem levanta.
- Testar visualmente a pose **dentro da composição final**, incluindo a parte do corpo coberta pelo móvel e o ponto de contato no piso.

**Pendência conhecida:** as pessoas embutidas nas artes de teatro, ópera e cinema não seguem comprovadamente a anatomia do personagem-base. Uma correção futura deve separar plateia/artistas em sprites compatíveis, preservando o cenário aprovado, e então testar no estúdio.
