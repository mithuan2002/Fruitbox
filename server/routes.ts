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
      console.log("Business creation request body:", req.body);
      
      const businessData = insertBusinessSchema.parse({ 
        userId,
        name: req.body.name,
        description: req.body.description || null,
        phone: req.body.phone || null,
        address: req.body.address || null,
        pointsPerReferral: 100
      });
      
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

  // SMS-based customer tracking and management
  app.post('/api/sms/track-purchase', async (req, res) => {
    try {
      const { phone, businessId, purchaseAmount, referralCode } = req.body;
      
      const business = await storage.getBusinessById(businessId);
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      
      // Get or create customer by phone
      let customer = await storage.getCustomerByPhone(phone);
      if (!customer) {
        // Create SMS-only customer
        const customerReferralCode = couponService.generateReferralCode(phone);
        customer = await storage.createSmsCustomer({
          phone,
          businessId,
          referralCode: customerReferralCode,
        });
      }
      
      let pointsEarned = 0;
      let referralBonus = 0;
      
      // Check if this was a referral purchase
      if (referralCode) {
        const referrer = await storage.getCustomerByReferralCode(referralCode);
        if (referrer && referrer.businessId === businessId) {
          referralBonus = couponService.calculateReferralPoints(purchaseAmount, business.pointsPerReferral || 10);
          
          // Create referral record
          await storage.createReferral({
            referrerId: referrer.id,
            businessId,
            referralCode,
            status: "completed",
            purchaseAmount: purchaseAmount.toString(),
            pointsEarned: referralBonus,
            referredPhone: phone,
            completedAt: new Date(),
          });
          
          // Update referrer points
          const newReferrerPoints = referrer.totalPoints + referralBonus;
          await storage.updateCustomer(referrer.id, {
            totalPoints: newReferrerPoints,
            totalReferrals: referrer.totalReferrals + 1,
            totalEarnings: (parseFloat(referrer.totalEarnings) + purchaseAmount).toString(),
            tier: couponService.calculateCustomerTier(newReferrerPoints),
          });
          
          // Record referrer transaction
          await storage.createPointTransaction({
            customerId: referrer.id,
            type: "earned",
            points: referralBonus,
            description: `Referral purchase by ${phone}`,
          });
          
          // Send SMS to referrer about earned points
          await smsService.sendPointsEarned(referrer.phone!, referralBonus, newReferrerPoints);
        }
      }
      
      // Award points to purchaser (base points for purchase)
      const basePoints = Math.floor(purchaseAmount * 0.1); // 10% of purchase as points
      pointsEarned = basePoints;
      
      // Update customer points
      const newTotalPoints = customer.totalPoints + pointsEarned;
      await storage.updateCustomer(customer.id, {
        totalPoints: newTotalPoints,
        totalEarnings: (parseFloat(customer.totalEarnings) + purchaseAmount).toString(),
        tier: couponService.calculateCustomerTier(newTotalPoints),
      });
      
      // Record transaction
      await storage.createPointTransaction({
        customerId: customer.id,
        type: "earned",
        points: pointsEarned,
        description: `Purchase of $${purchaseAmount}`,
      });
      
      // Send SMS with points summary and available offers
      await smsService.sendPurchaseConfirmation(phone, pointsEarned, newTotalPoints, customer.referralCode);
      
      res.json({ 
        message: "Purchase tracked successfully", 
        pointsEarned,
        referralBonus,
        totalPoints: newTotalPoints,
        customerReferralCode: customer.referralCode
      });
    } catch (error) {
      console.error("Error tracking purchase:", error);
      res.status(500).json({ message: "Failed to track purchase" });
    }
  });

  // SMS-based offer redemption
  app.post('/api/sms/redeem-offer', async (req, res) => {
    try {
      const { phone, offerCode } = req.body;
      
      const customer = await storage.getCustomerByPhone(phone);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      
      const offer = await storage.getOfferByCode(offerCode);
      if (!offer) {
        return res.status(404).json({ message: "Invalid offer code" });
      }
      
      if (customer.totalPoints < offer.pointsRequired) {
        await smsService.sendInsufficientPoints(phone, customer.totalPoints, offer.pointsRequired);
        return res.status(400).json({ message: "Insufficient points" });
      }
      
      // Generate coupon
      const couponCode = couponService.generateCouponCode("SAVE");
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);
      
      const coupon = await storage.createCoupon({
        code: couponCode,
        offerId: offer.id,
        customerId: customer.id,
        expiresAt,
      });
      
      // Deduct points
      const newTotalPoints = customer.totalPoints - offer.pointsRequired;
      await storage.updateCustomer(customer.id, {
        totalPoints: newTotalPoints,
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
      await smsService.sendCouponCode(phone, couponCode, offer.title);
      
      res.json({ coupon, message: "Offer redeemed successfully!" });
    } catch (error) {
      console.error("Error redeeming offer:", error);
      res.status(500).json({ message: "Failed to redeem offer" });
    }
  });

  // Check points via SMS
  app.post('/api/sms/check-points', async (req, res) => {
    try {
      const { phone } = req.body;
      
      const customer = await storage.getCustomerByPhone(phone);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      
      const business = await storage.getBusinessById(customer.businessId);
      const offers = await storage.getAvailableOffers(customer.businessId, customer.totalPoints);
      
      await smsService.sendPointsBalance(phone, customer.totalPoints, customer.referralCode, offers);
      
      res.json({ message: "Points balance sent via SMS" });
    } catch (error) {
      console.error("Error checking points:", error);
      res.status(500).json({ message: "Failed to check points" });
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
