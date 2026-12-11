export type Denomination = 5 | 10 | 20 | 50 | 100 | 200 | 500 | 'mixed' | 'sticker-pack';

export type PrintType = '2-sided' | '1-sided';
export type FinishType = 'crisp-vault' | 'weathered-stunt' | 'aged-crime';
export type CoreCategory = 'single' | 'prop-money-uk' | 'holographic-stickers';
export type ProductCategory = 'all' | 'stack' | 'single' | 'prop-money-uk' | 'holographic-stickers';

export interface ProductCompliance {
  standard: string;
  markings: string;
  scale: string;
  paperGrade: string;
}

export interface ProductSpecifications {
  dimensions: string;
  weight: string;
  packaging: string;
  cameraSuitability: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  denomination: Denomination;
  currencySymbol?: '€' | '£';
  unitLabel?: string;
  faceValue: string;
  price: number;
  coreCategory: CoreCategory;
  category: 'stack' | 'single' | 'prop-money-uk' | 'holographic-stickers';
  printType: PrintType;
  finish: FinishType;
  billsPerUnit: number;
  compliance: ProductCompliance;
  image: string;
  gallery?: string[];
  tag?: string;
  description: string;
  specifications: ProductSpecifications;
  inStock: boolean;
  shipsIn: string;
  isDoubleSided?: boolean;
  isAged?: boolean;
}

export type PackageId = 'standard' | 'popular' | 'pro' | 'bulk';

export interface PackageOption {
  id: PackageId;
  name: string;
  price: number;
  priceLabel: string;
  bundleValue: string;
  badge?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedPrintType: PrintType;
  selectedFinish: FinishType;
  selectedPackage?: PackageOption;
}

export interface DiscountTier {
  minQuantity: number;
  discountPercent: number;
  label: string;
  badge: string;
}

export interface StudioOrderQuote {
  productionTitle: string;
  propMaster: string;
  studioEmail: string;
  shootDate: string;
  vatNumber: string;
  projectCode: string;
  shippingOption: 'standard' | 'express_courier' | 'same_day_set';
}
