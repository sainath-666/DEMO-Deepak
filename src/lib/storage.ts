import { RequestStatus, RequestUrgency, ServiceRequest } from "@/types";

const STORAGE_KEY = "craftbridge-service-requests";
const requestStatuses: RequestStatus[] = ["pending", "contacted", "closed"];
const requestUrgencies: RequestUrgency[] = ["standard", "urgent", "emergency"];

const canUseStorage = () => typeof window !== "undefined";

const isValidStatus = (value: unknown): value is RequestStatus => {
  return (
    typeof value === "string" &&
    requestStatuses.includes(value as RequestStatus)
  );
};

const isValidUrgency = (value: unknown): value is RequestUrgency => {
  return (
    typeof value === "string" &&
    requestUrgencies.includes(value as RequestUrgency)
  );
};

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const normalizeRequest = (
  request: Partial<ServiceRequest>,
): ServiceRequest | null => {
  if (
    typeof request.id !== "string" ||
    typeof request.serviceId !== "string" ||
    typeof request.serviceTitle !== "string" ||
    typeof request.name !== "string" ||
    typeof request.email !== "string" ||
    typeof request.phone !== "string" ||
    typeof request.message !== "string" ||
    typeof request.createdAt !== "string"
  ) {
    return null;
  }

  return {
    id: request.id,
    serviceId: request.serviceId,
    serviceTitle: request.serviceTitle,
    name: request.name,
    email: request.email,
    phone: request.phone,
    message: request.message,
    address: typeof request.address === "string" ? request.address : "",
    preferredDate:
      typeof request.preferredDate === "string" ? request.preferredDate : "",
    urgency: isValidUrgency(request.urgency) ? request.urgency : "standard",
    status: isValidStatus(request.status) ? request.status : "pending",
    createdAt: request.createdAt,
    updatedAt:
      typeof request.updatedAt === "string"
        ? request.updatedAt
        : request.createdAt,
  };
};

export const getStoredRequests = (): ServiceRequest[] => {
  if (!canUseStorage()) {
    return [];
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((request) => normalizeRequest(request as Partial<ServiceRequest>))
      .filter((request): request is ServiceRequest => request !== null);
  } catch {
    return [];
  }
};

const saveStoredRequests = (requests: ServiceRequest[]) => {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
};

export const replaceStoredRequests = (requests: ServiceRequest[]) => {
  saveStoredRequests(requests);
};

type NewRequestPayload = Pick<
  ServiceRequest,
  | "serviceId"
  | "serviceTitle"
  | "name"
  | "email"
  | "phone"
  | "address"
  | "message"
  | "preferredDate"
  | "urgency"
>;

export const createServiceRequest = (
  payload: NewRequestPayload,
): ServiceRequest => {
  const now = new Date().toISOString();

  const request: ServiceRequest = {
    id: createId(),
    status: "pending",
    createdAt: now,
    updatedAt: now,
    ...payload,
  };

  const existingRequests = getStoredRequests();
  saveStoredRequests([request, ...existingRequests]);

  return request;
};

export const updateStoredRequestStatus = (
  requestId: string,
  status: RequestStatus,
): ServiceRequest | null => {
  const requests = getStoredRequests();

  let updatedRequest: ServiceRequest | null = null;

  const updatedRequests = requests.map((request) => {
    if (request.id !== requestId) {
      return request;
    }

    updatedRequest = {
      ...request,
      status,
      updatedAt: new Date().toISOString(),
    };

    return updatedRequest;
  });

  saveStoredRequests(updatedRequests);
  return updatedRequest;
};

export const deleteStoredRequest = (requestId: string): boolean => {
  const requests = getStoredRequests();
  const nextRequests = requests.filter((request) => request.id !== requestId);

  if (nextRequests.length === requests.length) {
    return false;
  }

  saveStoredRequests(nextRequests);
  return true;
};
