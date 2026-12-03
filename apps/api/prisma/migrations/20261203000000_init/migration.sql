CREATE TYPE "Role" AS ENUM ('USER','ADMIN');
CREATE TYPE "Condition" AS ENUM ('NEW','USED');
CREATE TYPE "ProductStatus" AS ENUM ('DRAFT','ONLINE','SOLD');
CREATE TYPE "OrderStatus" AS ENUM ('PENDING','IN_PROGRESS','DELIVERED','CANCELLED');
CREATE TYPE "PaymentMethod" AS ENUM ('CARD','MOBILE_MONEY','BANK_TRANSFER');

CREATE TABLE "User" (
  "id" TEXT PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "passwordHash" TEXT NOT NULL, "fullName" TEXT NOT NULL,
  "phone" TEXT, "role" "Role" NOT NULL DEFAULT 'USER', "addressLine" TEXT, "city" TEXT,
  "country" TEXT NOT NULL DEFAULT 'Côte d''Ivoire', "verified" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "RefreshToken" (
  "id" TEXT PRIMARY KEY, "tokenHash" TEXT NOT NULL UNIQUE, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "expiresAt" TIMESTAMP(3) NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "Category" (
  "id" TEXT PRIMARY KEY, "name" TEXT NOT NULL, "slug" TEXT NOT NULL UNIQUE, "icon" TEXT,
  "parentId" TEXT REFERENCES "Category"("id") ON DELETE SET NULL
);
CREATE TABLE "Product" (
  "id" TEXT PRIMARY KEY, "title" TEXT NOT NULL, "description" TEXT NOT NULL, "price" INTEGER NOT NULL, "oldPrice" INTEGER,
  "condition" "Condition" NOT NULL DEFAULT 'NEW', "status" "ProductStatus" NOT NULL DEFAULT 'ONLINE',
  "stock" INTEGER NOT NULL DEFAULT 1, "delivery" TEXT NOT NULL DEFAULT 'Livraison partout en Côte d''Ivoire',
  "views" INTEGER NOT NULL DEFAULT 0,
  "sellerId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "categoryId" TEXT NOT NULL REFERENCES "Category"("id"),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "ProductImage" (
  "id" TEXT PRIMARY KEY, "url" TEXT NOT NULL, "position" INTEGER NOT NULL DEFAULT 0,
  "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE
);
CREATE TABLE "Favorite" (
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY ("userId","productId")
);
CREATE TABLE "CartItem" (
  "id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE, "quantity" INTEGER NOT NULL DEFAULT 1,
  UNIQUE ("userId","productId")
);
CREATE TABLE "Order" (
  "id" TEXT PRIMARY KEY, "number" TEXT NOT NULL UNIQUE, "buyerId" TEXT NOT NULL REFERENCES "User"("id"),
  "status" "OrderStatus" NOT NULL DEFAULT 'PENDING', "paymentMethod" "PaymentMethod" NOT NULL,
  "subtotal" INTEGER NOT NULL, "shipping" INTEGER NOT NULL, "total" INTEGER NOT NULL,
  "shipName" TEXT NOT NULL, "shipAddress" TEXT NOT NULL, "shipCity" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "OrderItem" (
  "id" TEXT PRIMARY KEY, "orderId" TEXT NOT NULL REFERENCES "Order"("id") ON DELETE CASCADE,
  "productId" TEXT REFERENCES "Product"("id") ON DELETE SET NULL, "sellerId" TEXT NOT NULL REFERENCES "User"("id"),
  "title" TEXT NOT NULL, "price" INTEGER NOT NULL, "quantity" INTEGER NOT NULL
);
CREATE TABLE "Review" (
  "id" TEXT PRIMARY KEY, "rating" INTEGER NOT NULL, "comment" TEXT,
  "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE,
  "authorId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE ("productId","authorId")
);
CREATE TABLE "Conversation" (
  "id" TEXT PRIMARY KEY, "buyerId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "sellerId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  UNIQUE ("buyerId","sellerId")
);
CREATE TABLE "Message" (
  "id" TEXT PRIMARY KEY, "conversationId" TEXT NOT NULL REFERENCES "Conversation"("id") ON DELETE CASCADE,
  "senderId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE, "body" TEXT NOT NULL,
  "readAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "RefreshToken_userId_idx" ON "RefreshToken"("userId");
CREATE INDEX "Product_status_categoryId_idx" ON "Product"("status","categoryId");
CREATE INDEX "Product_sellerId_idx" ON "Product"("sellerId");
CREATE INDEX "Product_price_idx" ON "Product"("price");
CREATE INDEX "ProductImage_productId_idx" ON "ProductImage"("productId");
CREATE INDEX "Order_buyerId_createdAt_idx" ON "Order"("buyerId","createdAt");
CREATE INDEX "OrderItem_sellerId_idx" ON "OrderItem"("sellerId");
CREATE INDEX "Message_conversationId_createdAt_idx" ON "Message"("conversationId","createdAt");
