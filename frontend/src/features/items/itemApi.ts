import { requestJson, requestNoContent } from "../../shared/api/httpClient";

export type ItemResponse = {
  id: number;
  name: string;
  barcode: string | null;
  createdBy: string | null;
  createdDate: string | null;
  updatedBy: string | null;
  updatedDate: string | null;
};

export type ItemReadStore = {
  id: number;
  name: string;
  price: number;
};

export type ItemReadResponse = ItemResponse & {
  stores: ItemReadStore[];
};

export function createItem(
  accessToken: string,
  name: string,
  barcode: string | null,
): Promise<ItemResponse> {
  return requestJson<ItemResponse>("/items/item", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, barcode }),
  });
}

export function updateItem(
  accessToken: string,
  itemId: number,
  name: string,
  barcode: string | null,
): Promise<ItemResponse> {
  return requestJson<ItemResponse>(`/items/item/${itemId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, barcode }),
  });
}

export function deleteItem(
  accessToken: string,
  itemId: number,
): Promise<void> {
  return requestNoContent(`/items/item/${itemId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function getItems(accessToken: string): Promise<ItemReadResponse[]> {
  return requestJson<ItemReadResponse[]>("/items", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
