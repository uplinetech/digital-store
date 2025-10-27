# Digital Store - Lista de Tarefas

## Infraestrutura e Banco de Dados
- [x] Criar schema do banco de dados com tabelas: categories, products, stockItems, orders, orderItems, purchases
- [x] Adicionar campos de internacionalização (nameEn, descriptionEn) nas tabelas
- [x] Implementar sistema de roles (admin/user) na tabela users
- [x] Executar migrations do banco de dados

## Sistema de Autenticação e Autorização
- [x] Configurar proteção de rotas para usuários autenticados
- [x] Implementar middleware adminProcedure para rotas administrativas
- [x] Criar hook useAuth para gerenciar estado de autenticação
- [x] Implementar isolamento de dados por usuário

## Backend - APIs e Procedures
- [x] Criar procedures para categorias (listar, criar, editar, excluir)
- [x] Criar procedures para produtos (listar, criar, editar, excluir)
- [x] Criar procedures para gerenciamento de estoque (adicionar linhas, remover)
- [x] Criar procedures para carrinho de compras (adicionar, remover, listar)
- [x] Criar procedures para pedidos (criar, listar, detalhes)
- [x] Criar procedures para entregas automáticas
- [x] Implementar sistema de upload de imagens para produtos

## Painel Administrativo
- [x] Criar layout do painel admin com sidebar
- [x] Implementar página de gerenciamento de categorias
- [x] Implementar página de gerenciamento de produtos
- [x] Implementar formulário de criação/edição de produtos com upload de imagem
- [x] Implementar página de gerenciamento de estoque
- [x] Implementar interface para adicionar estoque por linhas de texto
- [x] Implementar página de visualização de pedidos
- [x] Implementar página de estatísticas de vendas
- [ ] Adicionar suporte a internacionalização no admin

## Interface do Usuário (Loja)
- [x] Criar página inicial da loja com grid de produtos
- [x] Implementar sistema de categorias com navegação
- [x] Criar modal de detalhes do produto
- [x] Implementar carrinho de compras com contador na navbar
- [x] Criar modal do carrinho com lista de produtos e total
- [x] Adicionar botões "Adicionar ao Carrinho" e "Comprar Agora"
- [x] Implementar página de checkout
- [x] Criar layout responsivo com grid de 3 colunas no mobile

## Sistema de Pagamento e Entrega
- [x] Implementar integração com sistema de pagamento
- [x] Criar fluxo de confirmação de pagamento
- [x] Implementar entrega automática de produtos após pagamento
- [x] Criar sistema de remoção automática de item do estoque após entrega
- [x] Implementar validação de estoque disponível antes da compra

## Dashboard do Cliente
- [x] Criar página de dashboard do cliente
- [x] Implementar visualização de produtos adquiridos
- [x] Adicionar links de download para produtos comprados
- [x] Criar página de histórico de pedidos
- [ ] Implementar página de perfil do usuário

## Internacionalização
- [x] Configurar i18n com suporte a PT e EN
- [x] Criar sistema de alternância de idioma
- [x] Implementar traduções para todas as interfaces
- [x] Adicionar seletor de idioma na navbar

## Tema e Design
- [x] Implementar sistema de tema claro/escuro
- [x] Criar toggle de tema na interface
- [x] Definir paleta de cores e design system
- [x] Garantir responsividade em todos os dispositivos
- [x] Adicionar indicadores visuais para navegação mobile

## Testes e Validações
- [x] Testar fluxo completo de compra
- [x] Testar entrega automática de produtos
- [x] Testar isolamento de dados entre usuários
- [x] Validar sistema de estoque por linhas
- [x] Testar responsividade em diferentes dispositivos
- [x] Validar internacionalização
- [x] Testar painel administrativo completo

## Documentação e Entrega
- [x] Documentar funcionalidades principais
- [x] Criar checkpoint final
- [x] Preparar instruções de uso



## Ajustes Solicitados
- [x] Remover sistema de internacionalização (i18n)
- [x] Deixar interface apenas em português-BR
- [x] Remover seletor de idioma da interface



## Novos Ajustes
- [x] Unificar "Meus Produtos" e "Meus Pedidos" em uma única página
- [x] Remover página "Meus Pedidos" separada
- [x] Atualizar navegação para remover link duplicado



## Novos Recursos
- [x] Adicionar exibição do valor total gasto pelo usuário em "Minha Conta"



## Bugs a Corrigir
- [x] Corrigir erro de tags <a> aninhadas na navegação (Link do wouter já renderiza <a>)



## Integração Pushing Pay
- [x] Adicionar tabela de configurações no banco de dados
- [x] Criar página de configuração de pagamento no painel admin
- [x] Implementar campo para API key da Pushing Pay
- [x] Criar endpoint de webhook para receber notificações de pagamento
- [x] Integrar API da Pushing Pay no checkout
- [x] Implementar criação de pagamento PIX via Pushing Pay
- [x] Implementar verificação automática de pagamento
- [x] Criar sistema de entrega automática após confirmação de pagamento
- [x] Atualizar status do pedido automaticamente



## Bugs Reportados
- [x] Corrigir tags <a> aninhadas na página MyProducts
- [x] Investigar e corrigir erro "Insufficient stock" ao adicionar produtos



## Melhorias de Estoque
- [x] Exibir quantidade de estoque disponível na listagem de produtos
- [x] Exibir quantidade de estoque no modal de detalhes do produto
- [x] Desabilitar botão "Adicionar ao Carrinho" quando não houver estoque
- [x] Deixar botão transparente quando produto estiver sem estoque
- [x] Mostrar indicador "Sem estoque" quando quantidade for zero



## Gerenciamento de Estoque
- [x] Adicionar botão de excluir para cada item de estoque
- [x] Criar procedure para deletar item de estoque específico
- [x] Adicionar confirmação antes de excluir item de estoque



## Bugs Críticos
- [x] Corrigir erro "Invalid hook call" na página Home.tsx (trpc.useUtils() sendo chamado dentro de callback)



## Ajustes de Checkout
- [x] Remover opção de Cartão de Crédito do checkout (deixar apenas PIX)

