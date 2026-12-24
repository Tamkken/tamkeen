
const API_BASE = String(window.EDUAI_API_BASE || "").replace(/\/+$/, "");

export class ApiError extends Error {
    constructor(message, status = 500, data = null) {
        super(message || "حدث خطأ غير متوقع");
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

function resolve_api_url(path) {
    if (typeof path !== "string" || !path.trim()) {
        throw new TypeError("مسار API غير صالح.");
    }

    // السماح باستخدام رابط كامل عند الحاجة.
    if (/^https?:\/\//i.test(path)) {
        return path;
    }

    const normalized_path = path.startsWith("/")
        ? path
        : `/${path}`;

    // لا نضيف /tamkeen إلى مسارات الـBackend.
    return `${API_BASE}${normalized_path}`;
}

async function parse_response(response) {
    const text = await response.text();

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch {
        return {
            success: response.ok,
            message: text,
            data: null
        };
    }
}

async function raw_request(path, options = {}) {
    const headers = new Headers(options.headers || {});

    if (
        options.body !== undefined &&
        !headers.has("Content-Type")
    ) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(resolve_api_url(path), {
        ...options,
        headers,
        credentials: "include",
        cache: "no-store"
    });

    const payload = await parse_response(response);

    return {
        response,
        payload
    };
}

let refresh_promise = null;

async function refresh_session() {
    if (!refresh_promise) {
        refresh_promise = raw_request("/api/users/refresh", {
            method: "POST"
        })
            .then(({ response, payload }) => {
                if (!response.ok || !payload?.success) {
                    throw new ApiError(
                        payload?.message || "انتهت جلسة تسجيل الدخول",
                        response.status,
                        payload?.data
                    );
                }

                return payload.data;
            })
            .finally(() => {
                refresh_promise = null;
            });
    }

    return refresh_promise;
}

export async function api(path, options = {}) {
    const method = String(
        options.method || "GET"
    ).toUpperCase();

    const retry_auth =
        options.retryAuth !== false &&
        path !== "/api/users/refresh";

    const requestOptions = {
        ...options,
        method,
        body: options.body === undefined
            ? undefined
            : JSON.stringify(options.body),
        headers: options.headers
    };

    // لا نرسل إعداد retryAuth إلى fetch.
    delete requestOptions.retryAuth;

    let result = await raw_request(path, requestOptions);

    if (result.response.status === 401 && retry_auth) {
        try {
            await refresh_session();

            result = await raw_request(path, requestOptions);
        } catch {
            // نحتفظ بالاستجابة الأصلية لعرض رسالة الخطأ المناسبة.
        }
    }

    if (
        !result.response.ok ||
        result.payload?.success === false
    ) {
        throw new ApiError(
            result.payload?.message ||
                `تعذر تنفيذ الطلب (${result.response.status})`,
            result.response.status,
            result.payload?.data ?? null
        );
    }

    return result.payload?.data ?? null;
}

export function apiUrl(path) {
    return resolve_api_url(path);
}
