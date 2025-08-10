import { randomBytes } from "crypto";

export class CouponService {
  /**
   * Generate a unique coupon code
   */
  generateCouponCode(prefix: string = ""): string {
    const randomPart = randomBytes(4).toString("hex").toUpperCase();
    return prefix ? `${prefix}${randomPart}` : randomPart;
  }

  /**
   * Generate a unique referral code for a customer
   */
  generateReferralCode(customerName: string): string {
    const cleanName = customerName.replace(/[^a-zA-Z]/g, "").toUpperCase();
    const namePrefix = cleanName.slice(0, 4).padEnd(4, "X");
    const randomSuffix = randomBytes(2).toString("hex").toUpperCase();
    const year = new Date().getFullYear().toString().slice(-2);
    
    return `${namePrefix}${year}${randomSuffix}`;
  }

  /**
   * Validate coupon code format
   */
  isValidCouponFormat(code: string): boolean {
    // Basic validation: 6-12 characters, alphanumeric
    return /^[A-Z0-9]{6,12}$/.test(code);
  }

  /**
   * Generate referral URL
   */
  generateReferralUrl(referralCode: string, businessId: string): string {
    const baseUrl = process.env.REPLIT_DOMAINS?.split(",")[0] || "localhost:5000";
    return `https://${baseUrl}/refer/${businessId}?code=${referralCode}`;
  }

  /**
   * Calculate points for referral based on purchase amount
   */
  calculateReferralPoints(purchaseAmount: number, pointsPerReferral: number): number {
    // Base points plus bonus for higher purchases
    let points = pointsPerReferral;
    
    if (purchaseAmount >= 100) {
      points += Math.floor(purchaseAmount / 100) * 10; // Bonus 10 points per $100
    }
    
    return points;
  }

  /**
   * Determine customer tier based on total points
   */
  calculateCustomerTier(totalPoints: number): string {
    if (totalPoints >= 5000) return "Platinum";
    if (totalPoints >= 2000) return "Gold";
    if (totalPoints >= 500) return "Silver";
    return "Bronze";
  }
}

export const couponService = new CouponService();
