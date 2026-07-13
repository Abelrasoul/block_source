import { store } from "@/core/store";
import { showToast } from "@/features/toaster";
import { handleSessionExpired } from "@/core/sessionExpired";
import axios, { AxiosInstance, AxiosPromise, AxiosRequestConfig } from "axios";

export class Client {
  private _axiosInstance!: AxiosInstance;

  constructor(public baseUrl: string | undefined) {
    this.baseUrl = baseUrl;
    this.createAxiosInstance();
  }

  private defaultOptions = (): AxiosRequestConfig => {
    let netTimeout = 60 * 1000;
    const { current: lang } = store.getState().language;
    const { auth } = store.getState();

    const options = {
      baseURL: this.baseUrl,
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": lang,
        ...(auth?.token && { Authorization: `Bearer ${auth.token}` }),
      },
      timeout: netTimeout >= 10 * 1000 ? netTimeout : 10 * 1000,
    };

    return options;
  };

  private createAxiosInstance() {
    this._axiosInstance = axios.create(this.defaultOptions());

    this._axiosInstance.interceptors.response.use(
      (response: any) => response,
      async (err: any) => {
        try {
          const status = err.response?.status;
          const message = err.response?.data?.message || err.message;
          const retryAfter = err.response?.data?.data?.retry_after;
          const isNetworkError =
            err.code === "ERR_NETWORK" ||
            err.message === "Network Error" ||
            (!err.response && err.request);

          // Handle network errors (no response received)
          if (isNetworkError) {
            const url = err.config?.baseURL + err.config?.url;
            console.error("Network Error:", {
              url,
              message: err.message,
              code: err.code,
              timeout:
                err.code === "ECONNABORTED" ? "Request timeout" : undefined,
            });

            // Optionally show user-friendly message for network errors
            // Uncomment if you want to show toast for network errors:
            store.dispatch(
              showToast(
                "حدث خطأ في الاتصال. يرجى التحقق من الاتصال بالإنترنت والمحاولة مرة أخرى.",
              ),
            );

            return Promise.reject(err);
          }

          // Handle HTTP status codes
          if (status === 401) {
            // Token rejected by the backend -> the session has expired.
            // handleSessionExpired() is a no-op when no token is present
            // (e.g. a 401 from the login endpoint itself), so this never
            // logs out a guest mid-login.
            handleSessionExpired();
          } else if (status === 429) {
            const waitMins = Math.ceil((retryAfter || 0) / 60);
            store.dispatch(
              showToast(
                `تم إرسال طلبات كثيرة جدًا. حاول مرة أخرى بعد ${waitMins} دقيقة.`,
              ),
            );
            console.warn(`Rate limit hit — retry after ${retryAfter}s`);
          } else if (status === 422) {
            // Unprocessable Entity — validation errors
            const validation = err.response?.data?.errors;
            const collected: string[] = [];
            if (validation && typeof validation === "object") {
              Object.values(validation).forEach((val: any) => {
                if (Array.isArray(val)) {
                  val.forEach(
                    (msg) => typeof msg === "string" && collected.push(msg),
                  );
                } else if (typeof val === "string") {
                  collected.push(val);
                }
              });
            }
            const friendly =
              (collected.length ? collected.join("\n") : message) ||
              "خطأ في التحقق من البيانات.";
            store.dispatch(showToast(friendly));
            console.warn("Validation error (422):", validation);
          } else {
            // Log other HTTP errors, including the response body so backend
            // error details (Laravel message/exception/trace) are visible
            // instead of just the generic "Request failed with status code".
            console.error(
              "Axios call err:",
              status,
              err.config?.baseURL + err.config?.url,
              err,
              "response body:",
              err.response?.data,
            );
          }
        } catch (err_) {
          console.warn("Error handler exception:", err_);
        }

        return Promise.reject(err);
      },
    );
  }

  get<T>(endpoint: string, config: AxiosRequestConfig = {}): AxiosPromise {
    return new Promise((resolve, reject) => {
      this._axiosInstance!.get<T>(`${endpoint}`, config)
        .then((response) => {
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  post<T>(
    endpoint: string,
    data: object,
    config: AxiosRequestConfig = {},
  ): AxiosPromise {
    return new Promise((resolve, reject) => {
      this._axiosInstance!.post<T>(`${endpoint}`, data, config)
        .then((response) => {
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  put<T>(
    endpoint: string,
    data: object,
    config: AxiosRequestConfig = {},
  ): AxiosPromise {
    return new Promise((resolve, reject) => {
      this._axiosInstance!.put<T>(`${endpoint}`, data, config)
        .then((response) => {
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  patch<T>(
    endpoint: string,
    data: object,
    config: AxiosRequestConfig = {},
  ): AxiosPromise {
    return new Promise((resolve, reject) => {
      this._axiosInstance!.patch<T>(`${endpoint}`, data, config)
        .then((response) => {
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  delete<T>(endpoint: string, config: AxiosRequestConfig = {}): AxiosPromise {
    return new Promise((resolve, reject) => {
      this._axiosInstance!.delete<T>(`${endpoint}`, config)
        .then((response) => {
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }
}
