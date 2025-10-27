import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Save, Eye, EyeOff } from "lucide-react";

export default function PaymentSettings() {
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Buscar API key existente
  const { data: setting, isLoading } = trpc.admin.getSetting.useQuery({ key: "pushinpay_api_key" });

  useEffect(() => {
    if (setting?.value) {
      setApiKey(setting.value);
    }
  }, [setting]);

  // Mutation para salvar
  const saveMutation = trpc.admin.upsertSetting.useMutation({
    onSuccess: () => {
      toast.success("Configurações salvas com sucesso!");
      setIsSaving(false);
    },
    onError: (error) => {
      toast.error(`Erro ao salvar: ${error.message}`);
      setIsSaving(false);
    },
  });

  const handleSave = async () => {
    if (!apiKey.trim()) {
      toast.error("Por favor, insira a API Key");
      return;
    }

    setIsSaving(true);
    saveMutation.mutate({
      key: "pushinpay_api_key",
      value: apiKey.trim(),
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Configurações de Pagamento</h1>

      <Card>
        <CardHeader>
          <CardTitle>Pushin Pay - API Key</CardTitle>
          <CardDescription>
            Configure sua API Key da Pushin Pay para processar pagamentos via PIX
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="apiKey">API Key</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="apiKey"
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Cole sua API Key aqui"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Obtenha sua API Key em{" "}
              <a
                href="https://app.pushinpay.com.br"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                app.pushinpay.com.br
              </a>
            </p>
          </div>

          <div className="pt-4">
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? "Salvando..." : "Salvar Configurações"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Informações do Webhook</CardTitle>
          <CardDescription>
            Configure este webhook na sua conta Pushin Pay
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>URL do Webhook</Label>
            <div className="flex gap-2">
              <Input
                readOnly
                value={`${window.location.origin}/api/webhook/pushinpay`}
                className="font-mono text-sm"
              />
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/api/webhook/pushinpay`);
                  toast.success("URL copiada!");
                }}
              >
                Copiar
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Esta URL deve ser configurada no painel da Pushin Pay para receber notificações de pagamento
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Como Configurar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <ol className="list-decimal list-inside space-y-2">
            <li>Acesse sua conta em <a href="https://app.pushinpay.com.br" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">app.pushinpay.com.br</a></li>
            <li>Navegue até as configurações de API</li>
            <li>Copie sua API Key e cole no campo acima</li>
            <li>Configure a URL do webhook no painel da Pushin Pay</li>
            <li>Salve as configurações</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}

