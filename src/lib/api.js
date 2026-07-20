import axios from "axios"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true, // Important: Send cookies with requests
  headers: {
    "Content-Type": "application/json",
  },
})

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 on a protected page means the session expired -> send them to login.
    // But on the auth pages themselves (login / register / reset), a 401 is just a
    // failed attempt (e.g. wrong password), so we must NOT reload the page here —
    // otherwise the error message gets wiped before the user can read it.
    const path = window.location.pathname
    const onAuthPage =
      path === "/login" ||
      path === "/register" ||
      path === "/forgot-password" ||
      path.startsWith("/reset-password")

    if (error.response?.status === 401 && !onAuthPage) {
      localStorage.removeItem("auth-storage")
      window.location.href = "/login"
    }
    return Promise.reject(error)
  },
)

export default api