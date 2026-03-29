export type RequestStatus = "pending" | "contacted" | "closed";
export type RequestUrgency = "standard" | "urgent" | "emergency";

export type Service = {
  id: string;
  slug: string;
  title: string;
  category: string;
  image: string;
  shortDescription: string;
  description: string;
  rating: number;
  reviewCount: number;
  priceLabel: string;
  responseTime: string;
  highlights: string[];
};

export type ServiceRequest = {
  id: string;
  serviceId: string;
  serviceTitle: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  message: string;
  preferredDate: string;
  urgency: RequestUrgency;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
};
