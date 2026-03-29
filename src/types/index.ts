export type RequestStatus = "pending" | "contacted" | "closed";

export type Service = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
};

export type ServiceRequest = {
  id: string;
  serviceId: string;
  serviceTitle: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
};
