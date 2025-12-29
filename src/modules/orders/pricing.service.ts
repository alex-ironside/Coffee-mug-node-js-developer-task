export class PricingService {
  calculatePrice(unitPrice: number, quantity: number): number {
    const discount = this.getDiscount(quantity);
    return unitPrice * quantity * (1 - discount);
  }

  private getDiscount(quantity: number): number {
    if (quantity >= 50) return 0.3;
    if (quantity >= 10) return 0.2;
    if (quantity >= 5) return 0.1;
    return 0;
  }
}
