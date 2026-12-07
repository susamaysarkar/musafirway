import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { travelApi } from '../services/travelApi';
import {
  BlogPost,
  Destination,
  SiteConfig,
  TourPackage,
  TravelInquiry,
  TravelService,
} from '../types/travel';

export const QUERY_KEYS = {
  siteConfig: ['siteConfig'] as const,
  destinations: ['destinations'] as const,
  destination: (slug: string) => ['destination', slug] as const,
  tours: ['tours'] as const,
  tour: (slug: string) => ['tour', slug] as const,
  servicesPublic: ['services', 'public'] as const,
  servicesAdmin: ['services', 'admin'] as const,
  service: (slug: string) => ['service', slug] as const,
  blogs: ['blogs'] as const,
  blog: (slug: string) => ['blog', slug] as const,
  faqs: ['faqs'] as const,
  reviewsPublic: ['reviews', 'public'] as const,
  reviewsAdmin: ['reviews', 'admin'] as const,
  inquiries: ['inquiries'] as const,
};

export function useSiteConfig() {
  return useQuery({
    queryKey: QUERY_KEYS.siteConfig,
    queryFn: () => travelApi.getSiteConfig(),
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpdateSiteConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<SiteConfig>) => travelApi.updateSiteConfig(patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.siteConfig });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.reviewsPublic });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.reviewsAdmin });
    },
  });
}

export function useDestinations() {
  return useQuery({
    queryKey: QUERY_KEYS.destinations,
    queryFn: () => travelApi.getDestinations(),
    staleTime: 1000 * 60 * 5,
  });
}

export function useDestination(slug: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.destination(slug || ''),
    queryFn: () => (slug ? travelApi.getDestinationBySlug(slug) : Promise.resolve(null)),
    enabled: Boolean(slug),
  });
}

export function useUpsertDestination() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (destination: Destination) => travelApi.upsertDestination(destination),
    onSuccess: (saved) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.destinations });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.destination(saved.slug) });
    },
  });
}

export function useDeleteDestination() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => travelApi.deleteDestination(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.destinations });
    },
  });
}

export function useTours() {
  return useQuery({
    queryKey: QUERY_KEYS.tours,
    queryFn: () => travelApi.getTours(),
    staleTime: 1000 * 60 * 5,
  });
}

export function useTour(slug: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.tour(slug || ''),
    queryFn: () => (slug ? travelApi.getTourBySlug(slug) : Promise.resolve(null)),
    enabled: Boolean(slug),
  });
}

export function useUpsertTour() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tour: TourPackage) => travelApi.upsertTour(tour),
    onSuccess: (saved) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.tours });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.tour(saved.slug) });
    },
  });
}

export function useDeleteTour() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => travelApi.deleteTour(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.tours });
    },
  });
}

export function useServices(includeDisabled = false) {
  return useQuery({
    queryKey: includeDisabled ? QUERY_KEYS.servicesAdmin : QUERY_KEYS.servicesPublic,
    queryFn: () => travelApi.getServices(includeDisabled),
    staleTime: 1000 * 60 * 5,
  });
}

export function useService(slug: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.service(slug || ''),
    queryFn: () => (slug ? travelApi.getServiceBySlug(slug) : Promise.resolve(null)),
    enabled: Boolean(slug),
  });
}

export function useUpsertService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (service: TravelService) => travelApi.upsertService(service),
    onSuccess: (saved) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.servicesPublic });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.servicesAdmin });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.service(saved.slug) });
    },
  });
}

export function useDeleteService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => travelApi.deleteService(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.servicesPublic });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.servicesAdmin });
    },
  });
}

export function useBlogs() {
  return useQuery({
    queryKey: QUERY_KEYS.blogs,
    queryFn: () => travelApi.getBlogs(),
    staleTime: 1000 * 60 * 5,
  });
}

export function useBlog(slug: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.blog(slug || ''),
    queryFn: () => (slug ? travelApi.getBlogBySlug(slug) : Promise.resolve(null)),
    enabled: Boolean(slug),
  });
}

export function useUpsertBlog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (blog: BlogPost) => travelApi.upsertBlog(blog),
    onSuccess: (saved) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.blogs });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.blog(saved.slug) });
    },
  });
}

export function useFaqs() {
  return useQuery({
    queryKey: QUERY_KEYS.faqs,
    queryFn: () => travelApi.getFaqs(),
    staleTime: 1000 * 60 * 10,
  });
}

export function useReviews(includeUnmoderated = false) {
  return useQuery({
    queryKey: includeUnmoderated ? QUERY_KEYS.reviewsAdmin : QUERY_KEYS.reviewsPublic,
    queryFn: () => travelApi.getReviews(includeUnmoderated),
  });
}

export function useSubmitReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: travelApi.submitReview,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.reviewsAdmin });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.reviewsPublic });
    },
  });
}

export function useModerateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'approved' | 'rejected' }) =>
      travelApi.moderateReview(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.reviewsAdmin });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.reviewsPublic });
    },
  });
}

export function useSubmitInquiry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: travelApi.submitInquiry,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.inquiries });
    },
  });
}

export function useInquiries() {
  return useQuery({
    queryKey: QUERY_KEYS.inquiries,
    queryFn: () => travelApi.getInquiries(),
  });
}

export function useUpdateInquiryStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TravelInquiry['status'] }) =>
      travelApi.updateInquiryStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.inquiries });
    },
  });
}
