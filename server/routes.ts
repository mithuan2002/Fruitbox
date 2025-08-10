import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { smsService } from "./services/smsService";
import { couponService } from "./services/couponService";
import {
  insertBusinessSchema,
  insertCustomerSchema,
  insertOfferSchema,
  insertReferralSchema,
  insertSmsCampaignSchema,
  phoneAccessSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Business routes
  app.post('/api/business/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const businessData = insertBusinessSchema.parse({ ...req.body, userId });
      
      const business = await storage.createBusiness(businessData);
      
      // Update user role to business
      await storage.upsertUser({ id: userId, role: "business" });
      
      res.json(business);
    } catch (error: any) {
      console.error("Error creating business:", error);
      res.status(400).json({ message: error.message || "Failed to create business profile" });
    }
  });

  app.get('/api/business/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const business = await storage.getBusinessByUserId(userId);
      
      if (!business) {
        return res.status(404).json({ message: "Business profile not found" });
      }
      
      res.json(business);
    } catch (error) {
      console.error("Error fetching business profile:", error);
      res.status(500).json({ message: "Failed to fetch business profile" });
    }
  });

  app.get('/api/business/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const business = await storage.getBusinessByUserId(userId);
      
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      
      const stats = await storage.getBusinessStats(business.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching business stats:", error);
      res.status(500).json({ message: "Failed to fetch business stats" });
    }
  });

  app.get('/api/business/customers', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const business = await storage.getBusinessByUserId(userId);
      
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      
      const customers = await storage.getCustomersByBusinessId(business.id);
      res.json(customers);
    } catch (error) {
      console.error("Error fetching customers:", error);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  app.get('/api/business/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const business = await storage.getBusinessByUserId(userId);
      
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      
      const referrals = await storage.getReferralsByBusinessId(business.id);
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ message: "Failed to fetch referrals" });
    }
  });

  // Offer routes
  app.post('/api/offers', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const business = await storage.getBusinessByUserId(userId);
      
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      
      const offerData = insertOfferSchema.parse({ ...req.body, businessId: business.id });
      const offer = await storage.createOffer(offerData);
      
      res.json(offer);
    } catch (error) {
      console.error("Error creating offer:", error);
      res.status(400).json({ message: error.message || "Failed to create offer" });
    }
  });

  app.get('/api/offers', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const business = await storage.getBusinessByUserId(userId);
      
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      
      const offers = await storage.getOffersByBusinessId(business.id);
      res.json(offers);
    } catch (error) {
      console.error("Error fetching offers:", error);
      res.status(500).json({ message: "Failed to fetch offers" });
    }
  });

  // Customer routes
  app.post('/api/customer/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const referralCode = couponService.generateReferralCode(user.firstName || user.email || "USER");
      const customerData = insertCustomerSchema.parse({ 
        ...req.body, 
        userId,
        referralCode 
      });
      
      const customer = await storage.createCustomer(customerData);
      
      // Update user role to customer
      await storage.upsertUser({ id: userId, role: "customer" });
      
      res.json(customer);
    } catch (error: any) {
      console.error("Error creating customer:", error);
      res.status(400).json({ message: error.message || "Failed to create customer profile" });
    }
  });

  app.get('/api/customer/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const customer = await storage.getCustomerByUserId(userId);
      
      if (!customer) {
        return res.status(404).json({ message: "Customer profile not found" });
      }
      
      res.json(customer);
    } catch (error) {
      console.error("Error fetching customer profile:", error);
      res.status(500).json({ message: "Failed to fetch customer profile" });
    }
  });

  app.get('/api/customer/points-history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const customer = await storage.getCustomerByUserId(userId);
      
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      
      const transactions = await storage.getPointTransactionsByCustomerId(customer.id);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching points history:", error);
      res.status(500).json({ message: "Failed to fetch points history" });
    }
  });

  app.get('/api/customer/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const customer = await storage.getCustomerByUserId(userId);
      
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      
      const referrals = await storage.getReferralsByReferrerId(customer.id);
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ message: "Failed to fetch referrals" });
    }
  });

  app.post('/api/customer/share-referral', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const customer = await storage.getCustomerByUserId(userId);
      
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      
      const success = await smsService.sendReferralCode(customer, customer.referralCode);
      
      if (success) {
        res.json({ message: "Referral code sent successfully!" });
      } else {
        res.status(500).json({ message: "Failed to send referral code" });
      }
    } catch (error) {
      console.error("Error sharing referral:", error);
      res.status(500).json({ message: "Failed to share referral" });
    }
  });

  app.post('/api/customer/redeem-offer/:offerId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { offerId } = req.params;
      
      const customer = await storage.getCustomerByUserId(userId);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      
      const offer = await storage.getOfferById(offerId);
      if (!offer) {
        return res.status(404).json({ message: "Offer not found" });
      }
      
      if (customer.totalPoints < offer.pointsRequired) {
        return res.status(400).json({ message: "Insufficient points" });
      }
      
      // Generate coupon
      const couponCode = couponService.generateCouponCode("SAVE");
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30); // 30 days expiry
      
      const coupon = await storage.createCoupon({
        code: couponCode,
        offerId: offer.id,
        customerId: customer.id,
        expiresAt,
      });
      
      // Deduct points
      await storage.updateCustomer(customer.id, {
        totalPoints: customer.totalPoints - offer.pointsRequired,
      });
      
      // Record transaction
      await storage.createPointTransaction({
        customerId: customer.id,
        type: "redeemed",
        points: -offer.pointsRequired,
        description: `Redeemed ${offer.title}`,
        couponId: coupon.id,
      });
      
      // Send SMS with coupon code
      if (customer.phone) {
        await smsService.sendCouponCode(customer.phone, couponCode, offer.title);
      }
      
      res.json({ coupon, message: "Offer redeemed successfully!" });
    } catch (error) {
      console.error("Error redeeming offer:", error);
      res.status(500).json({ message: "Failed to redeem offer" });
    }
  });

  // Referral tracking routes
  app.post('/api/referrals/track', async (req, res) => {
    try {
      const { referralCode, purchaseAmount, referredPhone, referredEmail } = req.body;
      
      const referrer = await storage.getCustomerByReferralCode(referralCode);
      if (!referrer) {
        return res.status(404).json({ message: "Invalid referral code" });
      }
      
      const business = await storage.getBusinessByUserId(referrer.businessId);
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      
      const pointsEarned = couponService.calculateReferralPoints(purchaseAmount, business.pointsPerReferral || 10);
      
      // Create referral record
      const referral = await storage.createReferral({
        referrerId: referrer.id,
        businessId: business.id,
        referralCode,
        status: "completed",
        purchaseAmount: purchaseAmount.toString(),
        pointsEarned,
        referredPhone,
        referredEmail,
        completedAt: new Date(),
      });
      
      // Update referrer points and stats
      const newTotalPoints = referrer.totalPoints + pointsEarned;
      const newTier = couponService.calculateCustomerTier(newTotalPoints);
      
      await storage.updateCustomer(referrer.id, {
        totalPoints: newTotalPoints,
        totalReferrals: referrer.totalReferrals + 1,
        totalEarnings: (parseFloat(referrer.totalEarnings) + purchaseAmount).toString(),
        tier: newTier,
      });
      
      // Record point transaction
      await storage.createPointTransaction({
        customerId: referrer.id,
        type: "earned",
        points: pointsEarned,
        description: `Referral purchase by ${referredPhone || referredEmail}`,
        referralId: referral.id,
      });
      
      res.json({ message: "Referral tracked successfully", pointsEarned });
    } catch (error) {
      console.error("Error tracking referral:", error);
      res.status(500).json({ message: "Failed to track referral" });
    }
  });

  // Phone-based customer access (no authentication required)
  app.post('/api/customers/phone-lookup', async (req, res) => {
    try {
      const { phone, businessId } = phoneAccessSchema.parse(req.body);
      
      const customer = await storage.getCustomerByPhone(phone, businessId);
      
      if (!customer) {
        return res.status(404).json({ message: "Customer not found with this phone number" });
      }
      
      res.json(customer);
    } catch (error: any) {
      console.error("Error looking up customer:", error);
      res.status(400).json({ message: error.message || "Failed to lookup customer" });
    }
  });

  // SMS Campaign routes
  app.post('/api/sms-campaigns', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const business = await storage.getBusinessByUserId(userId);
      
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      
      const campaignData = insertSmsCampaignSchema.parse({ ...req.body, businessId: business.id });
      const campaign = await storage.createSmsCampaign(campaignData);
      
      // Get recipients based on type
      let recipients: string[] = [];
      const customers = await storage.getCustomersByBusinessId(business.id);
      
      switch (campaignData.recipientType) {
        case "all":
          recipients = customers.filter(c => c.phone).map(c => c.phone!);
          break;
        case "top_referrers":
          recipients = customers
            .filter(c => c.phone && c.totalReferrals >= 5)
            .map(c => c.phone!);
          break;
        case "new_customers":
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          recipients = customers
            .filter(c => c.phone && c.createdAt && new Date(c.createdAt) > thirtyDaysAgo)
            .map(c => c.phone!);
          break;
      }
      
      // Send campaign
      const result = await smsService.sendCampaign(recipients, campaignData.message);
      
      // Update campaign status
      await storage.updateSmsCampaign(campaign.id, {
        status: "sent",
        sentCount: result.sent,
        sentAt: new Date(),
      });
      
      res.json({ campaign, result });
    } catch (error) {
      console.error("Error sending SMS campaign:", error);
      res.status(500).json({ message: "Failed to send SMS campaign" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
