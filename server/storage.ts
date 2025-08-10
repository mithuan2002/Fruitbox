import {
  users,
  businesses,
  customers,
  offers,
  coupons,
  referrals,
  pointTransactions,
  smsCampaigns,
  type User,
  type UpsertUser,
  type InsertBusiness,
  type Business,
  type InsertCustomer,
  type Customer,
  type InsertOffer,
  type Offer,
  type InsertCoupon,
  type Coupon,
  type InsertReferral,
  type Referral,
  type InsertPointTransaction,
  type PointTransaction,
  type InsertSmsCampaign,
  type SmsCampaign,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, sum } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Business operations
  createBusiness(business: InsertBusiness): Promise<Business>;
  getBusinessByUserId(userId: string): Promise<Business | undefined>;
  getBusinessById(businessId: string): Promise<Business | null>;
  updateBusiness(id: string, updates: Partial<InsertBusiness>): Promise<Business>;

  // Customer operations
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  createSmsCustomer(data: { phone: string; businessId: string; referralCode: string }): Promise<Customer>;
  getCustomerByUserId(userId: string): Promise<Customer | undefined>;
  getCustomerByPhone(phone: string): Promise<Customer | null>;
  getCustomerByReferralCode(code: string): Promise<Customer | undefined>;
  getCustomersByBusinessId(businessId: string): Promise<Customer[]>;
  updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer>;

  // Offer operations
  createOffer(offer: InsertOffer): Promise<Offer>;
  getOffersByBusinessId(businessId: string): Promise<Offer[]>;
  getOfferById(id: string): Promise<Offer | undefined>;
  getOfferByCode(offerCode: string): Promise<Offer | null>;
  getAvailableOffers(businessId: string, customerPoints: number): Promise<Offer[]>;
  updateOffer(id: string, updates: Partial<InsertOffer>): Promise<Offer>;

  // Coupon operations
  createCoupon(coupon: InsertCoupon): Promise<Coupon>;
  getCouponByCode(code: string): Promise<Coupon | undefined>;
  getCouponsByCustomerId(customerId: string): Promise<Coupon[]>;
  updateCoupon(id: string, updates: Partial<InsertCoupon>): Promise<Coupon>;

  // Referral operations
  createReferral(referral: InsertReferral): Promise<Referral>;
  getReferralsByReferrerId(referrerId: string): Promise<Referral[]>;
  getReferralsByBusinessId(businessId: string): Promise<Referral[]>;
  updateReferral(id: string, updates: Partial<InsertReferral>): Promise<Referral>;

  // Point transaction operations
  createPointTransaction(transaction: InsertPointTransaction): Promise<PointTransaction>;
  getPointTransactionsByCustomerId(customerId: string): Promise<PointTransaction[]>;

  // SMS campaign operations
  createSmsCampaign(campaign: InsertSmsCampaign): Promise<SmsCampaign>;
  getSmsCampaignsByBusinessId(businessId: string): Promise<SmsCampaign[]>;
  updateSmsCampaign(id: string, updates: Partial<InsertSmsCampaign>): Promise<SmsCampaign>;

  // Analytics operations
  getBusinessStats(businessId: string): Promise<{
    totalReferrals: number;
    totalRevenue: string;
    activeCustomers: number;
    conversionRate: string;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Business operations
  async createBusiness(business: InsertBusiness): Promise<Business> {
    const [newBusiness] = await db.insert(businesses).values(business).returning();
    return newBusiness;
  }

  async getBusinessByUserId(userId: string): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.userId, userId));
    return business;
  }

  async getBusinessById(businessId: string): Promise<Business | null> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, businessId));
    return business || null;
  }

  async updateBusiness(id: string, updates: Partial<InsertBusiness>): Promise<Business> {
    const [business] = await db
      .update(businesses)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(businesses.id, id))
      .returning();
    return business;
  }

  // Customer operations
  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    // Generate a unique referral code
    const referralCode = `REF${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
    const customerData = { ...customer, referralCode };
    const [newCustomer] = await db.insert(customers).values(customerData).returning();
    return newCustomer;
  }

  async createSmsCustomer(data: { phone: string; businessId: string; referralCode: string }): Promise<Customer> {
    // Create a temporary user ID for SMS-only customers
    const tempUserId = `sms_${data.phone.replace(/\D/g, '')}_${Date.now()}`;

    const [newCustomer] = await db.insert(customers).values({
      userId: tempUserId,
      businessId: data.businessId,
      phone: data.phone,
      referralCode: data.referralCode,
      totalPoints: 0,
      totalReferrals: 0,
      totalEarnings: "0",
      tier: "Bronze",
    }).returning();
    return newCustomer;
  }

  async getCustomerByUserId(userId: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.userId, userId));
    return customer;
  }

  async getCustomerByPhone(phone: string): Promise<Customer | null> {
    const [customer] = await db.select().from(customers).where(eq(customers.phone, phone));
    return customer || null;
  }


  async getCustomerByReferralCode(code: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.referralCode, code));
    return customer;
  }

  async getCustomersByBusinessId(businessId: string): Promise<Customer[]> {
    return await db.select().from(customers).where(eq(customers.businessId, businessId));
  }

  async updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer> {
    const [customer] = await db
      .update(customers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(customers.id, id))
      .returning();
    return customer;
  }

  // Offer operations
  async createOffer(offer: InsertOffer): Promise<Offer> {
    const [newOffer] = await db.insert(offers).values(offer).returning();
    return newOffer;
  }

  async getOffersByBusinessId(businessId: string): Promise<Offer[]> {
    return await db.select().from(offers).where(eq(offers.businessId, businessId)).orderBy(desc(offers.createdAt));
  }

  async getOfferById(id: string): Promise<Offer | undefined> {
    const [offer] = await db.select().from(offers).where(eq(offers.id, id));
    return offer;
  }

  async getOfferByCode(offerCode: string): Promise<Offer | null> {
    // For now, use offer ID as code. In production, you might want a separate code field
    const [offer] = await db.select().from(offers).where(eq(offers.id, offerCode));
    return offer || null;
  }

  async getAvailableOffers(businessId: string, customerPoints: number): Promise<Offer[]> {
    return await db.select().from(offers)
      .where(and(
        eq(offers.businessId, businessId),
        eq(offers.isActive, true)
      ))
      .orderBy(offers.pointsRequired);
  }

  async updateOffer(id: string, updates: Partial<InsertOffer>): Promise<Offer> {
    const [offer] = await db
      .update(offers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(offers.id, id))
      .returning();
    return offer;
  }

  // Coupon operations
  async createCoupon(coupon: InsertCoupon): Promise<Coupon> {
    const [newCoupon] = await db.insert(coupons).values(coupon).returning();
    return newCoupon;
  }

  async getCouponByCode(code: string): Promise<Coupon | undefined> {
    const [coupon] = await db.select().from(coupons).where(eq(coupons.code, code));
    return coupon;
  }

  async getCouponsByCustomerId(customerId: string): Promise<Coupon[]> {
    return await db.select().from(coupons).where(eq(coupons.customerId, customerId)).orderBy(desc(coupons.createdAt));
  }

  async updateCoupon(id: string, updates: Partial<InsertCoupon>): Promise<Coupon> {
    const [coupon] = await db
      .update(coupons)
      .set(updates)
      .where(eq(coupons.id, id))
      .returning();
    return coupon;
  }

  // Referral operations
  async createReferral(referral: InsertReferral): Promise<Referral> {
    const [newReferral] = await db.insert(referrals).values(referral).returning();
    return newReferral;
  }

  async getReferralsByReferrerId(referrerId: string): Promise<Referral[]> {
    return await db.select().from(referrals).where(eq(referrals.referrerId, referrerId)).orderBy(desc(referrals.createdAt));
  }

  async getReferralsByBusinessId(businessId: string): Promise<Referral[]> {
    return await db.select().from(referrals).where(eq(referrals.businessId, businessId)).orderBy(desc(referrals.createdAt));
  }

  async updateReferral(id: string, updates: Partial<InsertReferral>): Promise<Referral> {
    const [referral] = await db
      .update(referrals)
      .set(updates)
      .where(eq(referrals.id, id))
      .returning();
    return referral;
  }

  // Point transaction operations
  async createPointTransaction(transaction: InsertPointTransaction): Promise<PointTransaction> {
    const [newTransaction] = await db.insert(pointTransactions).values(transaction).returning();
    return newTransaction;
  }

  async getPointTransactionsByCustomerId(customerId: string): Promise<PointTransaction[]> {
    return await db.select().from(pointTransactions).where(eq(pointTransactions.customerId, customerId)).orderBy(desc(pointTransactions.createdAt));
  }

  // SMS campaign operations
  async createSmsCampaign(campaign: InsertSmsCampaign): Promise<SmsCampaign> {
    const [newCampaign] = await db.insert(smsCampaigns).values(campaign).returning();
    return newCampaign;
  }

  async getSmsCampaignsByBusinessId(businessId: string): Promise<SmsCampaign[]> {
    return await db.select().from(smsCampaigns).where(eq(smsCampaigns.businessId, businessId)).orderBy(desc(smsCampaigns.createdAt));
  }

  async updateSmsCampaign(id: string, updates: Partial<InsertSmsCampaign>): Promise<SmsCampaign> {
    const [campaign] = await db
      .update(smsCampaigns)
      .set(updates)
      .where(eq(smsCampaigns.id, id))
      .returning();
    return campaign;
  }

  // Analytics operations
  async getBusinessStats(businessId: string): Promise<{
    totalReferrals: number;
    totalRevenue: string;
    activeCustomers: number;
    conversionRate: string;
  }> {
    const [totalReferrals] = await db
      .select({ count: sql<number>`count(*)` })
      .from(referrals)
      .where(eq(referrals.businessId, businessId));

    const [revenueResult] = await db
      .select({ total: sum(referrals.purchaseAmount) })
      .from(referrals)
      .where(and(eq(referrals.businessId, businessId), eq(referrals.status, "completed")));

    const [activeCustomers] = await db
      .select({ count: sql<number>`count(*)` })
      .from(customers)
      .where(eq(customers.businessId, businessId));

    const [completedReferrals] = await db
      .select({ count: sql<number>`count(*)` })
      .from(referrals)
      .where(and(eq(referrals.businessId, businessId), eq(referrals.status, "completed")));

    const conversionRate = totalReferrals.count > 0 ?
      ((completedReferrals.count / totalReferrals.count) * 100).toFixed(1) : "0.0";

    return {
      totalReferrals: totalReferrals.count,
      totalRevenue: revenueResult.total || "0",
      activeCustomers: activeCustomers.count,
      conversionRate,
    };
  }
}

export const storage = new DatabaseStorage();