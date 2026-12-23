const apiBaseUrl = import.meta.env.DEV ? "http://localhost:8080" : "";

async function getApiError(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "message" in body &&
      typeof body.message === "string"
    ) {
      return body.message;
    }
  } catch {
    // Use the status-based message below when the response has no JSON body.
  }

  if (response.status === 401) {
    return "That username and password combination was not recognized.";
  }
  return "We couldn't complete your request. Please try again.";
}

async function requestResponse(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const response = await fetch(`${apiBaseUrl}${path}`, init);
  if (!response.ok) {
    throw new Error(await getApiError(response));
  }
  return response;
}

export async function requestJson<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await requestResponse(path, init);
  return response.json() as Promise<T>;
}

export async function requestNoContent(
  path: string,
  init?: RequestInit,
): Promise<void> {
  await requestResponse(path, init);
}
