/** Values are sent to the inbox in English; labels follow the page language. */
export const PROPERTY_TYPES = ['Residential', 'Commercial', 'Land / Vacant Land', 'Machinery / Equipment'];
export const PURPOSES = [
  'Purchase', 'Refinance', 'Capital Gains', 'Divorce', 'Pre-List / Pre-Sale', 'Relocation',
  'Estate Settlement With Buyout', 'Estate Settlement Title Transfer', 'Probate', 'Title Transfer',
  'Power Of Sale Or Foreclosure', 'Consumer Proposal', 'HST Rebate - Canada Revenue', 'Prenups', 'Update',
  'Internal Asset Management', 'Assist Marketing Subject Property', 'Other',
];

const FR: { [value: string]: string } = {
  'Residential': 'Résidentiel', 'Commercial': 'Commercial', 'Land / Vacant Land': 'Terrain / terrain vacant', 'Machinery / Equipment': 'Machinerie / équipement',
  'Purchase': 'Achat', 'Refinance': 'Refinancement', 'Capital Gains': 'Gains en capital', 'Divorce': 'Divorce ou séparation',
  'Pre-List / Pre-Sale': 'Avant la mise en vente', 'Relocation': 'Réinstallation',
  'Estate Settlement With Buyout': 'Succession avec rachat de parts', 'Estate Settlement Title Transfer': 'Succession : transfert de titre',
  'Probate': 'Homologation / succession', 'Title Transfer': 'Transfert de titre', 'Power Of Sale Or Foreclosure': 'Vente forcée ou reprise hypothécaire',
  'Consumer Proposal': 'Proposition de consommateur', 'HST Rebate - Canada Revenue': 'Remboursement de TVH (Agence du revenu du Canada)',
  'Prenups': 'Contrat de mariage', 'Update': 'Mise à jour d’un rapport', 'Internal Asset Management': 'Gestion interne d’actifs',
  'Assist Marketing Subject Property': 'Aide à la mise en marché', 'Other': 'Autre',
  'Full Appraisal': 'Évaluation complète', 'Full Appraisal With Market Rent': 'Évaluation complète avec loyer du marché', 'Market Rent': 'Loyer du marché',
  'Cancelled Appraisal - Report Written': 'Évaluation annulée, rapport rédigé', 'Drive-By': 'Inspection extérieure seulement', 'Desktop Appraisal': 'Évaluation sur dossier (sans visite)',
  'Progress Report': 'Rapport d’avancement des travaux', 'Completion Certificate': 'Certificat d’achèvement', 'Replacement Cost': 'Coût de remplacement', 'Consulting Request': 'Consultation',
  'MLS Sale': 'Vente MLS', 'Private Sale': 'Vente privée', 'New Construction': 'Construction neuve',
  'As If': 'Dans son état actuel', 'As If Completed': 'Comme si les travaux étaient terminés', 'Variation for new construction': 'Variante pour construction neuve',
  '1st Mortgage': '1re hypothèque', '2nd Mortgage': '2e hypothèque',
  'Detached': 'Maison individuelle', 'Row Unit': 'Maison en rangée', 'Semi Detached': 'Jumelé', 'Apartment': 'Appartement', 'Condominium': 'Condo / copropriété',
  'Yes': 'Oui', 'No': 'Non', 'Surface': 'Extérieur', 'Covered': 'Couvert', 'Underground': 'Souterrain',
  '1 ½ Storey': 'Un étage et demi', '2 Storey': 'Deux étages', '3 Storey': 'Trois étages', 'Fourplex': 'Quadruplex', 'Bungalow (1 Storey)': 'Bungalow (un étage)',
  'Bungalow With Loft': 'Bungalow avec loft', 'Double': 'Double', 'Duplex / Secondary Dwelling Unit / In-Law Suite': 'Duplex / logement secondaire / logement intergénérationnel',
  'Hi-Ranch': 'Bungalow surélevé', 'Mobile': 'Maison mobile', 'Modular': 'Maison modulaire', 'One Level': 'Plain-pied', 'Split Level': 'Paliers multiples', 'Triplex': 'Triplex',
};

export const optionLabel = (value: string, fr: boolean): string => (fr && FR[value]) || value;
