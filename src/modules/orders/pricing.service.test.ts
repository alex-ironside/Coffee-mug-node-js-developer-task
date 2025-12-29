import { describe, it, expect } from 'vitest';
import { PricingService } from './pricing.service.ts';

describe('PricingService', () => {
  const service = new PricingService();
  const unitPrice = 100;

  it('should apply no discount for less than 5 units', () => {
    expect(service.calculatePrice(unitPrice, 4)).toBe(400);
  });

  it('should apply 10% discount for 5-9 units', () => {
    expect(service.calculatePrice(unitPrice, 5)).toBe(450);
    expect(service.calculatePrice(unitPrice, 9)).toBe(810);
  });

  it('should apply 20% discount for 10-49 units', () => {
    expect(service.calculatePrice(unitPrice, 10)).toBe(800);
    expect(service.calculatePrice(unitPrice, 49)).toBe(3920);
  });

  it('should apply 30% discount for 50+ units', () => {
    expect(service.calculatePrice(unitPrice, 50)).toBe(3500);
    expect(service.calculatePrice(unitPrice, 100)).toBe(7000);
  });
});
