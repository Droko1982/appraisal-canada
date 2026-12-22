export interface Faq { q: string; a: string; }
export interface CityRef { slug: string; province: string; region: string | null; en: string; fr: string; }
export interface CityCopy {
  name: string; at?: string; blurb: string; market: string;
  areas?: string[]; areasText?: string; types?: { t: string; d: string }[]; context?: string[]; faq?: Faq[];
}
export interface CityDoc { slug: string; province: string; region: string | null; near: string[]; en: CityCopy; fr: CityCopy; }

export interface Source { en: string; fr: string; url: string; urlFr?: string; }
export interface ProvinceCopy { name: string; at: string; intro: string; note: string; }
export interface ProvinceDoc { slug: string; slugFr?: string; en: ProvinceCopy; fr: ProvinceCopy; sources: Source[]; }

export interface RegionCopy { name: string; title: string; sub?: string; intro: string; }
export interface RegionDoc { slug: string; en: RegionCopy; fr: RegionCopy; }

export interface DocCopy {
  name?: string; title: string; metaTitle?: string; description: string; intro: string;
  sections: { h?: string; p: string[] }[]; faq?: Faq[];
}
/** A service page or a resource article. */
export interface Doc {
  slug: string; slugFr?: string; published?: string; updated?: string; minutes?: number;
  purpose?: string; propertyType?: string; services?: string[]; cities?: string[];
  /** Province the article is about, when its pages are information only (data/business.ts). */
  province?: string;
  en: DocCopy; fr: DocCopy; sources?: Source[];
}
export interface DocRef {
  slug: string; minutes?: number; updated?: string;
  en: { name: string; title: string; description: string };
  fr: { name: string; title: string; description: string };
}
export interface Testimonial { name: string; place: string; date: string; en: string; fr: string; }
