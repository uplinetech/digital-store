# Pushin Pay API - Documentação

## Endpoint de Geração de PIX

**URL**: `https://api.pushinpay.com.br/api/pix/cashIn`
**Método**: POST

### Headers
```
Authorization: Bearer {API_KEY}
Accept: application/json
Content-Type: application/json
```

### Body
```json
{
  "value": 1234,
  "webhook_url": "http://seuservico.com/webhook"
}
```

### Resposta
```json
{
  "qr_code": "00020126580014br.gov.bcb.pix...",
  "qr_code_base64": "data:image/png;base64,iVBORw0KGgoAAAANS..."
}
```

## Webhook

O webhook será chamado quando o pagamento for confirmado.

### Payload do Webhook (esperado)
```json
{
  "status": "paid",
  "transaction_id": "xxx",
  "value": 1234
}
```

## Notas
- API Key deve ser configurada no painel admin
- Webhook URL será o endpoint do nosso sistema
- QR Code retorna em formato base64 para exibição
- Código PIX "copia e cola" também é retornado

