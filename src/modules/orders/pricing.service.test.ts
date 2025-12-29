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

  it('should apply 25% discount on Black Friday (2025-11-28)', () => {
    const blackFriday = new Date(2025, 10, 28);
    expect(service.calculatePrice(unitPrice, 1, 'general', blackFriday)).toBe(75);
  });

  it('should apply 15% discount on Polish holiday for electronics (2025-05-03)', () => {
    const constitutionDay = new Date(2025, 4, 3);
    expect(service.calculatePrice(unitPrice, 1, 'electronics', constitutionDay)).toBe(85);
  });

  it('should apply 15% discount on Polish holiday for home (2025-11-11)', () => {
    const independenceDay = new Date(2025, 10, 11);
    expect(service.calculatePrice(unitPrice, 1, 'home', independenceDay)).toBe(85);
  });

  it('should apply no seasonal discount on non-holiday (2025-05-04)', () => {
    const normalDay = new Date(2025, 4, 4);
    expect(service.calculatePrice(unitPrice, 1, 'electronics', normalDay)).toBe(100);
  });

  it('should apply the highest discount (volume vs seasonal)', () => {
    const blackFriday = new Date(2025, 10, 28);
    // Volume discount for 50 units is 30%, Black Friday is 25% -> should be 30%
    expect(service.calculatePrice(unitPrice, 50, 'general', blackFriday)).toBeCloseTo(3500, 2);
    
    // Volume discount for 5 units is 10%, Black Friday is 25% -> should be 25%
    // 100 * 5 * 0.75 = 375
    expect(service.calculatePrice(unitPrice, 5, 'general', blackFriday)).toBeCloseTo(375, 2);
  });

  it('should pick the best price between location adjustment and discounts', () => {
    // Europe is +15%, but Volume (5 units) is 10% discount (0.9x)
    // 100 * 5 * 0.9 = 450 (better than 100 * 5 * 1.15 = 575)
    expect(service.calculatePrice(unitPrice, 5, 'general', new Date(), 'Europe')).toBeCloseTo(450, 2);

    // Asia is -5% (0.95x), but Seasonal (Black Friday) is 25% discount (0.75x)
    // 100 * 1 * 0.75 = 75 (better than 100 * 1 * 0.95 = 95)
    const blackFriday = new Date(2025, 10, 28);
    expect(service.calculatePrice(unitPrice, 1, 'general', blackFriday, 'Asia')).toBeCloseTo(75, 2);

    // Europe is +15%, no discounts -> should pick base price (100) because it's better than 115
    expect(service.calculatePrice(unitPrice, 1, 'general', new Date(), 'Europe')).toBeCloseTo(100, 2);
  });
});
