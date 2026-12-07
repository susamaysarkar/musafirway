import { apiRequest } from './travelApi';
import {
  BlogPost,
  CustomerReview,
  Destination,
  FAQItem,
  SiteConfig,
  TourPackage,
  TravelService,
} from '../types/travel';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role:
    | 'SUPER_ADMIN'
    | 'ADMIN'
    | 'MANAGER'
    | 'SALES_EXECUTIVE'
    | 'BOOKING_EXECUTIVE'
    | 'ACCOUNTANT'
    | 'CONTENT_MANAGER';
  roleLabel: string;
  department: string;
  designation: string;
  permissions: string[];
}

export const adminApi = {
  // Auth
  login: (email: string, password: string) =>
    apiRequest<{ user: AdminUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => apiRequest<{ success: boolean }>('/auth/logout', { method: 'POST' }),
  me: () => apiRequest<{ user: AdminUser }>('/auth/me'),
  requestPasswordReset: (email: string) =>
    apiRequest<{ success: boolean; message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  // Dashboard & Global Search
  getDashboard: (params?: { from?: string; to?: string }) => {
    const qs = new URLSearchParams();
    if (params?.from) qs.set('from', params.from);
    if (params?.to) qs.set('to', params.to);
    return apiRequest<any>(`/admin/dashboard${qs.toString() ? `?${qs.toString()}` : ''}`);
  },
  globalSearch: (q: string) =>
    apiRequest<{
      leads: any[];
      customers: any[];
      bookings: any[];
      destinations: any[];
      tours: any[];
    }>(`/admin/search?q=${encodeURIComponent(q)}`),

  // CRM Leads
  listLeads: (params: Record<string, string | number | undefined>) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') qs.set(k, String(v));
    });
    return apiRequest<any>(`/admin/leads?${qs.toString()}`);
  },
  getLead: (id: string) => apiRequest<any>(`/admin/leads/${id}`),
  createLead: (payload: any) =>
    apiRequest<any>('/admin/leads', { method: 'POST', body: JSON.stringify(payload) }),
  updateLead: (id: string, patch: any) =>
    apiRequest<any>(`/admin/leads/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  bulkUpdateLeads: (ids: string[], patch: any) =>
    apiRequest<{ updatedCount: number }>('/admin/leads/bulk', {
      method: 'PATCH',
      body: JSON.stringify({ ids, patch }),
    }),
  deleteLead: (id: string) =>
    apiRequest<{ success: boolean }>(`/admin/leads/${id}`, { method: 'DELETE' }),
  addLeadNote: (id: string, content: string, isPinned = false) =>
    apiRequest<any>(`/admin/leads/${id}/notes`, {
      method: 'POST',
      body: JSON.stringify({ content, isPinned }),
    }),
  convertLeadToCustomer: (id: string) =>
    apiRequest<any>(`/admin/leads/${id}/convert-customer`, { method: 'POST', body: '{}' }),
  convertLeadToBooking: (id: string, options: any) =>
    apiRequest<any>(`/admin/leads/${id}/convert-booking`, {
      method: 'POST',
      body: JSON.stringify(options),
    }),

  // Customers
  listCustomers: (params?: { search?: string; category?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.category) qs.set('category', params.category);
    if (params?.status) qs.set('status', params.status);
    return apiRequest<any[]>(`/admin/customers?${qs.toString()}`);
  },
  getCustomerProfile: (id: string) => apiRequest<any>(`/admin/customers/${id}`),
  createCustomer: (payload: any) =>
    apiRequest<any>('/admin/customers', { method: 'POST', body: JSON.stringify(payload) }),
  updateCustomer: (id: string, patch: any) =>
    apiRequest<any>(`/admin/customers/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),

  // Follow-ups & Communications
  listFollowUps: (params?: { bucket?: string; assignedToId?: string }) => {
    const qs = new URLSearchParams();
    if (params?.bucket) qs.set('bucket', params.bucket);
    if (params?.assignedToId) qs.set('assignedToId', params.assignedToId);
    return apiRequest<any[]>(`/admin/follow-ups?${qs.toString()}`);
  },
  createFollowUp: (payload: any) =>
    apiRequest<any>('/admin/follow-ups', { method: 'POST', body: JSON.stringify(payload) }),
  updateFollowUp: (id: string, patch: any) =>
    apiRequest<any>(`/admin/follow-ups/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  createCommunication: (payload: any) =>
    apiRequest<any>('/admin/communications', { method: 'POST', body: JSON.stringify(payload) }),

  // Bookings & Finance
  listBookings: (params?: {
    search?: string;
    bookingStatus?: string;
    paymentStatus?: string;
    scope?: string;
  }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.bookingStatus) qs.set('bookingStatus', params.bookingStatus);
    if (params?.paymentStatus) qs.set('paymentStatus', params.paymentStatus);
    if (params?.scope) qs.set('scope', params.scope);
    return apiRequest<any[]>(`/admin/bookings?${qs.toString()}`);
  },
  getBooking: (id: string) => apiRequest<any>(`/admin/bookings/${id}`),
  createBooking: (payload: any) =>
    apiRequest<any>('/admin/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  updateBooking: (id: string, patch: any) =>
    apiRequest<any>(`/admin/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  cancelBooking: (id: string, payload: { reason: string; cancellationChargeINR?: number }) =>
    apiRequest<any>(`/admin/bookings/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getInvoiceUrl: (bookingId: string) => `/api/v1/admin/bookings/${bookingId}/invoice`,

  listFinancials: () => apiRequest<any>('/admin/financials'),
  recordPayment: (payload: any) =>
    apiRequest<any>('/admin/payments', { method: 'POST', body: JSON.stringify(payload) }),
  recordRefund: (payload: any) =>
    apiRequest<any>('/admin/refunds', { method: 'POST', body: JSON.stringify(payload) }),

  // Catalog (Admin views include unpublished drafts)
  listDestinations: () => apiRequest<(Destination & { isPublished?: boolean; startingPriceINR?: number; seoTitle?: string; seoDescription?: string })[]>('/admin/destinations'),
  upsertDestination: (payload: any) =>
    apiRequest<Destination>(
      payload.id ? `/admin/destinations/${payload.id}` : '/admin/destinations',
      { method: payload.id ? 'PUT' : 'POST', body: JSON.stringify(payload) }
    ),
  deleteDestination: (id: string) =>
    apiRequest<{ success: boolean }>(`/admin/destinations/${id}`, { method: 'DELETE' }),

  listTours: () => apiRequest<(TourPackage & { isPublished?: boolean; basePriceINR?: number; discountPercent?: number; seoTitle?: string; seoDescription?: string })[]>('/admin/tours'),
  upsertTour: (payload: any) =>
    apiRequest<TourPackage>(payload.id ? `/admin/tours/${payload.id}` : '/admin/tours', {
      method: payload.id ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    }),
  deleteTour: (id: string) =>
    apiRequest<{ success: boolean }>(`/admin/tours/${id}`, { method: 'DELETE' }),

  // CMS
  listServices: () => apiRequest<TravelService[]>('/admin/services'),
  upsertService: (payload: any) =>
    apiRequest<TravelService>(payload.id ? `/admin/services/${payload.id}` : '/admin/services', {
      method: payload.id ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    }),
  deleteService: (id: string) =>
    apiRequest<{ success: boolean }>(`/admin/services/${id}`, { method: 'DELETE' }),

  listBlogs: () => apiRequest<(BlogPost & { isPublished?: boolean })[]>('/admin/blogs'),
  upsertBlog: (payload: any) =>
    apiRequest<BlogPost>(payload.id ? `/admin/blogs/${payload.id}` : '/admin/blogs', {
      method: payload.id ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    }),
  deleteBlog: (id: string) =>
    apiRequest<{ success: boolean }>(`/admin/blogs/${id}`, { method: 'DELETE' }),

  listReviews: () => apiRequest<CustomerReview[]>('/admin/reviews'),
  moderateReview: (id: string, status: 'approved' | 'rejected') =>
    apiRequest<CustomerReview>(`/admin/reviews/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  listFaqs: () => apiRequest<(FAQItem & { isPublished?: boolean; sortOrder?: number })[]>('/admin/faqs'),
  upsertFaq: (payload: any) =>
    apiRequest<FAQItem>(payload.id ? `/admin/faqs/${payload.id}` : '/admin/faqs', {
      method: payload.id ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    }),
  deleteFaq: (id: string) =>
    apiRequest<{ success: boolean }>(`/admin/faqs/${id}`, { method: 'DELETE' }),

  updateSiteConfig: (patch: Partial<SiteConfig> & Record<string, any>) =>
    apiRequest<SiteConfig>('/admin/site-config', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  listSubscribers: () => apiRequest<any[]>('/admin/newsletter-subscribers'),

  // Operations, Employees, Reports, Notifications, Logs & Uploads
  listDepartures: () => apiRequest<any[]>('/admin/departures'),
  upsertDeparture: (payload: any) =>
    apiRequest<any>(payload.id ? `/admin/departures/${payload.id}` : '/admin/departures', {
      method: payload.id ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    }),

  listEmployees: () => apiRequest<{ employees: any[]; roles: any[] }>('/admin/employees'),
  createEmployee: (payload: any) =>
    apiRequest<any>('/admin/employees', { method: 'POST', body: JSON.stringify(payload) }),
  updateEmployee: (id: string, patch: any) =>
    apiRequest<any>(`/admin/employees/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),

  getReports: (params?: { from?: string; to?: string }) => {
    const qs = new URLSearchParams();
    if (params?.from) qs.set('from', params.from);
    if (params?.to) qs.set('to', params.to);
    return apiRequest<any>(`/admin/reports${qs.toString() ? `?${qs.toString()}` : ''}`);
  },

  listNotifications: () =>
    apiRequest<{ items: any[]; unreadCount: number }>('/admin/notifications'),
  markNotificationRead: (id: string) =>
    apiRequest<any>(`/admin/notifications/${id}/read`, { method: 'PATCH', body: '{}' }),
  markAllNotificationsRead: () =>
    apiRequest<any>('/admin/notifications/read-all', { method: 'PATCH', body: '{}' }),

  listActivityLogs: (moduleFilter?: string) =>
    apiRequest<any[]>(
      `/admin/activity-logs${moduleFilter ? `?module=${encodeURIComponent(moduleFilter)}` : ''}`
    ),

  uploadFile: (formData: FormData) =>
    apiRequest<{ asset: any; document?: any }>('/admin/uploads', {
      method: 'POST',
      body: formData,
    }),
};
