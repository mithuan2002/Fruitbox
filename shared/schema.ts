import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("customer"), // "business" or "customer"
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Business profiles
export const businesses = pgTable("businesses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  description: text("description"),
  phone: varchar("phone"),
  address: text("address"),
  pointsPerReferral: integer("points_per_referral").default(100),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Customer profiles (business owners' customers)
export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id), // Optional - only if customer creates account
  businessId: varchar("business_id").notNull().references(() => businesses.id),
  phone: varchar("phone").notNull(), // Primary identifier for phone-based access
  name: varchar("name"), // Optional customer name
  email: varchar("email"), // Optional email
  totalPoints: integer("total_points").notNull().default(0),
  totalReferrals: integer("total_referrals").notNull().default(0),
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }).notNull().default("0"),
  tier: varchar("tier").notNull().default("Bronze"), // Bronze, Silver, Gold, Platinum
  referralCode: varchar("referral_code").unique().notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  // Unique constraint: one customer per phone number per business
  index("customers_phone_business_idx").on(table.phone, table.businessId),
]);

// Offers created by businesses
export const offers = pgTable("offers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: varchar("business_id").notNull().references(() => businesses.id),
  title: varchar("title").notNull(),
  description: text("description"),
  discountType: varchar("discount_type").notNull(), // "percentage" or "fixed"
  discountValue: decimal("discount_value", { precision: 10, scale: 2 }).notNull(),
  pointsRequired: integer("points_required").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Coupons generated for offers
export const coupons = pgTable("coupons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: varchar("code").unique().notNull(),
  offerId: varchar("offer_id").notNull().references(() => offers.id),
  customerId: varchar("customer_id").notNull().references(() => customers.id),
  isUsed: boolean("is_used").default(false),
  usedAt: timestamp("used_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Referrals tracking
export const referrals = pgTable("referrals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referrerId: varchar("referrer_id").notNull().references(() => customers.id),
  referredCustomerId: varchar("referred_customer_id").references(() => customers.id),
  businessId: varchar("business_id").notNull().references(() => businesses.id),
  referralCode: varchar("referral_code").notNull(),
  status: varchar("status").default("pending"), // pending, completed, cancelled
  purchaseAmount: decimal("purchase_amount", { precision: 10, scale: 2 }),
  pointsEarned: integer("points_earned"),
  referredPhone: varchar("referred_phone"),
  referredEmail: varchar("referred_email"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Points transactions
export const pointTransactions = pgTable("point_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => customers.id),
  type: varchar("type").notNull(), // "earned", "redeemed", "expired"
  points: integer("points").notNull(),
  description: text("description"),
  referralId: varchar("referral_id").references(() => referrals.id),
  couponId: varchar("coupon_id").references(() => coupons.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// SMS campaigns
export const smsCampaigns = pgTable("sms_campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: varchar("business_id").notNull().references(() => businesses.id),
  name: varchar("name").notNull(),
  message: text("message").notNull(),
  recipientType: varchar("recipient_type").notNull(), // "all", "top_referrers", "new_customers"
  sentCount: integer("sent_count").default(0),
  status: varchar("status").default("draft"), // draft, sent, scheduled
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const userRelations = relations(users, ({ one }) => ({
  business: one(businesses, {
    fields: [users.id],
    references: [businesses.userId],
  }),
  customer: one(customers, {
    fields: [users.id],
    references: [customers.userId],
  }),
}));

export const businessRelations = relations(businesses, ({ one, many }) => ({
  user: one(users, {
    fields: [businesses.userId],
    references: [users.id],
  }),
  customers: many(customers),
  offers: many(offers),
  referrals: many(referrals),
  smsCampaigns: many(smsCampaigns),
}));

export const customerRelations = relations(customers, ({ one, many }) => ({
  user: one(users, {
    fields: [customers.userId],
    references: [users.id],
  }),
  business: one(businesses, {
    fields: [customers.businessId],
    references: [businesses.id],
  }),
  coupons: many(coupons),
  referralsMade: many(referrals, {
    relationName: "referrerReferrals",
  }),
  referralsReceived: many(referrals, {
    relationName: "referredReferrals",
  }),
  pointTransactions: many(pointTransactions),
}));

export const offerRelations = relations(offers, ({ one, many }) => ({
  business: one(businesses, {
    fields: [offers.businessId],
    references: [businesses.id],
  }),
  coupons: many(coupons),
}));

export const couponRelations = relations(coupons, ({ one }) => ({
  offer: one(offers, {
    fields: [coupons.offerId],
    references: [offers.id],
  }),
  customer: one(customers, {
    fields: [coupons.customerId],
    references: [customers.id],
  }),
}));

export const referralRelations = relations(referrals, ({ one, many }) => ({
  referrer: one(customers, {
    fields: [referrals.referrerId],
    references: [customers.id],
    relationName: "referrerReferrals",
  }),
  referredCustomer: one(customers, {
    fields: [referrals.referredCustomerId],
    references: [customers.id],
    relationName: "referredReferrals",
  }),
  business: one(businesses, {
    fields: [referrals.businessId],
    references: [businesses.id],
  }),
  pointTransactions: many(pointTransactions),
}));

export const pointTransactionRelations = relations(pointTransactions, ({ one }) => ({
  customer: one(customers, {
    fields: [pointTransactions.customerId],
    references: [customers.id],
  }),
  referral: one(referrals, {
    fields: [pointTransactions.referralId],
    references: [referrals.id],
  }),
  coupon: one(coupons, {
    fields: [pointTransactions.couponId],
    references: [coupons.id],
  }),
}));

export const smsCampaignRelations = relations(smsCampaigns, ({ one }) => ({
  business: one(businesses, {
    fields: [smsCampaigns.businessId],
    references: [businesses.id],
  }),
}));

// Insert schemas
export const insertBusinessSchema = createInsertSchema(businesses).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCustomerSchema = createInsertSchema(customers).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true, 
  totalPoints: true, 
  totalReferrals: true, 
  totalEarnings: true,
  tier: true,
  referralCode: true,
  isActive: true,
});

// Schema for phone-based customer lookup
export const phoneAccessSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  businessId: z.string().min(1, "Business ID is required"),
});
export const insertOfferSchema = createInsertSchema(offers).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCouponSchema = createInsertSchema(coupons).omit({ id: true, createdAt: true });
export const insertReferralSchema = createInsertSchema(referrals).omit({ id: true, createdAt: true });
export const insertPointTransactionSchema = createInsertSchema(pointTransactions).omit({ id: true, createdAt: true });
export const insertSmsCampaignSchema = createInsertSchema(smsCampaigns).omit({ id: true, createdAt: true });

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type Business = typeof businesses.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;
export type PhoneAccess = z.infer<typeof phoneAccessSchema>;
export type InsertOffer = z.infer<typeof insertOfferSchema>;
export type Offer = typeof offers.$inferSelect;
export type InsertCoupon = z.infer<typeof insertCouponSchema>;
export type Coupon = typeof coupons.$inferSelect;
export type InsertReferral = z.infer<typeof insertReferralSchema>;
export type Referral = typeof referrals.$inferSelect;
export type InsertPointTransaction = z.infer<typeof insertPointTransactionSchema>;
export type PointTransaction = typeof pointTransactions.$inferSelect;
export type InsertSmsCampaign = z.infer<typeof insertSmsCampaignSchema>;
export type SmsCampaign = typeof smsCampaigns.$inferSelect;
