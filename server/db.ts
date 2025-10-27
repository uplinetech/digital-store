import { eq, desc, sql, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  settings,
  categories, 
  products, 
  stockItems, 
  orders, 
  orderItems, 
  purchases, 
  cartItems,
  InsertCategory,
  InsertProduct,
  InsertStockItem,
  InsertOrder,
  InsertOrderItem,
  InsertPurchase,
  InsertCartItem
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER FUNCTIONS ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ CATEGORY FUNCTIONS ============

export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(categories).where(eq(categories.isActive, true)).orderBy(categories.name);
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCategory(category: InsertCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(categories).values(category);
}

export async function updateCategory(id: number, category: Partial<InsertCategory>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(categories).set(category).where(eq(categories.id, id));
}

export async function deleteCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(categories).set({ isActive: false }).where(eq(categories.id, id));
}

// ============ PRODUCT FUNCTIONS ============

export async function getAllProducts() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(products).where(eq(products.isActive, true)).orderBy(desc(products.createdAt));
}

export async function getProductsByCategory(categoryId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(products)
    .where(and(eq(products.categoryId, categoryId), eq(products.isActive, true)))
    .orderBy(desc(products.createdAt));
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createProduct(product: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(products).values(product);
}

export async function updateProduct(id: number, product: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(products).set(product).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(products).set({ isActive: false }).where(eq(products.id, id));
}

// ============ STOCK FUNCTIONS ============

export async function getAvailableStockCount(productId: number) {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` })
    .from(stockItems)
    .where(and(eq(stockItems.productId, productId), eq(stockItems.isDelivered, false)));
  
  return result[0]?.count || 0;
}

export async function getStockItemsByProduct(productId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(stockItems)
    .where(eq(stockItems.productId, productId))
    .orderBy(desc(stockItems.createdAt));
}

export async function addStockItems(productId: number, contents: string[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const items: InsertStockItem[] = contents.map(content => ({
    productId,
    content: content.trim(),
    isDelivered: false,
  }));
  
  await db.insert(stockItems).values(items);
}

export async function getAvailableStockItem(productId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(stockItems)
    .where(and(eq(stockItems.productId, productId), eq(stockItems.isDelivered, false)))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function markStockItemDelivered(stockItemId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(stockItems)
    .set({ isDelivered: true, deliveredTo: userId, deliveredAt: new Date() })
    .where(eq(stockItems.id, stockItemId));
}

export async function deleteStockItem(stockItemId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(stockItems).where(eq(stockItems.id, stockItemId));
}

// ============ CART FUNCTIONS ============

export async function getCartItems(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    id: cartItems.id,
    userId: cartItems.userId,
    productId: cartItems.productId,
    quantity: cartItems.quantity,
    createdAt: cartItems.createdAt,
    updatedAt: cartItems.updatedAt,
    productName: products.name,
    productPrice: products.price,
    productImage: products.imageUrl,
  })
  .from(cartItems)
  .leftJoin(products, eq(cartItems.productId, products.id))
  .where(eq(cartItems.userId, userId));
  
  return result;
}

export async function addToCart(userId: number, productId: number, quantity: number = 1) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if item already exists in cart
  const existing = await db.select().from(cartItems)
    .where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)))
    .limit(1);
  
  if (existing.length > 0) {
    // Update quantity
    await db.update(cartItems)
      .set({ quantity: existing[0].quantity + quantity })
      .where(eq(cartItems.id, existing[0].id));
  } else {
    // Insert new item
    await db.insert(cartItems).values({ userId, productId, quantity });
  }
}

export async function removeFromCart(userId: number, cartItemId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(cartItems)
    .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
}

export async function clearCart(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(cartItems).where(eq(cartItems.userId, userId));
}

// ============ ORDER FUNCTIONS ============

export async function createOrder(order: InsertOrder): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(orders).values(order);
  // Get the last inserted order to return its ID
  const lastOrder = await db.select().from(orders).orderBy(desc(orders.id)).limit(1);
  return lastOrder[0]?.id || 0;
}

export async function addOrderItem(orderItem: InsertOrderItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(orderItems).values(orderItem);
}

export async function getOrderById(orderId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getOrdersByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));
}

export async function getAllOrders() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function updateOrderStatus(orderId: number, status: "pending" | "paid" | "delivered" | "cancelled", additionalData?: Record<string, any>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updateData: any = { status };
  
  if (status === "paid" && !additionalData?.paidAt) {
    updateData.paidAt = new Date();
  }
  if (status === "delivered" && !additionalData?.deliveredAt) {
    updateData.deliveredAt = new Date();
  }
  
  if (additionalData) {
    Object.assign(updateData, additionalData);
  }
  
  await db.update(orders).set(updateData).where(eq(orders.id, orderId));
}

export async function updateOrderPaymentId(orderId: number, paymentId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(orders).set({ paymentId }).where(eq(orders.id, orderId));
}

// ============ PURCHASE FUNCTIONS ============

export async function createPurchase(purchase: InsertPurchase) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(purchases).values(purchase);
}

export async function getPurchasesByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(purchases)
    .where(eq(purchases.userId, userId))
    .orderBy(desc(purchases.createdAt));
}

export async function getPurchasesByOrder(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(purchases).where(eq(purchases.orderId, orderId));
}

// ============ STATISTICS FUNCTIONS ============

export async function getSalesStats() {
  const db = await getDb();
  if (!db) return { totalOrders: 0, totalRevenue: 0, totalProducts: 0 };
  
  const totalOrdersResult = await db.select({ count: sql<number>`count(*)` })
    .from(orders)
    .where(eq(orders.status, "delivered"));
  
  const totalRevenueResult = await db.select({ sum: sql<number>`COALESCE(sum(totalAmount), 0)` })
    .from(orders)
    .where(eq(orders.status, "delivered"));
  
  const totalProductsResult = await db.select({ count: sql<number>`count(*)` })
    .from(purchases);
  
  return {
    totalOrders: totalOrdersResult[0]?.count || 0,
    totalRevenue: totalRevenueResult[0]?.sum || 0,
    totalProducts: totalProductsResult[0]?.count || 0,
  };
}

// ============ SETTINGS FUNCTIONS ============

export async function getSetting(key: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function upsertSetting(key: string, value: string) {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(settings).values({ key, value })
    .onDuplicateKeyUpdate({ set: { value, updatedAt: new Date() } });
}

export async function deleteSetting(key: string) {
  const db = await getDb();
  if (!db) return;
  await db.delete(settings).where(eq(settings.key, key));
}

