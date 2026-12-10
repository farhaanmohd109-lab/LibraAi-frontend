import { API_BASE_URL } from "../config/env";

export async function askLibrary(
  question,
  { signal, history = [] } = {}
) {
  // Retrieve authentication tokens
  const librarianToken = sessionStorage.getItem("librarian_token");

  const studentToken = sessionStorage.getItem("access_token");

  // Detect the current role
  const isLibrarian = Boolean(librarianToken);

  // Select the appropriate token
  const token = isLibrarian
    ? librarianToken
    : studentToken;

  // Select the appropriate chatbot endpoint
  const endpoint = isLibrarian
    ? "/api/librarian/chat"
    : "/api/chat";

  // Prepare request headers
  const headers = {
    "Content-Type": "application/json",
  };

  // Attach authentication token
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Send request to backend
  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        question,
        history,
      }),
      signal,
    }
  );

  const data = await response.json();

  // Handle expired or invalid sessions
  if (response.status === 401) {
    sessionStorage.removeItem(
      isLibrarian
        ? "librarian_token"
        : "access_token"
    );

    throw new Error(
      "Your session has expired. Please log in again."
    );
  }

  // Handle other errors
  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : `Request failed (${response.status})`
    );
  }

  return data;
}