import {
  BlogPost,
  CustomerReview,
  Destination,
  FAQItem,
  SiteConfig,
  TourPackage,
  TravelInquiry,
  TravelService,
} from '../types/travel';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
export const IS_LIVE_BACKEND_CONNECTED = true;

async function refreshSessionSilently(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function apiRequest<T>(path: string, init?: RequestInit, retry = true): Promise<T> {
  const isFormData = typeof FormData !== 'undefined' && init?.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...((init?.headers as Record<string, string>) || {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });

  if (response.status === 401 && retry && !path.startsWith('/auth/')) {
    const refreshed = await refreshSessionSilently();
    if (refreshed) {
      return apiRequest<T>(path, init, false);
    }
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.error?.message) {
        message = errBody.error.message;
      }
    } catch {
      // ignore non-json body
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const travelApi = {
  getBackendStatus() {
    return {
      connected: true,
      baseUrl: API_BASE_URL,
      modeLabel: 'Connected PostgreSQL + Express REST API',
      newsletterSubscribersSession: 0,
    };
  },

  async getSiteConfig(): Promise<SiteConfig> {
    return apiRequest<SiteConfig>('/site-config');
  },

  async updateSiteConfig(patch: Partial<SiteConfig>): Promise<SiteConfig> {
    return apiRequest<SiteConfig>('/admin/site-config', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async getDestinations(): Promise<Destination[]> {
    return apiRequest<Destination[]>('/destinations');
  },

  async getDestinationBySlug(slug: string): Promise<Destination | null> {
    return apiRequest<Destination | null>(`/destinations/${slug}`);
  },

  async upsertDestination(destination: Partial<Destination> & { name: string }): Promise<Destination> {
    const method = destination.id ? 'PUT' : 'POST';
    const url = destination.id ? `/admin/destinations/${destination.id}` : '/admin/destinations';
    return apiRequest<Destination>(url, {
      method,
      body: JSON.stringify(destination),
    });
  },

  async deleteDestination(id: string): Promise<void> {
    await apiRequest<{ success: boolean }>(`/admin/destinations/${id}`, { method: 'DELETE' });
  },

  async getTours(): Promise<TourPackage[]> {
    return apiRequest<TourPackage[]>('/tours');
  },

  async getTourBySlug(slug: string): Promise<TourPackage | null> {
    return apiRequest<TourPackage | null>(`/tours/${slug}`);
  },

  async upsertTour(tour: Partial<TourPackage> & { title: string }): Promise<TourPackage> {
    const method = tour.id ? 'PUT' : 'POST';
    const url = tour.id ? `/admin/tours/${tour.id}` : '/admin/tours';
    return apiRequest<TourPackage>(url, {
      method,
      body: JSON.stringify(tour),
    });
  },

  async deleteTour(id: string): Promise<void> {
    await apiRequest<{ success: boolean }>(`/admin/tours/${id}`, { method: 'DELETE' });
  },

  async getServices(includeDisabled = false): Promise<TravelService[]> {
    if (includeDisabled) {
      return apiRequest<TravelService[]>('/admin/services');
    }
    return apiRequest<TravelService[]>('/services');
  },

  async getServiceBySlug(slug: string): Promise<TravelService | null> {
    return apiRequest<TravelService | null>(`/services/${slug}`);
  },

  async upsertService(service: Partial<TravelService> & { title: string }): Promise<TravelService> {
    const method = service.id ? 'PUT' : 'POST';
    const url = service.id ? `/admin/services/${service.id}` : '/admin/services';
    return apiRequest<TravelService>(url, {
      method,
      body: JSON.stringify(service),
    });
  },

  async deleteService(id: string): Promise<void> {
    await apiRequest<{ success: boolean }>(`/admin/services/${id}`, { method: 'DELETE' });
  },

  async getBlogs(): Promise<BlogPost[]> {
    return apiRequest<BlogPost[]>('/blogs');
  },

  async getBlogBySlug(slug: string): Promise<BlogPost | null> {
    return apiRequest<BlogPost | null>(`/blogs/${slug}`);
  },

  async upsertBlog(blog: Partial<BlogPost> & { title: string }): Promise<BlogPost> {
    const method = blog.id ? 'PUT' : 'POST';
    const url = blog.id ? `/admin/blogs/${blog.id}` : '/admin/blogs';
    return apiRequest<BlogPost>(url, {
      method,
      body: JSON.stringify(blog),
    });
  },

  async getFaqs(): Promise<FAQItem[]> {
    return apiRequest<FAQItem[]>('/faqs');
  },

  async getReviews(includeUnmoderated = false): Promise<CustomerReview[]> {
    if (includeUnmoderated) {
      return apiRequest<CustomerReview[]>('/admin/reviews');
    }
    return apiRequest<CustomerReview[]>('/reviews');
  },

  async submitReview(
    payload: Omit<
      CustomerReview,
      'id' | 'moderationStatus' | 'verifiedBooking' | 'isSampleSeed' | 'createdAt' | 'bookingReferenceMasked'
    > & {
      bookingReference: string;
    }
  ): Promise<CustomerReview> {
    return apiRequest<CustomerReview>('/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async moderateReview(
    reviewId: string,
    status: 'approved' | 'rejected'
  ): Promise<CustomerReview> {
    return apiRequest<CustomerReview>(`/admin/reviews/${reviewId}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async submitInquiry(
    input: Omit<TravelInquiry, 'id' | 'referenceCode' | 'status' | 'createdAt'>
  ): Promise<TravelInquiry> {
    return apiRequest<TravelInquiry>('/inquiries', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async getInquiries(): Promise<TravelInquiry[]> {
    const res = await apiRequest<{ items: any[] }>('/admin/leads?pageSize=50');
    return (res.items || []).map((l) => ({
      id: l.id,
      type: 'tour-inquiry',
      referenceCode: l.referenceCode,
      fullName: l.fullName,
      email: l.email,
      phone: l.phone,
      destinationOrTour: l.interestedTourTitle || l.destinationName || 'Custom Journey',
      preferredDates: l.preferredDatesText || undefined,
      travelers: (l.adults || 0) + (l.children || 0),
      message: l.additionalRequirements || '',
      currency: l.currency || 'INR',
      status:
        l.status === 'PROPOSAL_SENT' || l.status === 'CONVERTED'
          ? 'proposal-sent'
          : l.status === 'CONTACTED' || l.status === 'QUALIFIED'
          ? 'in-consultation'
          : 'new',
      createdAt: l.createdAt,
    }));
  },

  async updateInquiryStatus(
    id: string,
    status: TravelInquiry['status']
  ): Promise<TravelInquiry> {
    const mapped =
      status === 'proposal-sent'
        ? 'PROPOSAL_SENT'
        : status === 'in-consultation'
        ? 'CONTACTED'
        : 'NEW';
    await apiRequest(`/admin/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: mapped }),
    });
    return { id } as TravelInquiry;
  },

  async subscribeNewsletter(email: string): Promise<{ subscribed: boolean; mode: string }> {
    return apiRequest<{ subscribed: boolean; mode: string }>('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },
};
