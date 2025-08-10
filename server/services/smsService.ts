import { Customer } from "@shared/schema";

export interface SMSService {
  sendReferralCode(customer: Customer, referralCode: string): Promise<boolean>;
  sendCampaign(recipients: string[], message: string): Promise<{ sent: number; failed: number }>;
  sendCouponCode(phone: string, couponCode: string, offerTitle: string): Promise<boolean>;
  sendPurchaseConfirmation(phone: string, pointsEarned: number, totalPoints: number, referralCode: string): Promise<boolean>;
  sendPointsEarned(phone: string, pointsEarned: number, totalPoints: number): Promise<boolean>;
  sendPointsBalance(phone: string, totalPoints: number, referralCode: string, availableOffers: any[]): Promise<boolean>;
  sendInsufficientPoints(phone: string, currentPoints: number, requiredPoints: number): Promise<boolean>;
}

export class MockSMSService implements SMSService {
  async sendReferralCode(customer: Customer, referralCode: string): Promise<boolean> {
    console.log(`[MOCK SMS] Sending referral code to ${customer.phone}:`);
    console.log(`Hi! Your referral code is: ${referralCode}. Share this with friends to earn points!`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock success rate of 95%
    return Math.random() > 0.05;
  }

  async sendCampaign(recipients: string[], message: string): Promise<{ sent: number; failed: number }> {
    console.log(`[MOCK SMS] Sending campaign to ${recipients.length} recipients:`);
    console.log(`Message: ${message}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock some failures
    const failureRate = 0.05;
    const failed = Math.floor(recipients.length * failureRate);
    const sent = recipients.length - failed;
    
    console.log(`[MOCK SMS] Campaign results: ${sent} sent, ${failed} failed`);
    
    return { sent, failed };
  }

  async sendCouponCode(phone: string, couponCode: string, offerTitle: string): Promise<boolean> {
    console.log(`[MOCK SMS] Sending coupon code to ${phone}:`);
    console.log(`🎉 Your coupon code for ${offerTitle}: ${couponCode}. Valid for 30 days! Show this code at checkout.`);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    return Math.random() > 0.05;
  }

  async sendPurchaseConfirmation(phone: string, pointsEarned: number, totalPoints: number, referralCode: string): Promise<boolean> {
    console.log(`[MOCK SMS] Sending purchase confirmation to ${phone}:`);
    console.log(`Thank you for your purchase! You earned ${pointsEarned} points. Total: ${totalPoints} points. Your referral code: ${referralCode}. Text OFFERS to see what you can redeem!`);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    return Math.random() > 0.05;
  }

  async sendPointsEarned(phone: string, pointsEarned: number, totalPoints: number): Promise<boolean> {
    console.log(`[MOCK SMS] Sending points earned notification to ${phone}:`);
    console.log(`🎉 Great news! You earned ${pointsEarned} points from a referral. Total points: ${totalPoints}. Text OFFERS to see available rewards!`);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    return Math.random() > 0.05;
  }

  async sendPointsBalance(phone: string, totalPoints: number, referralCode: string, availableOffers: any[]): Promise<boolean> {
    console.log(`[MOCK SMS] Sending points balance to ${phone}:`);
    
    let message = `Your points balance: ${totalPoints}. Referral code: ${referralCode}.`;
    
    if (availableOffers.length > 0) {
      message += ` Available rewards:`;
      availableOffers.slice(0, 3).forEach(offer => {
        message += ` ${offer.title} (${offer.pointsRequired} pts),`;
      });
      message = message.slice(0, -1); // Remove last comma
      message += `. Reply with offer code to redeem!`;
    } else {
      message += ` Keep shopping to earn more points for rewards!`;
    }
    
    console.log(message);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    return Math.random() > 0.05;
  }

  async sendInsufficientPoints(phone: string, currentPoints: number, requiredPoints: number): Promise<boolean> {
    console.log(`[MOCK SMS] Sending insufficient points message to ${phone}:`);
    console.log(`You have ${currentPoints} points but need ${requiredPoints} points for this offer. Keep shopping to earn more points!`);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    return Math.random() > 0.05;
  }
}

// In production, replace with actual SMS service like Twilio, AWS SNS, etc.
export const smsService = new MockSMSService();
