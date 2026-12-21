/** Internal linking: which services each article supports (services show the same articles back). */
const mortgage = 'mortgage-refinance-appraisal', divorce = 'divorce-separation-appraisal', estate = 'estate-probate-appraisal',
  gains = 'capital-gains-retrospective-appraisal', commercial = 'commercial-property-appraisal', land = 'vacant-land-appraisal',
  prelist = 'pre-listing-appraisal', insurance = 'insurance-replacement-cost-appraisal', relocation = 'relocation-appraisal';

export const ARTICLE_SERVICES: { [article: string]: string[] } = {
  'how-much-does-a-home-appraisal-cost-in-canada': [mortgage, prelist, commercial],
  'home-appraisal-cost-ontario': [mortgage, prelist, divorce],
  'what-is-a-land-appraisal': [land, commercial],
  'appraisal-for-divorce-or-estate': [divorce, estate],
  'appraisal-for-separation-ontario': [divorce, mortgage],
  'date-of-death-appraisal-estate-canada': [estate, gains],
  'retrospective-appraisal-capital-gains': [gains, estate],
  'cottage-recreational-property-appraisal': [estate, gains, land],
  'aaci-vs-cra-appraiser-designations': [commercial, mortgage, insurance],
  'appraisal-vs-home-inspection': [mortgage, prelist, insurance],
  'how-to-prepare-for-a-home-appraisal': [mortgage, prelist, relocation],
  'appraisal-came-in-low-what-to-do': [mortgage, relocation],
  'do-you-need-an-appraisal-to-refinance': [mortgage],
  'what-do-appraisers-look-for': [prelist, mortgage, insurance, relocation],
  'desktop-vs-full-appraisal': [mortgage, divorce, prelist],
  'home-appraisal-cost-montreal': [mortgage, divorce, commercial],
  'estate-appraisal-quebec': [estate, gains, divorce],
  'buying-out-co-owner-appraisal': [estate, mortgage, divorce],
  'municipal-assessment-vs-market-value': [prelist, estate, divorce],
};

export const MAIN_CITIES = ['toronto', 'ottawa', 'mississauga', 'hamilton', 'montreal', 'quebec-city', 'gatineau', 'calgary', 'edmonton', 'vancouver', 'winnipeg', 'halifax'];
