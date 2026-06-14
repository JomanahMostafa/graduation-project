const DEFAULT_API_URL = "http://localhost:8000/api";

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

// Keep track of refreshing state to prevent multiple parallel refresh calls
let isRefreshing = false;
let refreshSubscribers = [];

function subscribeTokenRefresh(cb) {
  refreshSubscribers.push(cb);
}

function onRefreshed(token) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

async function request(endpoint, options = {}) {
  const baseUrl = import.meta.env.VITE_API_URL || DEFAULT_API_URL;
  const url = `${baseUrl.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`;

  // Build headers
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const accessToken = localStorage.getItem("pms_access_token");
  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);

    // If unauthorized, attempt token refresh
    if (response.status === 401 && !options._retry) {
      if (isRefreshing) {
        // Queue the request until token refresh finishes
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((newToken) => {
            config.headers["Authorization"] = `Bearer ${newToken}`;
            fetch(url, config)
              .then((res) => res.json())
              .then((data) => resolve(data))
              .catch((err) => reject(err));
          });
        });
      }

      options._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem("pms_refresh_token");
      if (refreshToken) {
        try {
          const refreshRes = await fetch(`${baseUrl.replace(/\/$/, "")}/auth/refresh/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refresh: refreshToken }),
          });

          if (refreshRes.ok) {
            const refreshData = await refreshRes.json();
            localStorage.setItem("pms_access_token", refreshData.access);
            if (refreshData.refresh) {
              localStorage.setItem("pms_refresh_token", refreshData.refresh);
            }
            isRefreshing = false;
            onRefreshed(refreshData.access);

            // Re-run the request
            config.headers["Authorization"] = `Bearer ${refreshData.access}`;
            const retryResponse = await fetch(url, config);
            return await handleResponse(retryResponse);
          }
        } catch (refreshErr) {
          console.error("Token refresh failed", refreshErr);
        }
      }

      // If refresh fails or no refresh token is present, logout the user
      isRefreshing = false;
      localStorage.removeItem("pms_access_token");
      localStorage.removeItem("pms_refresh_token");
      window.location.href = "/login";
      throw new ApiError("Session expired. Please log in again.", 401);
    }

    return await handleResponse(response);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(error.message || "Network error", 500);
  }
}

async function handleResponse(response) {
  const contentType = response.headers.get("content-type");
  let data = null;

  if (contentType && contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const message = (data && data.detail) || (data && data.error) || response.statusText || "Request failed";
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export const api = {
  get: (endpoint, headers = {}) => request(endpoint, { method: "GET", headers }),
  post: (endpoint, body, headers = {}) =>
    request(endpoint, { method: "POST", body: JSON.stringify(body), headers }),
  put: (endpoint, body, headers = {}) =>
    request(endpoint, { method: "PUT", body: JSON.stringify(body), headers }),
  patch: (endpoint, body, headers = {}) =>
    request(endpoint, { method: "PATCH", body: JSON.stringify(body), headers }),
  delete: (endpoint, headers = {}) => request(endpoint, { method: "DELETE", headers }),
};
