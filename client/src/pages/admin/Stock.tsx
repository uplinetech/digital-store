import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Package, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function Stock() {
  const [open, setOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );
  const [viewingProductId, setViewingProductId] = useState<number | null>(null);

  const { data: products } = trpc.products.list.useQuery();
  const { data: stockItems } = trpc.stock.listByProduct.useQuery(
    { productId: viewingProductId! },
    { enabled: !!viewingProductId }
  );
  const utils = trpc.useUtils();

  const deleteStockMutation = trpc.stock.deleteItem.useMutation({
    onSuccess: () => {
      utils.stock.listByProduct.invalidate();
      utils.products.list.invalidate();
      toast.success("Item de estoque excluído com sucesso!");
    },
    onError: (error) => {
      toast.error(`Erro ao excluir: ${error.message}`);
    },
  });

  const addStockMutation = trpc.stock.addItems.useMutation({
    onSuccess: (data) => {
      utils.stock.listByProduct.invalidate();
      utils.products.list.invalidate();
      setOpen(false);
      setSelectedProductId(null);
      toast.success(`${data.count} itens adicionados ao estoque!`);
    },
    onError: (error) => {
      toast.error(`Erro ao adicionar estoque: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedProductId) {
      toast.error("Selecione um produto");
      return;
    }

    const formData = new FormData(e.currentTarget);
    const items = formData.get("items") as string;

    addStockMutation.mutate({
      productId: selectedProductId,
      items,
    });
  };

  const getStockCount = (productId: number) => {
    if (viewingProductId === productId && stockItems) {
      return stockItems.filter((item) => !item.isDelivered).length;
    }
    return 0;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Gerenciamento de Estoque</h1>
            <p className="text-muted-foreground">
              Adicione e gerencie o estoque de produtos digitais
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Estoque
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Adicionar Itens ao Estoque</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="productId">Produto</Label>
                  <Select
                    value={selectedProductId?.toString()}
                    onValueChange={(value) =>
                      setSelectedProductId(parseInt(value))
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um produto" />
                    </SelectTrigger>
                    <SelectContent>
                      {products?.map((product) => (
                        <SelectItem key={product.id} value={product.id.toString()}>
                          {product.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="items">
                    Itens de Estoque (uma linha por item)
                  </Label>
                  <Textarea
                    id="items"
                    name="items"
                    rows={10}
                    required
                    placeholder="Cole aqui os links, códigos ou conteúdos dos produtos digitais.&#10;Cada linha representa um item único que será entregue.&#10;&#10;Exemplo:&#10;https://drive.google.com/file/d/abc123&#10;https://drive.google.com/file/d/def456&#10;CODIGO-ATIVACAO-001&#10;CODIGO-ATIVACAO-002"
                    className="font-mono text-sm"
                  />
                  <p className="text-sm text-muted-foreground">
                    Cada linha representa um item único. Após a compra, um item
                    será entregue automaticamente ao cliente e removido do
                    estoque disponível.
                  </p>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setOpen(false);
                      setSelectedProductId(null);
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={addStockMutation.isPending}>
                    Adicionar ao Estoque
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Produtos e Estoque</h2>
          {!products || products.length === 0 ? (
            <div className="text-center py-12 border rounded-lg">
              <p className="text-muted-foreground">
                Nenhum produto cadastrado. Cadastre produtos primeiro.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {products.map((product) => {
                const isViewing = viewingProductId === product.id;
                const availableStock = isViewing
                  ? stockItems?.filter((item) => !item.isDelivered).length || 0
                  : 0;
                const deliveredStock = isViewing
                  ? stockItems?.filter((item) => item.isDelivered).length || 0
                  : 0;

                return (
                  <div key={product.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-12 w-12 object-cover rounded"
                          />
                        ) : (
                          <div className="h-12 w-12 bg-muted rounded flex items-center justify-center">
                            <Package className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold">{product.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {product.slug}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant={isViewing ? "secondary" : "outline"}
                        onClick={() =>
                          setViewingProductId(isViewing ? null : product.id)
                        }
                      >
                        {isViewing ? "Ocultar Estoque" : "Ver Estoque"}
                      </Button>
                    </div>

                    {isViewing && (
                      <div className="mt-4 space-y-4">
                        <div className="flex gap-4">
                          <div className="flex-1 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                            <p className="text-sm text-muted-foreground">
                              Disponível
                            </p>
                            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                              {availableStock}
                            </p>
                          </div>
                          <div className="flex-1 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                            <p className="text-sm text-muted-foreground">
                              Entregue
                            </p>
                            <p className="text-2xl font-bold">
                              {deliveredStock}
                            </p>
                          </div>
                        </div>

                        {stockItems && stockItems.length > 0 ? (
                          <div className="border rounded-lg overflow-hidden">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Conteúdo</TableHead>
                                  <TableHead>Status</TableHead>
                                  <TableHead>Data</TableHead>
                                  <TableHead className="w-[100px]">Ações</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {stockItems.map((item: any) => (
                                  <TableRow key={item.id}>
                                    <TableCell className="font-mono text-sm max-w-md truncate">
                                      {item.content}
                                    </TableCell>
                                    <TableCell>
                                      {item.isDelivered ? (
                                        <Badge variant="secondary">
                                          Entregue
                                        </Badge>
                                      ) : (
                                        <Badge variant="default">
                                          Disponível
                                        </Badge>
                                      )}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground text-sm">
                                      {item.deliveredAt
                                        ? new Date(
                                            item.deliveredAt
                                          ).toLocaleDateString("pt-BR")
                                        : new Date(
                                            item.createdAt
                                          ).toLocaleDateString("pt-BR")}
                                    </TableCell>
                                    <TableCell>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          if (window.confirm('Tem certeza que deseja excluir este item de estoque?')) {
                                            deleteStockMutation.mutate({ stockItemId: item.id });
                                          }
                                        }}
                                        disabled={deleteStockMutation.isPending}
                                      >
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        ) : (
                          <div className="text-center py-8 border rounded-lg">
                            <p className="text-muted-foreground">
                              Nenhum item no estoque
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

