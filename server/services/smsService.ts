import { Customer } from "@shared/schema";

export interface SMSService {
  sendReferralCode(customer: Customer, referralCode: string): Promise<boolean>;
  sendCampaign(recipients: string[], message: string): Promise<{ sent: number; failed: number }>;
  sendCouponCode(phone: string, couponCode: string, offerTitle: string): Promise<boolean>;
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
    console.log(`Your coupon code for ${offerTitle}: ${couponCode}. Valid for limited time!`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock success rate of 95%
    return Math.random() > 0.05;
  }
}

// In production, replace with actual SMS service like Twilio, AWS SNS, etc.
export const smsService = new MockSMSService();
