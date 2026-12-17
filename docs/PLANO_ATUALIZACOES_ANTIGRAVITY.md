# Plano de Atualizações — Handoff para o Antigravity

Documento de referência para aplicar as próximas melhorias no UNDERMARKET — Nova Liberdade.

## 1. Direção visual obrigatória

- Manter o jogo 100% subterrâneo: nada de céu, sol ou horizonte externo.
- Usar pixel art refinado, adulto e industrial, sem aparência infantil ou chibi.
- Manter o estilo do cenário original feito em código: blocos geométricos, contornos escuros, paleta controlada, leitura clara e proporções consistentes.
- A referência principal de NPC é o personagem da bancada: cabeça quadrada, corpo retangular, olhos pequenos, contorno de 1 px e postura sóbria.
- Priorizar contraste entre ferrugem, cobre, carvão, azul-petróleo, âmbar e ciano CRT.
- Placas de fachadas e nomes devem continuar vazios na imagem; o texto é renderizado pelo código.

## 2. Protagonista — prioridade máxima

Criar uma tela de customização antes de ampliar o grupo de NPCs.

### Campos de aparência

- Tom de pele.
- Formato do rosto: quadrado, longo ou redondo.
- Cabelo: topete, crespo, raspado ou tranças.
- Cor do cabelo.
- Porte: magro, médio ou forte.
- Altura: baixa, padrão ou alta.
- Cor da jaqueta.
- Acessório: nenhum, óculos, bandana ou brinco.

### Regras técnicas

- A aparência deve ser salva junto do `GameState`.
- Saves antigos devem receber automaticamente a aparência padrão.
- A mesma aparência precisa alimentar retrato, avatar, sprite de rua, metrô, elevador e luta.
- Não alterar a proporção-base das animações: cabeça, tronco, pernas e pés devem continuar alinhados entre poses.
- Manter as poses padronizadas: frente, costas, perfil esquerdo, perfil direito, silhueta, transporte, elevador, luta, reação e retrato.
- O rosto deve continuar legível em escala pequena, sem excesso de detalhes.

## 3. Loja do Avô — Box 07

- Manter a oficina fechada e subterrânea, sem ferramentas expostas de forma desorganizada na fachada.
- A porta deve ter uma grande janela livre, com silhuetas animadas passando no corredor externo.
- A foto da família deve permanecer em um quadro clicável.
- Criar espaços clicáveis separados para certificados e documentos; ao clicar, abrir zoom/modal.
- Deixar somente a lâmpada como asset visual fixo. O halo, brilho, flicker e apagão devem ser desenhados em código.
- A iluminação deve responder aos estados `normal`, `falha` e `apagao`.
- Melhorar a disposição da bancada, mantendo tamanhos coerentes e áreas de clique confortáveis.
- O computador deve parecer moderno para a época da história, com monitor plano e tela animada; evitar visual de tubo antigo.
- O rádio deve manter animações e identidade de rádio de oficina.
- Refinar caneca, lupa, ferramentas, etiquetadora, medidor e demais objetos sem poluir a mesa.
- Corrigir o enquadramento da prateleira para nunca cortar o estoque.
- Preservar a vitrine vazia no início do jogo.

## 4. Iluminação e energia

- Não gravar halos luminosos diretamente nos sprites.
- Luz acesa: lâmpada visível + efeito de luz procedural.
- Falha: intensidade irregular, pequenos cortes e variação de temperatura.
- Apagão: lâmpadas apagadas, ambiente escuro, monitores reduzidos e apenas luz de emergência quando aplicável.
- O estado visual deve ser controlado pelo estado de energia do jogo, sem duplicar lógica por cena.

## 5. NPCs e consistência corporal

Depois do protagonista, criar um grupo de NPCs usando o mesmo modelo corporal-base.

- Mesma escala de cabeça, tronco, mãos, pernas e pés.
- Mesma leitura de contorno e mesma densidade de pixels.
- Variar identidade por rosto, cabelo, roupa, cor e acessórios — não por trocar de estilo.
- Aplicar o modelo nos contextos de bancada, rua, elevador, metrô e arena.
- Cada NPC deve ter, no mínimo, frente, costas, perfis, silhueta e pose de interação.
- A pose de luta deve usar o mesmo esqueleto visual da pose de caminhada.

## 6. Fachadas do Distrito 03

Produzir e validar as quatro fachadas híbridas:

- `sua_loja.png` — oficina/loja de sucata, porta com visor, vitrine quente e placa vazia.
- `servico_publico.png` — concreto, aço azulado e detalhe CRT ciano.
- `ferro_velho.png` — estrutura oxidada, peças empilhadas e luz âmbar.
- `oficina.png` — porta de enrolar semiaberta, bancada interna quente e tubulação de cobre.

Todas devem seguir o mesmo estilo frontal 16-bit do D04 e da rua, sem halo branco e com placa escura totalmente vazia.

## 7. Critérios de aceitação

- Nenhuma cena pode misturar estilos de sprite incompatíveis.
- Nenhum asset deve parecer vindo de outro jogo ou de outra época tecnológica.
- O personagem customizado deve permanecer reconhecível em todas as poses.
- Os cliques de quadro, certificados, porta, bancada e objetos devem ter feedback visual claro.
- O cenário deve continuar legível em fundo escuro e durante falhas de energia.
- Executar antes de concluir: `cmd /c "npx tsc --noEmit"` e `cmd /c "npm run build"`.
- Registrar cada etapa no topo de `docs/DIARIO_DE_MUDANCAS.md`.

## Ordem recomendada

1. Tela de customização do protagonista.
2. Propagação da aparência para todas as poses e cenas.
3. Correções finais da Loja do Avô e iluminação procedural.
4. Padronização dos NPCs existentes.
5. Novo grupo de NPCs.
6. Fachadas do Distrito 03 e catálogo visual.
