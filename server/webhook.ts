import { Router } from "express";
import * as db from "./db";
import { validateWebhook, PushinPayWebhookPayload } from "./pushinpay";

const router = Router();

/**
 * Webhook para receber notificações de pagamento da Pushin Pay
 */
router.post("/pushinpay", async (req, res) => {
  try {
    const payload = req.body;

    console.log("[Webhook] Pushin Pay notification received:", JSON.stringify(payload, null, 2));

    // Validar payload
    if (!validateWebhook(payload)) {
      console.error("[Webhook] Invalid payload format");
      return res.status(400).json({ error: "Invalid payload" });
    }

    // Buscar pedido pelo transaction_id (armazenado no paymentId)
    const orders = await db.getAllOrders();
    const order = orders.find(o => o.paymentId === payload.transaction_id);

    if (!order) {
      console.error(`[Webhook] Order not found for transaction_id: ${payload.transaction_id}`);
      return res.status(404).json({ error: "Order not found" });
    }

    // Verificar se o pagamento foi confirmado
    if (payload.status === "paid" || payload.status === "approved" || payload.status === "confirmed") {
      console.log(`[Webhook] Payment confirmed for order ${order.id}`);

      // Atualizar status do pedido para "paid"
      await db.updateOrderStatus(order.id, "paid");

      // Processar entrega automática
      const orderItems = await db.getOrderItems(order.id);

      for (const item of orderItems) {
        // Buscar um item de estoque disponível
        const stockItems = await db.getStockItemsByProduct(item.productId);
        const availableStock = stockItems.find((s: any) => s.status === "available");

        if (availableStock) {
          // Criar registro de compra (purchase) com o conteúdo do estoque
          await db.createPurchase({
            userId: order.userId,
            productId: item.productId,
            productName: item.productName,
            orderId: order.id,
            stockItemId: availableStock.id,
            deliveredContent: availableStock.content,
          });

          // Marcar item de estoque como entregue
          await db.markStockItemDelivered(availableStock.id, order.userId);

          console.log(`[Webhook] Product ${item.productId} delivered to user ${order.userId}`);
        } else {
          console.error(`[Webhook] No stock available for product ${item.productId}`);
        }
      }

      // Atualizar status do pedido para "delivered"
      await db.updateOrderStatus(order.id, "delivered");

      console.log(`[Webhook] Order ${order.id} fully processed and delivered`);

      return res.status(200).json({ success: true, message: "Payment processed" });
    } else {
      console.log(`[Webhook] Payment status: ${payload.status} for order ${order.id}`);
      return res.status(200).json({ success: true, message: "Status updated" });
    }
  } catch (error) {
    console.error("[Webhook] Error processing webhook:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

