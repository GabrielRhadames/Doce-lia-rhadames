# Organograma das implementações

Este documento registra as mudanças feitas no redesign e nos fluxos de cadastro e encomenda. Ele fica apenas na documentação do repositório: não foi adicionado a uma rota, página ou template do site.

## Visão geral

```mermaid
flowchart TD
    DL[Doce Lia]
    DL --> ID[Identidade visual e responsividade]
    DL --> CAT[Vitrine e cardápio]
    DL --> CAD[Cadastro e senha]
    DL --> PED[Encomenda e checkout]

    ID --> TOK[Tokens azul-bebê, azul porcelana e pêssego]
    ID --> MAR[Logo SVG e fotos locais]
    ID --> UI[Botões, navegação, cartões e cookies]

    CAT --> FOTO[Upload do produto ou fallback fotográfico]
    CAT --> BUSCA[Busca por nome/descrição]
    CAT --> FILTRO[Filtro por categoria preservado na URL]

    CAD --> REGRAS[Checklist de senha ao digitar]
    CAD --> AJUDA[Popovers por requisito]
    CAD --> SERVCAD[Validadores Django no envio]

    PED --> CAMPOS[Indicadores por campo]
    PED --> COND[Entrega, retirada, produto e tamanho]
    PED --> SERVPED[Validação de formulário e regras do pedido]
    PED --> CARR[Mesmo componente no checkout do carrinho]
```

## Identidade visual

- [tokens.css](../static/css/tokens.css): paleta azul-bebê, azul porcelana, azul profundo e pêssego; ajustes de tipografia, contraste, sombras e dimensões.
- [ds.css](../static/css/ds.css): navegação responsiva, cartões de produto com proporção estável, botões com área de toque maior, layout mobile e respeito a `prefers-reduced-motion`.
- [estilo.css](../static/css/estilo.css): ajustes de formulários, busca, mensagens de validação e painel de cookies.
- [logo.svg](../static/img/logo.svg): marca ilustrada personalizada para a paleta azul.
- Fotos adicionadas em `static/img/`: `foto-bolo-festa.jpg`, `foto-bolo-morango.jpg`, `foto-bolo-pote.jpg`, `foto-doces-sao-joao.jpg` e `foto-doces.jpg`. São fotos ilustrativas locais; imagens enviadas no cadastro do produto têm prioridade.
- [base.html](../templates/base.html): fontes, aviso de cookies compacto com detalhes expansíveis e bloco para scripts específicos de páginas.
- [inicio.html](../loja/templates/loja/inicio.html): foto de destaque e botões organizados para telas menores.
- [sobre.html](../loja/templates/loja/sobre.html): história ficcional da Doce Lia, identificada como conteúdo didático.
- [design_system.html](../loja/templates/loja/design_system.html): amostras de cores atualizadas.

## Vitrine e busca

- [models.py](../cardapio/models.py): `Produto.ilustracao()` escolhe uma foto local padrão conforme categoria e termos de sabor quando o produto não tem imagem própria.
- [cardapio.html](../cardapio/templates/cardapio/cardapio.html): exibe a foto cadastrada ou o fallback, carrega as imagens de forma preguiçosa e inclui a busca.
- [forms.py](../cardapio/forms.py): `BuscaProdutoForm` define o campo, placeholder e tamanho máximo do termo.
- [views.py](../cardapio/views.py): busca sem diferenciar maiúsculas/minúsculas por nome e descrição; combina com o filtro de categoria.
- [tests.py](../cardapio/tests.py): cobre busca, categoria e seleção das fotos fallback.

Fluxo: a pessoa abre o cardápio, filtra por categoria e/ou busca um termo. O Django retorna apenas produtos disponíveis. Para cada cartão, uma imagem enviada no produto é usada primeiro; sem upload, entra a foto local escolhida pelo fallback.

## Cadastro e senha

- [forms.py](../contas/forms.py): expõe os dados pessoais necessários à verificação visual, lê o mínimo de caracteres da configuração e associa os códigos de erro do servidor às regras exibidas.
- [cadastro.html](../contas/templates/contas/cadastro.html): renderiza os campos do formulário e a lista acessível de requisitos, com um popover de ajuda para cada item pendente.
- [senha.js](../static/js/senha.js): atualiza localmente similaridade, tamanho, senha numérica e confirmação. Não envia a senha enquanto a pessoa digita.
- [estilo.css](../static/css/estilo.css): deixa regras pendentes em vermelho, atendidas em verde e regras verificadas pelo servidor em estado neutro.
- [tests.py](../contas/tests.py): cobre senhas comuns, curtas, numéricas, parecidas com dados pessoais e confirmação.

Fluxo: a senha é analisada no navegador para as regras que podem ser avaliadas localmente. A lista completa de senhas comuns e todos os critérios oficiais continuam sendo conferidos pelo Django quando o formulário é enviado. Se houver erro, o formulário volta marcando a regra correspondente.

## Encomenda e checkout

- [forms.py](../loja/forms.py): opções de produto incluem a categoria para a interface; quantidade expõe limites de 1 a 50.
- [_campos_encomenda.html](../templates/partials/_campos_encomenda.html) e [_campo_encomenda.html](../templates/partials/_campo_encomenda.html): componentes compartilhados para renderizar campos, erros e ajuda contextual.
- [encomenda.html](../loja/templates/loja/encomenda.html) e [carrinho.html](../loja/templates/loja/carrinho.html): usam a mesma apresentação interativa no pedido direto e na finalização do carrinho.
- [encomenda.js](../static/js/encomenda.js): atualiza os estados dos campos sem transmitir valores. Entrega pede zona e endereço; bolo de festa pede tamanho; retirada e produtos sem tamanho deixam esses campos como não aplicáveis.
- [tests.py](../loja/tests.py): cobre os popovers, o estado vermelho de erros do servidor e regras de data/limite diário.

Fluxo: nome, telefone, data, forma, produto e quantidade recebem orientação individual. Ao selecionar entrega, zona e endereço passam a obrigatórios; ao selecionar bolo de festa, o tamanho também. Para retirada ou outros produtos, esses campos ficam como não necessários. A antecedência da data, a época de São João, a disponibilidade e o limite diário são validados no servidor; quando falham, o campo da data retorna marcado como inválido.

## Validação final

- 97 testes Django passaram na suíte completa; o teste focado de erro de data também passou após a última asserção.
- `manage.py check`: sem problemas.
- `makemigrations --check --dry-run`: nenhuma alteração de banco pendente.
- [CLAUDE.md](../CLAUDE.md): atualizado para registrar os scripts específicos de senha e encomenda.