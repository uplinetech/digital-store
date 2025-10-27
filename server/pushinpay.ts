import { getSetting } from "./db";

export interface PushinPayPixRequest {
  value: number;
  webhook_url: string;
}

export interface PushinPayPixResponse {
  qr_code: string;
  qr_code_base64: string;
  transaction_id?: string;
}

export interface PushinPayWebhookPayload {
  status: string;
  transaction_id: string;
  value: number;
  [key: string]: any;
}

/**
 * Cria um pagamento PIX via Pushin Pay
 */
export async function createPixPayment(value: number, webhookUrl: string): Promise<PushinPayPixResponse> {
  const apiKeySetting = await getSetting("pushinpay_api_key");
  
  if (!apiKeySetting?.value) {
    throw new Error("Pushin Pay API Key não configurada");
  }

  const response = await fetch("https://api.pushinpay.com.br/api/pix/cashIn", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKeySetting.value}`,
      "Accept": "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      value,
      webhook_url: webhookUrl,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erro ao criar pagamento PIX: ${response.status} - ${errorText}`);
  }

  return await response.json();
}

/**
 * Valida se o webhook é da Pushin Pay
 * (Adicione validação de assinatura se a Pushin Pay fornecer)
 */
export function validateWebhook(payload: any): payload is PushinPayWebhookPayload {
  return (
    typeof payload === "object" &&
    typeof payload.status === "string" &&
    typeof payload.transaction_id === "string" &&
    typeof payload.value === "number"
  );
}

