// The business mailing address, on one line, e.g. 'Unit 1, 100 Example St, Toronto ON  M5V 1A1'.
// While it is empty, nothing is shown. When set, it appears in the footer, on the contact page
// and in the privacy policy. Only the real address the owner gave: never a guess, never the email.
export const MAILING_ADDRESS = '';

// Provinces where we take no appraisal requests for now. Their pages stay online for information only:
// the notice at the top (shared/quebec-notice.component.ts), no quote form, no calls to action,
// no Service structured data, and their cities are listed under a heading of their own.
// Articles about such a province carry "province" in their content file to get the same treatment.
export const INFO_ONLY_PROVINCES: readonly string[] = ['quebec'];
export const isInfoOnly = (province?: string | null): boolean => !!province && INFO_ONLY_PROVINCES.includes(province);
