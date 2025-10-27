import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { LanguageThemeToggle } from "@/components/LanguageThemeToggle";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { ShoppingCart, Package, User, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function Home() {
  const { user, loading, logout } = useAuth();
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const { data: products } = trpc.products.list.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();
  const { data: cartItems } = trpc.cart.list.useQuery(undefined, {
    enabled: !!user,
  });
  const utils = trpc.useUtils();

  const addToCartMutation = trpc.cart.add.useMutation({
    onSuccess: () => {
      utils.cart.list.invalidate();
      toast.success("Produto adicionado ao carrinho!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const removeFromCartMutation = trpc.cart.remove.useMutation({
    onSuccess: () => {
      utils.cart.list.invalidate();
      toast.success("Produto removido do carrinho!");
    },
  });

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(cents / 100);
  };

  const filteredProducts = selectedCategory
    ? products?.filter((p) => p.categoryId === selectedCategory)
    : products;

  const cartTotal = cartItems?.reduce(
    (sum, item) => sum + (item.productPrice || 0) * item.quantity,
    0
  ) || 0;

  const cartCount = cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const handleAddToCart = (productId: number) => {
    if (!user) {
      window.location.href = getLoginUrl();
      return;
    }
    addToCartMutation.mutate({ productId, quantity: 1 });
  };

  const handleBuyNow = (productId: number) => {
    if (!user) {
      window.location.href = getLoginUrl();
      return;
    }
    addToCartMutation.mutate(
      { productId, quantity: 1 },
      {
        onSuccess: () => {
          window.location.href = "/checkout";
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border backdrop-blur">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              {APP_LOGO && (
                <img src={APP_LOGO} alt={APP_TITLE} className="h-8 w-8" />
              )}
              <span className="font-bold text-xl">{APP_TITLE}</span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-foreground hover:text-primary transition-colors">
                Loja
              </Link>
              {user && (
                <>
                  <Link href="/my-products" className="text-foreground hover:text-primary transition-colors">
                    Minha Conta
                  </Link>
                  {user.role === "admin" && (
                    <Link href="/admin" className="text-foreground hover:text-primary transition-colors">
                      Admin
                    </Link>
                  )}
                </>
              )}
            </nav>

            <div className="flex items-center gap-2">
              <LanguageThemeToggle />
              {user ? (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative"
                    onClick={() => setCartOpen(true)}
                  >
                    <ShoppingCart className="h-5 w-5" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => logout()}>
                    <LogOut className="h-5 w-5" />
                  </Button>
                </>
              ) : (
                <Button onClick={() => (window.location.href = getLoginUrl())}>
                  Entrar
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-border">
              <nav className="flex flex-col gap-2">
                <Link href="/" className="px-4 py-2 hover:bg-accent rounded">
                  Loja
                </Link>
                {user && (
                  <>
                    <Link href="/my-products" className="px-4 py-2 hover:bg-accent rounded">
                      Minha Conta
                    </Link>
                    {user.role === "admin" && (
                      <Link href="/admin" className="px-4 py-2 hover:bg-accent rounded">
                        Admin
                      </Link>
                    )}
                  </>
                )}
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <div className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-3">
            <div className="flex gap-2 overflow-x-auto">
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(null)}
              >
                Todos
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={
                    selectedCategory === category.id ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                >
                  {category.name}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Products Grid */}
      <main className="container mx-auto px-4 py-8">
        {!filteredProducts || filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              Nenhum produto disponível no momento
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow bg-card"
              >
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-48 object-cover cursor-pointer"
                    onClick={() => setSelectedProduct(product)}
                  />
                ) : (
                  <div
                    className="w-full h-48 bg-muted flex items-center justify-center cursor-pointer"
                    onClick={() => setSelectedProduct(product)}
                  >
                    <Package className="h-16 w-16 text-muted-foreground" />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                    {product.description || "Sem descrição"}
                  </p>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl font-bold text-primary">
                      {formatCurrency(product.price)}
                    </span>
                  </div>
                  <div className="mb-4">
                    {(product as any).stockCount > 0 ? (
                      <span className="text-sm text-muted-foreground">
                        {(product as any).stockCount} {(product as any).stockCount === 1 ? 'unidade disponível' : 'unidades disponíveis'}
                      </span>
                    ) : (
                      <span className="text-sm text-destructive font-medium">
                        Sem estoque
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setSelectedProduct(product)}
                    >
                      Ver Detalhes
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={() => handleAddToCart(product.id)}
                      disabled={addToCartMutation.isPending || (product as any).stockCount === 0}
                      style={{
                        opacity: (product as any).stockCount === 0 ? 0.5 : 1,
                        cursor: (product as any).stockCount === 0 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      {(product as any).stockCount === 0 ? 'Indisponível' : 'Adicionar'}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Product Details Modal */}
      <Dialog
        open={!!selectedProduct}
        onOpenChange={(open) => !open && setSelectedProduct(null)}
      >
        <DialogContent className="max-w-3xl">
          {selectedProduct && (
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                {selectedProduct.imageUrl ? (
                  <img
                    src={selectedProduct.imageUrl}
                    alt={selectedProduct.name}
                    className="w-full rounded-lg"
                  />
                ) : (
                  <div className="w-full aspect-square bg-muted rounded-lg flex items-center justify-center">
                    <Package className="h-24 w-24 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    {selectedProduct.name}
                  </h2>
                  <p className="text-3xl font-bold text-primary mb-2">
                    {formatCurrency(selectedProduct.price)}
                  </p>
                  <div>
                    {(selectedProduct as any).stockCount > 0 ? (
                      <span className="text-sm text-muted-foreground">
                        ✅ {(selectedProduct as any).stockCount} {(selectedProduct as any).stockCount === 1 ? 'unidade disponível' : 'unidades disponíveis'}
                      </span>
                    ) : (
                      <span className="text-sm text-destructive font-medium">
                        ❌ Sem estoque
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Descrição</h3>
                  <p className="text-muted-foreground">
                    {selectedProduct.description || "Sem descrição disponível"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => handleAddToCart(selectedProduct.id)}
                    disabled={addToCartMutation.isPending || (selectedProduct as any).stockCount === 0}
                    style={{
                      opacity: (selectedProduct as any).stockCount === 0 ? 0.5 : 1,
                      cursor: (selectedProduct as any).stockCount === 0 ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    {(selectedProduct as any).stockCount === 0 ? 'Indisponível' : 'Adicionar ao Carrinho'}
                  </Button>
                  <Button
                    variant="default"
                    className="flex-1"
                    onClick={() => handleBuyNow(selectedProduct.id)}
                    disabled={addToCartMutation.isPending || (selectedProduct as any).stockCount === 0}
                    style={{
                      opacity: (selectedProduct as any).stockCount === 0 ? 0.5 : 1,
                      cursor: (selectedProduct as any).stockCount === 0 ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {(selectedProduct as any).stockCount === 0 ? 'Sem Estoque' : 'Comprar Agora'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cart Modal */}
      <Dialog open={cartOpen} onOpenChange={setCartOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Carrinho de Compras</DialogTitle>
          </DialogHeader>
          {!cartItems || cartItems.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Seu carrinho está vazio</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 border-b pb-4"
                >
                  {item.productImage ? (
                    <img
                      src={item.productImage}
                      alt={item.productName || ""}
                      className="h-16 w-16 object-cover rounded"
                    />
                  ) : (
                    <div className="h-16 w-16 bg-muted rounded flex items-center justify-center">
                      <Package className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="font-semibold">{item.productName}</h4>
                    <p className="text-sm text-muted-foreground">
                      Quantidade: {item.quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {formatCurrency((item.productPrice || 0) * item.quantity)}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        removeFromCartMutation.mutate({ cartItemId: item.id })
                      }
                    >
                      Remover
                    </Button>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between pt-4 border-t">
                <span className="text-lg font-semibold">Total:</span>
                <span className="text-2xl font-bold text-primary">
                  {formatCurrency(cartTotal)}
                </span>
              </div>
              <Button
                className="w-full"
                size="lg"
                onClick={() => {
                  setCartOpen(false);
                  window.location.href = "/checkout";
                }}
              >
                Finalizar Compra
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

