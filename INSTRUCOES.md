# Digital Store - E-commerce de Produtos Digitais

## Instruções de Uso

### Visão Geral

Este é um e-commerce completo para venda de produtos digitais com entrega automática. O sistema possui controle de estoque por linhas de texto, onde cada linha representa um item único que será entregue automaticamente após a confirmação do pagamento.

---

## Funcionalidades Principais

### 1. Sistema de Autenticação
- **Login obrigatório** para realizar compras
- **Dois tipos de usuários**: Admin e Cliente
- O primeiro usuário (owner) é automaticamente promovido a admin

### 2. Painel Administrativo

#### Acessar o Admin
1. Faça login com sua conta
2. Se você for o owner do projeto, terá acesso automático ao painel admin
3. Clique em "Admin" no menu de navegação

#### Gerenciar Categorias
1. Acesse **Admin → Categorias**
2. Clique em "Nova Categoria"
3. Preencha os campos:
   - Nome (PT) e Nome (EN) para internacionalização
   - Slug (URL amigável)
   - Descrição em ambos os idiomas
   - URL da imagem (opcional)
4. Clique em "Criar"

#### Gerenciar Produtos
1. Acesse **Admin → Produtos**
2. Clique em "Novo Produto"
3. Preencha os campos:
   - Nome e Nome (EN)
   - Categoria
   - Preço (em reais)
   - Slug
   - Descrição em ambos os idiomas
   - Faça upload da imagem ou cole a URL
4. Clique em "Criar"

#### Adicionar Estoque
1. Acesse **Admin → Estoque**
2. Clique em "Adicionar Estoque"
3. Selecione o produto
4. Cole os itens de estoque, **um por linha**:
   ```
   https://drive.google.com/file/d/abc123
   https://drive.google.com/file/d/def456
   CODIGO-ATIVACAO-001
   CODIGO-ATIVACAO-002
   ```
5. Cada linha representa um item único que será entregue
6. Clique em "Adicionar ao Estoque"

**Importante**: Após a compra, um item será automaticamente removido do estoque disponível e entregue ao cliente.

#### Visualizar Pedidos
1. Acesse **Admin → Pedidos**
2. Veja todos os pedidos realizados
3. Clique no ícone de olho para ver detalhes do pedido

### 3. Loja (Interface do Cliente)

#### Navegar e Comprar
1. Acesse a página inicial da loja
2. Filtre produtos por categoria (botões no topo)
3. Clique em "Ver Detalhes" para abrir o modal com informações completas
4. Use "Adicionar ao Carrinho" ou "Comprar Agora"

#### Carrinho de Compras
1. Clique no ícone do carrinho (mostra contador de itens)
2. Revise os produtos adicionados
3. Clique em "Finalizar Compra"

#### Checkout e Pagamento
1. Na página de checkout, preencha as informações de pagamento
2. Escolha o método: Cartão de Crédito, Débito ou PIX
3. Clique em "Confirmar Pagamento"
4. **O pagamento é simulado** - será processado automaticamente
5. Após confirmação, os produtos são **entregues instantaneamente**

### 4. Dashboard do Cliente

#### Meus Produtos
1. Acesse **Meus Produtos** no menu
2. Veja todos os produtos digitais que você comprou
3. O conteúdo entregue (link, código, etc.) é exibido em cada produto
4. Se for um link, clique em "Acessar" para abrir

#### Meus Pedidos
1. Acesse **Meus Pedidos** no menu
2. Veja o histórico completo de compras
3. Clique no ícone de olho para ver detalhes do pedido
4. Veja status, data, itens e valor total

---

## Recursos Adicionais

### Internacionalização
- Clique no ícone de globo (🌐) no canto superior direito
- Escolha entre **Português** ou **English**
- Todo o conteúdo da interface será traduzido
- Produtos e categorias com traduções cadastradas serão exibidos no idioma selecionado

### Tema Claro/Escuro
- Clique no ícone de globo (🌐) no canto superior direito
- Selecione "Light Mode" ou "Dark Mode"
- A preferência é salva automaticamente

### Responsividade
- O layout é totalmente responsivo
- No mobile, o grid de produtos se adapta automaticamente
- Menu hambúrguer disponível em telas pequenas

---

## Fluxo Completo de Compra

1. **Admin cadastra produtos**:
   - Cria categorias
   - Adiciona produtos com preço e descrição
   - Adiciona estoque (linhas de texto com links/códigos)

2. **Cliente navega e compra**:
   - Explora produtos na loja
   - Adiciona ao carrinho
   - Finaliza compra no checkout

3. **Sistema processa automaticamente**:
   - Confirma pagamento (simulado)
   - Seleciona um item disponível do estoque
   - Marca o item como entregue
   - Remove do estoque disponível
   - Cria registro de compra para o cliente

4. **Cliente acessa produtos**:
   - Vai em "Meus Produtos"
   - Vê o conteúdo entregue (link, código, etc.)
   - Acessa o produto digital

---

## Segurança e Isolamento

- **Isolamento de dados**: Cada cliente vê apenas seus próprios produtos e pedidos
- **Proteção de rotas**: Páginas de checkout e produtos requerem autenticação
- **Controle de acesso**: Apenas admins podem acessar o painel administrativo
- **Validação de estoque**: Sistema verifica disponibilidade antes de permitir compra

---

## Dicas de Uso

1. **Estoque por linhas**: Cada linha é um item único. Use links do Google Drive, Dropbox, códigos de ativação, ou qualquer texto que represente o produto digital.

2. **Preços em centavos**: Internamente os preços são armazenados em centavos, mas a interface mostra em reais (R$).

3. **Categorias organizadas**: Use categorias para facilitar a navegação dos clientes.

4. **Traduções opcionais**: Os campos em inglês (nameEn, descriptionEn) são opcionais. Se não preenchidos, o sistema usa a versão em português.

5. **Upload de imagens**: Você pode fazer upload direto ou colar URLs de imagens hospedadas externamente.

---

## Tecnologias Utilizadas

- **Frontend**: React 19, TailwindCSS 4, shadcn/ui
- **Backend**: Express, tRPC 11
- **Banco de Dados**: MySQL/TiDB com Drizzle ORM
- **Autenticação**: Manus OAuth
- **Storage**: S3 para imagens
- **Internacionalização**: Context API customizado
- **Tema**: Context API com persistência local

---

## Suporte

Para dúvidas ou problemas, entre em contato através do painel de administração ou consulte a documentação técnica do projeto.

