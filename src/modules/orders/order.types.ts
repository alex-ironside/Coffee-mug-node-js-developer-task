export interface Order {
  id: string;
  customerId: string;
  totalPrice: number;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
}

export interface PlaceOrderDto {
  customerId: string;
  products: {
    productId: string;
    quantity: number;
  }[];
}
