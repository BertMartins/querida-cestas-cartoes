# Querida Cestas · Estúdio de cartões

Editor de cartões personalizados com a identidade visual da Querida Cestas. Funciona diretamente no navegador, inclusive offline.

## Usar

Baixe o repositório e abra `querida_cestas.html` no Chrome ou Edge. Não é necessário instalar dependências.

- Em **Polaroide**, escolha uma ou várias fotos. Cada foto tem sua moldura, legenda, enquadramento e quantidade. O conjunto é distribuído em folhas A4, com prévia antes de imprimir. Um aviso aparece quando a resolução pode ficar baixa no tamanho escolhido.
- Use **Salvar pedido** para guardar fotos ou cartões pelo nome, incluindo a montagem da folha. Reabra em **Meus pedidos**. O trabalho não salvo fica em memória até fechar ou recarregar a página.
- **Baixar imagem** gera um PNG do cartão ou da polaroide selecionada para compartilhar uma prévia com o cliente. Para imprimir nas medidas corretas, use **Imprimir / PDF**.
- Em **Backup**, baixe modelos e pedidos salvos, incluindo suas fotos. Ao recuperar um backup, os itens existentes são preservados e os importados recebem nomes separados quando necessário.
- Em **Cartão**, escolha um cartão ou vários. Na montagem A4, selecione modelos salvos ou aplique estilos à mensagem atual. Use **Personalizar outro cartão** para escrever um novo texto e **Montar folha A4** para voltar à montagem.
- Escolha entre 22 modelos e personalize mensagem, cores, fontes e marca-d’água.
- Salve modelos na biblioteca do navegador ou exporte o projeto em JSON.
- Na aba **Impressão**, use **Vários cartões na mesma folha A4** para combinar modelos salvos, duplicar cartões e organizar a folha.
- Imprima em tamanho real, com escala de 100%, sem margens, cabeçalhos ou rodapés. Confira a área imprimível da sua impressora.

Os modelos salvos ficam no armazenamento local do navegador e não são enviados ao GitHub. Exporte os projetos para manter cópias ou transferi-los para outro computador. Limpar os dados do navegador remove os modelos locais.

## Manutenção

A tela inicial fica nos arquivos `src/studio.htm`, `src/studio.css` e na parte inicial de `src/studio.js`. O editor de fotos fica em `src/photo.js`. Pedidos, backup e exportação ficam em `src/extras.js` e `src/extras.css`. A biblioteca html2canvas está incorporada em `src/vendor/`, com licença em `licenses/`.

Os modelos usam localStorage. Pedidos com fotos usam IndexedDB. Ambos ficam neste navegador, sem sincronização automática entre dispositivos. Os PNGs são prévias, e a qualidade de impressão depende da foto original e da impressora.

O HTML principal contém estilos, fontes, imagens e scripts incorporados. A base do editor fica em `src/base.html`. A montagem de cartões A4 fica em `src/a4.js`, `src/a4.css` e `src/a4.htm`.

Após editar os arquivos de origem, execute com Python 3, sem dependências adicionais.

```sh
python src/a4.py
```

Isso recria `querida_cestas.html`. Edite os arquivos em `src/` para que suas alterações sejam preservadas ao gerar o HTML novamente.

## Ícone do atalho

Ao adicionar o site à tela inicial do celular, o navegador pode usar a logo da Querida Cestas como ícone. O projeto inclui ícones PNG em 32, 180, 192 e 512 pixels, um Apple Touch Icon e um manifesto web. Mantenha a pasta `icons/` e o arquivo `site.webmanifest` junto do HTML ao hospedar o site por HTTPS. Atalhos antigos podem precisar ser removidos e adicionados novamente para atualizar o ícone.

## Créditos

As fontes DM Sans e Great Vibes estão incorporadas para uso offline e suas licenças SIL Open Font License acompanham o projeto na pasta `licenses/`. A identidade visual e a logo pertencem à Querida Cestas.
