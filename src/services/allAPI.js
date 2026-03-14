import commonAPI from "./commonAPI"
import serverURL from "./serverURL"


// ==================== USER/ADMIN APIS ====================

export const registerAPI = async (userDetails) => {
  return await commonAPI("POST", `${serverURL}/register`, userDetails)
}
export const loginAPI = async (userDetails) => {
  return await commonAPI("POST", `${serverURL}/login`, userDetails)
}
export const googleLoginAPI = async (userDetails) => {
  return await commonAPI("POST", `${serverURL}/google/sign-in`, userDetails)
}
export const adminLoginAPI = async (adminCredentials) => {
  return await commonAPI("POST", `${serverURL}/admin/login`, adminCredentials)
}
export const createAdminAccountAPI = async (adminDetails) => {
  return await commonAPI("POST", `${serverURL}/admin/create`, adminDetails)
}
export const getAllUsersAPI = async (token) => {
  return await commonAPI("GET", `${serverURL}/users`, {}, { "Authorization": `Bearer ${token}` })
}

// ==================== PET OWNER APIS ====================

export const registerPetWithOwnerAPI = async (registrationDetails) => {
  return await commonAPI("POST", `${serverURL}/api/pets/register`, registrationDetails)
}
export const loginOwnerAPI = async (userDetails) => {
  return await commonAPI("POST", `${serverURL}/api/pets/login`, userDetails)
}
export const logoutOwnerAPI = async () => {
  return await commonAPI("GET", `${serverURL}/api/pets/logout`, {})
}
export const getApprovedPetsAPI = async () => {
  return await commonAPI("GET", `${serverURL}/api/pets/approved-pets`, {})
}
export const submitAdoptionRequestAPI = async (petId, adopterData) => {
  return await commonAPI("POST", `${serverURL}/api/pets/adopt/${petId}`, adopterData)
}
export const getUserAdoptionRequestsAPI = async (adopterEmail) => {
  return await commonAPI("GET", `${serverURL}/api/pets/user-adoption-requests?email=${encodeURIComponent(adopterEmail)}`, {})
}
export const getMyProfileAPI = async (token) => {
  return await commonAPI("GET", `${serverURL}/api/pets/my-profile`, {}, { "Authorization": `Bearer ${token}` })
}
export const updatePetInfoAPI = async (petData, token) => {
  return await commonAPI("PATCH", `${serverURL}/api/pets/update-pet`, petData, { "Authorization": `Bearer ${token}` })
}
export const updateOwnerInfoAPI = async (ownerData, token) => {
  return await commonAPI("PATCH", `${serverURL}/api/pets/update-owner`, ownerData, { "Authorization": `Bearer ${token}` })
}
export const updatePasswordAPI = async (passwordData, token) => {
  return await commonAPI("PATCH", `${serverURL}/api/pets/update-password`, passwordData, { "Authorization": `Bearer ${token}` })
}
export const deleteMyRegistrationAPI = async (token) => {
  return await commonAPI("DELETE", `${serverURL}/api/pets/delete-registration`, {}, { "Authorization": `Bearer ${token}` })
}
export const getMyAdoptionRequestsAPI = async (token) => {
  return await commonAPI("GET", `${serverURL}/api/pets/my-adoption-requests`, {}, { "Authorization": `Bearer ${token}` })
}
export const updateAdoptionRequestStatusAPI = async (adoptionId, statusData, token) => {
  return await commonAPI("PATCH", `${serverURL}/api/pets/adoption-request/${adoptionId}`, statusData, { "Authorization": `Bearer ${token}` })
}

// ==================== PRODUCT APIS ====================

export const registerProductAPI = async (productData, token) => {
  return await commonAPI("POST", `${serverURL}/api/products`, productData, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}
export const getAllProductsAPI = async (filters = {}) => {
  const token = sessionStorage.getItem('token')
  const queryParams = new URLSearchParams(filters).toString()
  return await commonAPI("GET", `${serverURL}/api/products${queryParams ? `?${queryParams}` : ""}`, {}, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}
export const getProductByIdAPI = async (productId) => {
  const token = sessionStorage.getItem('token')
  return await commonAPI("GET", `${serverURL}/api/products/${productId}`, {}, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}
export const updateProductAPI = async (productId, updateData, token) => {
  return await commonAPI("PUT", `${serverURL}/api/products/${productId}`, updateData, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}
export const deleteProductAPI = async (productId, token) => {
  return await commonAPI("DELETE", `${serverURL}/api/products/${productId}`, {}, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}
export const permanentDeleteProductAPI = async (productId, token) => {
  return await commonAPI("DELETE", `${serverURL}/api/products/${productId}/permanent`, {}, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}
export const updateProductStockAPI = async (productId, stock, token) => {
  return await commonAPI("PATCH", `${serverURL}/api/products/${productId}/stock`, { stock }, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}
export const getProductsByCategoryAPI = async (category) => {
  const token = sessionStorage.getItem('token')
  return await commonAPI("GET", `${serverURL}/api/products/category/${category}`, {}, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}
export const getFeaturedProductsAPI = async () => {
  const token = sessionStorage.getItem('token')
  return await commonAPI("GET", `${serverURL}/api/products/featured/list`, {}, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}

// ==================== STRIPE PAYMENT APIS ====================

// Step 1 — Call when user clicks "Pay Now". Returns { success, url } → redirect to url
export const createCheckoutSessionAPI = async (cart) => {
  const token = sessionStorage.getItem('token')
  return await commonAPI("POST", `${serverURL}/api/products/create-checkout-session`, { cart }, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}

// Step 2 — Call on PaymentSuccess load. Verifies payment + reduces stock + saves order
export const confirmPaymentAPI = async (sessionId, customerEmail) => {
  const token = sessionStorage.getItem('token')
  return await commonAPI("POST", `${serverURL}/api/products/confirm-payment`, { sessionId, customerEmail }, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}

// Get all orders for a customer email
export const getMyOrdersAPI = async (email) => {
  const token = sessionStorage.getItem('token')
  return await commonAPI("GET", `${serverURL}/api/products/my-orders?email=${encodeURIComponent(email)}`, {}, {
    "Authorization": token ? `Bearer ${token}` : ''
  })
}

// ==================== ADMIN APIS ====================

export const getAllRegistrationsAPI = async (token) => {
  return await commonAPI("GET", `${serverURL}/api/admin/all-registrations`, {}, { "Authorization": `Bearer ${token}` })
}
export const updateRegistrationStatusAPI = async (registrationId, statusData, token) => {
  return await commonAPI("PATCH", `${serverURL}/api/admin/status/${registrationId}`, statusData, { "Authorization": `Bearer ${token}` })
}