# Querida Cestas · Estúdio de cartões

Editor de cartões personalizados com a identidade visual da Querida Cestas. Funciona diretamente no navegador, inclusive offline.

## Usar

Baixe o repositório e abra `querida_cestas.html` no Chrome ou Edge. Não é necessário instalar dependências.

- Em **Polaroide**, escolha uma foto local, a moldura, o tamanho e a quantidade de cópias. Arraste a foto para enquadrar. Ela fica em memória até a página ser fechada ou recarregada.
- Em **Cartão**, escolha um cartão ou vários. Na montagem A4, selecione modelos salvos ou aplique estilos à mensagem atual. Use **Personalizar outro cartão** para escrever um novo texto e **Montar folha A4** para voltar à montagem.
- Escolha entre 22 modelos e personalize mensagem, cores, fontes e marca-d’água.
- Salve modelos na biblioteca do navegador ou exporte o projeto em JSON.
- Na aba **Impressão**, use **Vários cartões na mesma folha A4** para combinar modelos salvos, duplicar cartões e organizar a folha.
- Imprima em tamanho real, com escala de 100%, sem margens, cabeçalhos ou rodapés. Confira a área imprimível da sua impressora.

Os modelos salvos ficam no armazenamento local do navegador e não são enviados ao GitHub. Exporte os projetos para manter cópias ou transferi-los para outro computador. Limpar os dados do navegador remove os modelos locais.

## Manutenção

A tela inicial e a criação de polaroides ficam nos arquivos `src/studio.htm`, `src/studio.css` e `src/studio.js`.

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
