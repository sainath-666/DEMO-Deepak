import { RequestStatus, ServiceRequest } from "@/types";

const STORAGE_KEY = "craftbridge-service-requests";

const canUseStorage = () => typeof window !== "undefined";

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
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
    const parsed = JSON.parse(raw) as ServiceRequest[];
    return Array.isArray(parsed) ? parsed : [];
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

type NewRequestPayload = Pick<
  ServiceRequest,
  "serviceId" | "serviceTitle" | "name" | "email" | "phone" | "message"
>;

export const createServiceRequest = (
  payload: NewRequestPayload,
): ServiceRequest => {
  const request: ServiceRequest = {
    id: createId(),
    status: "pending",
    createdAt: new Date().toISOString(),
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
    };

    return updatedRequest;
  });

  saveStoredRequests(updatedRequests);
  return updatedRequest;
};
