/**
 * Shared TypeScript contracts mirroring Laravel V1 API Resources.
 */

export interface CitySummary {
  id: number;
  name: string;
  state_uf: string;
}

export interface RegionItem {
  id: number;
  city_id: number;
  name: string;
  city_name: string;
  state_uf: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  city_id: number | null;
  city: CitySummary | null;
  membership_tier: string;
  has_cpf: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
  token_type: string;
}

export interface MeResponse {
  user: User;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  city_id?: number | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export type OAuthProvider = "google" | "apple";

export interface OAuthRedirectResponse {
  provider: OAuthProvider;
  authorization_url: string;
}

export interface CompanionProfile {
  id: string;
  user_id: string;
  name: string;
  relationship_label: string | null;
  birth_date: string | null;
  anniversary_date: string | null;
  dietary_restrictions: string[];
  food_preferences: string[];
  drink_preferences: string[];
  ambience_preferences: string[];
  taste_notes: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface CompanionPayload {
  name: string;
  relationship_label?: string | null;
  birth_date?: string | null;
  anniversary_date?: string | null;
  dietary_restrictions?: string[];
  food_preferences?: string[];
  drink_preferences?: string[];
  ambience_preferences?: string[];
  taste_notes?: string | null;
}

export interface ApiResourceResponse<T> {
  data: T;
}

export interface ApiErrorPayload {
  message?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export type BeverageCategory =
  | "wine"
  | "whisky"
  | "sparkling"
  | "cocktail"
  | "spirit"
  | "non_alcoholic";

export type BeverageKind = "original" | "drink";

export interface BeverageSensoryProfile {
  visual: string;
  aroma: string;
  palate: string;
  finish: string;
  intensity: number;
}

export interface BeverageIngredient {
  name: string;
  amount: string;
  notes?: string | null;
}

export interface BeveragePartnerPlace {
  id: string;
  name: string;
  slug: string;
  cuisine_type?: string | null;
  address: string | null;
  image_url: string | null;
  region: {
    id: number;
    name: string;
  } | null;
}

export interface RecommendedBaseBeverage {
  id: string;
  name: string;
  slug: string;
  category: BeverageCategory;
  style_or_grape: string | null;
  origin: string | null;
  vintage_or_age: string | null;
  image_url: string | null;
  note: string | null;
}

export interface RelatedDrinkSummary {
  id: string;
  name: string;
  slug: string;
  style_or_grape: string | null;
  image_url: string | null;
  note: string | null;
}

export interface Beverage {
  id: string;
  name: string;
  slug: string;
  category: BeverageCategory;
  kind: BeverageKind;
  style_or_grape: string | null;
  origin: string | null;
  vintage_or_age: string | null;
  abv: number | null;
  ideal_temp: string | null;
  glassware: string | null;
  sensory_profile: BeverageSensoryProfile;
  tasting_ritual: string | null;
  history: string | null;
  ingredients: BeverageIngredient[];
  pairing_tags: string[];
  purchase_url: string | null;
  image_url: string | null;
  bottle_image_url: string | null;
  partner_place: BeveragePartnerPlace | null;
  offering_places: BeveragePartnerPlace[];
  recommended_base_beverages: RecommendedBaseBeverage[];
  used_in_drinks: RelatedDrinkSummary[];
}

export interface BeverageFilters {
  kind?: BeverageKind;
  category?: BeverageCategory;
  q?: string;
  pairing_tag?: string;
}

export type DossierMode = "home" | "out" | "both";

export interface DossierCourse {
  title: string;
  time: string;
  summary: string;
  steps: string[];
}

export interface HomeDossierBeveragePairing {
  beverage_slug: string;
  label: string;
  category: BeverageCategory;
  origin: string;
  vintage_or_age: string;
  ideal_temp: string;
  glassware: string;
  sensory_profile: {
    visual: string;
    aroma: string;
    palate: string;
    finish: string;
  };
  tasting_ritual: string;
  tasting_note: string;
  partner_store_name: string;
  purchase_url: string;
}

export interface HomeDossierAtmosphere {
  playlist_title: string;
  spotify_query: string;
  apple_music_query: string;
  lighting_tip: string;
}

export interface ShoppingChecklistItem {
  name: string;
  qty: string;
}

export interface ShoppingChecklistAisle {
  aisle: string;
  items: ShoppingChecklistItem[];
}

export interface HomeDossierPayload {
  dossier_title: string;
  prep_time_minutes: number;
  servings: number;
  dietary_badges: string[];
  menu: {
    starter: DossierCourse;
    main_course: DossierCourse;
    dessert: DossierCourse;
  };
  beverage_pairing: HomeDossierBeveragePairing;
  atmosphere: HomeDossierAtmosphere;
  shopping_list: ShoppingChecklistAisle[];
  generation_source: "llm" | "deterministic_fallback";
}

export interface OutingSuggestedMenuItem {
  label?: string;
  title: string;
  note: string;
}

export interface OutingAvailableBeverage {
  slug: string;
  name: string;
  kind: BeverageKind;
  category: BeverageCategory;
}

export interface OutingCourtesy {
  benefit_id: string;
  title: string;
  rules_text: string;
  valid_days: string[];
}

export interface OutingActions {
  whatsapp_reservation_url: string;
  google_maps_url: string;
  waze_url: string;
}

export interface OutingPlaceSummary {
  place_id: string;
  name: string;
  slug: string;
  region_id: number;
  region_name: string;
  cuisine_type: string;
  price_tier: number;
  rating: number;
  distance_km: number;
  estimated_drive_minutes: number;
  address: string;
  description: string;
  image_url: string | null;
  ambience_tags: string[];
  dietary_support: string[];
  why_go_here: string;
  courtesy: OutingCourtesy;
  actions: OutingActions;
}

export interface OutingPrimaryPlace extends OutingPlaceSummary {
  section_subtitle?: string;
  suggested_menu: {
    starter: OutingSuggestedMenuItem;
    main_course: OutingSuggestedMenuItem;
    beverage: OutingSuggestedMenuItem;
  };
  available_beverages?: OutingAvailableBeverage[];
}

export interface OutingAlternativePlace extends OutingPlaceSummary {
  rank: number;
}

export interface OutingDossierPayload {
  city_name: string;
  state_uf: string;
  applied_dietary_filters: string[];
  occasion_headline: string;
  generation_source?: "llm" | "deterministic_fallback";
  primary: OutingPrimaryPlace;
  alternatives: OutingAlternativePlace[];
}

export interface BothDossierPayload {
  home: HomeDossierPayload;
  out: OutingDossierPayload;
}

export interface DossierCompanionSummary {
  id: string;
  name: string;
  relationship_label: string | null;
  dietary_restrictions: string[];
  food_preferences: string[];
  drink_preferences: string[];
  ambience_preferences: string[];
  taste_notes: string | null;
}

export type DossierExperienceType = "solo" | "couple" | "group";

export interface Dossier {
  id: string;
  mode: DossierMode;
  experience_type?: DossierExperienceType;
  companion_id: string | null;
  companion: DossierCompanionSummary | null;
  companion_ids?: string[];
  companions?: DossierCompanionSummary[];
  occasion_context: string | null;
  generated_payload:
    | HomeDossierPayload
    | OutingDossierPayload
    | BothDossierPayload;
  created_at: string | null;
}

export interface CreateDossierPayload {
  mode: DossierMode;
  companion_id?: string | null;
  companion_ids?: string[];
  occasion_context?: string | null;
  region_id?: number | null;
  latitude?: number | null;
  longitude?: number | null;
}

export type VoucherStatus = "active" | "redeemed" | "expired" | "cancelled";

export interface VoucherBenefitSummary {
  id: string;
  title: string;
  rules_text: string | null;
  valid_days: string[];
}

export interface VoucherPlaceSummary {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  region_name: string;
  whatsapp: string | null;
  google_maps_url: string;
  waze_url: string;
}

export interface VoucherItem {
  id: string;
  code: string;
  qr_token: string;
  status: VoucherStatus;
  expires_at: string;
  redeemed_at: string | null;
  created_at: string | null;
  benefit: VoucherBenefitSummary | null;
  place: VoucherPlaceSummary | null;
}

export interface LoyaltySummary {
  dates_this_month: number;
  active_vouchers_count: number;
  estimated_savings_brl: number;
}

export interface VoucherWalletResponse {
  vouchers: VoucherItem[];
  loyalty_summary: LoyaltySummary;
}

export interface RedeemVoucherPayload {
  benefit_id: string;
  cpf?: string;
  curator_id?: string;
}

export interface RedeemVoucherResponse {
  voucher: VoucherItem;
  user: User;
}

export interface CollectionCuratorSummary {
  id: string;
  display_name: string;
  bio: string | null;
  specialty: string | null;
  social_handle: string | null;
}

export interface CollectionPlaceSummary {
  id: string;
  name: string;
  slug: string;
  place_type: string;
  cuisine_type: string | null;
  region_name: string;
  address: string | null;
  rating: number | null;
  image_url: string | null;
  active_benefit: {
    id: string;
    title: string;
  } | null;
}

export interface SignedCollection {
  id: string;
  title: string;
  subtitle: string | null;
  cover_image_url: string | null;
  curator: CollectionCuratorSummary | null;
  places: CollectionPlaceSummary[];
  places_count: number;
  benefits_count: number;
}
