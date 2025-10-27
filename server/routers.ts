import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { createPixPayment } from "./pushinpay";
import { storagePut } from "./storage";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCategoryById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string(),
        nameEn: z.string().optional(),
        description: z.string().optional(),
        descriptionEn: z.string().optional(),
        slug: z.string(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createCategory(input);
        return { success: true };
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        nameEn: z.string().optional(),
        description: z.string().optional(),
        descriptionEn: z.string().optional(),
        slug: z.string().optional(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCategory(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCategory(input.id);
        return { success: true };
      }),
  }),

  products: router({
    list: publicProcedure.query(async () => {
      const products = await db.getAllProducts();
      // Adicionar contagem de estoque para cada produto
      const productsWithStock = await Promise.all(
        products.map(async (product) => {
          const stockCount = await db.getAvailableStockCount(product.id);
          return { ...product, stockCount };
        })
      );
      return productsWithStock;
    }),
    
    listByCategory: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return await db.getProductsByCategory(input.categoryId);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProductById(input.id);
      }),
    
    getWithStock: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const product = await db.getProductById(input.id);
        if (!product) return null;
        
        const stockCount = await db.getAvailableStockCount(input.id);
        return { ...product, stockCount };
      }),
    
    create: adminProcedure
      .input(z.object({
        categoryId: z.number(),
        name: z.string(),
        nameEn: z.string().optional(),
        description: z.string().optional(),
        descriptionEn: z.string().optional(),
        slug: z.string(),
        price: z.number(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createProduct(input);
        return { success: true };
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        categoryId: z.number().optional(),
        name: z.string().optional(),
        nameEn: z.string().optional(),
        description: z.string().optional(),
        descriptionEn: z.string().optional(),
        slug: z.string().optional(),
        price: z.number().optional(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateProduct(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteProduct(input.id);
        return { success: true };
      }),
    
    uploadImage: adminProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(), // base64
        contentType: z.string(),
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.fileData, 'base64');
        const randomSuffix = Math.random().toString(36).substring(7);
        const fileKey = `products/${input.fileName}-${randomSuffix}`;
        
        const { url } = await storagePut(fileKey, buffer, input.contentType);
        return { url };
      }),
  }),

  stock: router({
    listByProduct: adminProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return await db.getStockItemsByProduct(input.productId);
      }),
    
    deleteItem: adminProcedure
      .input(z.object({ stockItemId: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteStockItem(input.stockItemId);
        return { success: true };
      }),
    
    getAvailableCount: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return await db.getAvailableStockCount(input.productId);
      }),
    
    addItems: adminProcedure
      .input(z.object({
        productId: z.number(),
        items: z.string(), // Multi-line text, each line is one item
      }))
      .mutation(async ({ input }) => {
        const lines = input.items.split('\n').filter(line => line.trim().length > 0);
        if (lines.length === 0) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'No items provided' });
        }
        
        await db.addStockItems(input.productId, lines);
        return { success: true, count: lines.length };
      }),
  }),

  cart: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getCartItems(ctx.user.id);
    }),
    
    createPayment: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.orderId);
        if (!order) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
        }
        
        if (order.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        // Criar pagamento PIX via Pushin Pay
        const webhookUrl = `${process.env.VITE_APP_URL || 'http://localhost:3000'}/api/webhook/pushinpay`;
        const pixData = await createPixPayment(order.totalAmount, webhookUrl);
        
        // Atualizar pedido com transaction_id
        await db.updateOrderPaymentId(order.id, pixData.transaction_id || '');
        
        return {
          qrCode: pixData.qr_code,
          qrCodeBase64: pixData.qr_code_base64,
          transactionId: pixData.transaction_id,
        };
      }),
    
    add: protectedProcedure
      .input(z.object({ productId: z.number(), quantity: z.number() }))
      .mutation(async ({ ctx, input }) => {
        // Check if product exists
        const product = await db.getProductById(input.productId);
        if (!product) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' });
        }
        
        // Adicionar ao carrinho (verificação de estoque será feita no checkout)
        await db.addToCart(ctx.user.id, input.productId, input.quantity);
        return { success: true };
      }),
    
    remove: protectedProcedure
      .input(z.object({ cartItemId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.removeFromCart(ctx.user.id, input.cartItemId);
        return { success: true };
      }),
    
    clear: protectedProcedure.mutation(async ({ ctx }) => {
      await db.clearCart(ctx.user.id);
      return { success: true };
    }),
  }),

  orders: router({
    create: protectedProcedure
      .input(z.object({
        items: z.array(z.object({
          productId: z.number(),
          quantity: z.number(),
        })),
      }))
      .mutation(async ({ ctx, input }) => {
        // Validate all products and calculate total
        let totalAmount = 0;
        const orderItemsData = [];
        
        for (const item of input.items) {
          const product = await db.getProductById(item.productId);
          if (!product) {
            throw new TRPCError({ code: 'NOT_FOUND', message: `Product ${item.productId} not found` });
          }
          
          const stockCount = await db.getAvailableStockCount(item.productId);
          if (stockCount < item.quantity) {
            throw new TRPCError({ 
              code: 'BAD_REQUEST', 
              message: `Insufficient stock for ${product.name}` 
            });
          }
          
          totalAmount += product.price * item.quantity;
          orderItemsData.push({
            productId: product.id,
            productName: product.name,
            price: product.price,
            quantity: item.quantity,
          });
        }
        
        // Create order
        const orderId = await db.createOrder({
          userId: ctx.user.id,
          totalAmount,
          status: "pending",
        });
        
        // Add order items
        for (const itemData of orderItemsData) {
          await db.addOrderItem({
            orderId,
            ...itemData,
          });
        }
        
        return { orderId, totalAmount };
      }),
    
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getOrdersByUser(ctx.user.id);
    }),
    
    listAll: adminProcedure.query(async () => {
      return await db.getAllOrders();
    }),
    
    getById: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .query(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.orderId);
        if (!order) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
        }
        
        // Check ownership unless admin
        if (ctx.user.role !== 'admin' && order.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        const items = await db.getOrderItems(input.orderId);
        return { ...order, items };
      }),
    
    confirmPayment: protectedProcedure
      .input(z.object({
        orderId: z.number(),
        paymentId: z.string(),
        paymentMethod: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.orderId);
        if (!order) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
        }
        
        if (order.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        if (order.status !== 'pending') {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Order already processed' });
        }
        
        // Update order status to paid
        await db.updateOrderStatus(input.orderId, 'paid', {
          paymentId: input.paymentId,
          paymentMethod: input.paymentMethod,
        });
        
        // Deliver products automatically
        const items = await db.getOrderItems(input.orderId);
        
        for (const item of items) {
          for (let i = 0; i < item.quantity; i++) {
            const stockItem = await db.getAvailableStockItem(item.productId);
            if (!stockItem) {
              throw new TRPCError({ 
                code: 'INTERNAL_SERVER_ERROR', 
                message: `No stock available for ${item.productName}` 
              });
            }
            
            // Mark stock item as delivered
            await db.markStockItemDelivered(stockItem.id, ctx.user.id);
            
            // Create purchase record
            await db.createPurchase({
              userId: ctx.user.id,
              orderId: input.orderId,
              productId: item.productId,
              stockItemId: stockItem.id,
              productName: item.productName,
              deliveredContent: stockItem.content,
            });
          }
        }
        
        // Update order status to delivered
        await db.updateOrderStatus(input.orderId, 'delivered');
        
        // Clear cart
        await db.clearCart(ctx.user.id);
        
        return { success: true };
      }),
  }),

  purchases: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getPurchasesByUser(ctx.user.id);
    }),
    
    getByOrder: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .query(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.orderId);
        if (!order) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
        }
        
        if (order.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        return await db.getPurchasesByOrder(input.orderId);
      }),
  }),

  admin: router({
    stats: adminProcedure.query(async () => {
      return await db.getSalesStats();
    }),
    
    getSetting: adminProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        return await db.getSetting(input.key);
      }),
    
    upsertSetting: adminProcedure
      .input(z.object({ key: z.string(), value: z.string() }))
      .mutation(async ({ input }) => {
        await db.upsertSetting(input.key, input.value);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;

