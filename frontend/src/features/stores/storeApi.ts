import { requestJson, requestNoContent } from "../../shared/api/httpClient";

export type StoreResponse = {
  id: number;
  name: string;
  createdBy: string | null;
  createdDate: string | null;
  updatedBy: string | null;
  updatedDate: string | null;
};

export type StoreReadItem = {
  id: number;
  name: string;
  barcode: string | null;
  price: number;
};

export type StoreReadResponse = StoreResponse & {
  items: StoreReadItem[];
};

export function createStore(
  accessToken: string,
  name: string,
): Promise<StoreResponse> {
  return requestJson<StoreResponse>("/stores/store", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  });
}

export function updateStore(
  accessToken: string,
  storeId: number,
  name: string,
): Promise<StoreResponse> {
  return requestJson<StoreResponse>(`/stores/store/${storeId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  });
}

export function deleteStore(accessToken: string, storeId: number): Promise<void> {
  return requestNoContent(`/stores/store/${storeId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function getStores(accessToken: string): Promise<StoreReadResponse[]> {
  return requestJson<StoreReadResponse[]>("/stores", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
