// frontend/js/api.js

const API_BASE_URL = 'http://localhost:5000/api';

// Helper function for API calls
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'API request failed');
    }

    return data;
}

// Authentication
async function login(email, password) {
    return apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
    });
}

async function register(name, email, password) {
    return apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
    });
}

async function getCurrentUser() {
    return apiRequest('/auth/me');
}

// Quotations
async function getQuotations() {
    return apiRequest('/quotations');
}

async function getQuotationById(id) {
    return apiRequest(`/quotations/${id}`);
}

async function createQuotation(quotationData) {
    return apiRequest('/quotations', {
        method: 'POST',
        body: JSON.stringify(quotationData)
    });
}

async function updateQuotation(id, quotationData) {
    return apiRequest(`/quotations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(quotationData)
    });
}

async function deleteQuotation(id) {
    return apiRequest(`/quotations/${id}`, {
        method: 'DELETE'
    });
}

// Admin functions
async function getAdminStats() {
    return apiRequest('/admin/dashboard/stats');
}

async function getAllQuotationsAdmin(page = 1) {
    return apiRequest(`/admin/quotations?page=${page}`);
}

async function updateQuotationStatus(id, status) {
    return apiRequest(`/admin/quotations/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
    });
}

// PDF Generation (Mock for now)
async function generatePDF(quotationId) {
    // This is a mock function - in real implementation, this would call your PDF generation API
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                data: {
                    pdfUrl: `/generated-quotation.html?id=${quotationId}`,
                    fileName: `quotation-${quotationId}.pdf`
                }
            });
        }, 1000);
    });
}

// Export all functions
window.API = {
    login,
    register,
    getCurrentUser,
    getQuotations,
    getQuotationById,
    createQuotation,
    updateQuotation,
    deleteQuotation,
    getAdminStats,
    getAllQuotationsAdmin,
    updateQuotationStatus,
    generatePDF
};