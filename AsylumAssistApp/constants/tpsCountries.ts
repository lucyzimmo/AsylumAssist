// TPS Countries and Expiration Dates
// Source: Department of Homeland Security (DHS)

export interface TPSCountry {
  code: string;
  name: string;
  expirationDate: string; // ISO date string
  lastUpdated: string;
  description: string;
}

export const TPS_COUNTRIES: TPSCountry[] = [
  { code: 'VE', name: 'Venezuela', expirationDate: '2025-05-19', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'AF', name: 'Afghanistan', expirationDate: '2025-07-22', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'CM', name: 'Cameroon', expirationDate: '2025-08-05', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'NP', name: 'Nepal', expirationDate: '2025-08-20', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'HN', name: 'Honduras', expirationDate: '2025-09-08', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'NI', name: 'Nicaragua', expirationDate: '2025-09-08', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'SY', name: 'Syria', expirationDate: '2025-11-08', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'SS', name: 'South Sudan', expirationDate: '2025-11-21', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'MM', name: 'Burma (Myanmar)', expirationDate: '2025-11-03', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'ET', name: 'Ethiopia', expirationDate: '2025-11-25', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'HT', name: 'Haiti', expirationDate: '2025-12-12', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'YE', name: 'Yemen', expirationDate: '2026-02-03', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'SO', name: 'Somalia', expirationDate: '2026-03-03', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'SV', name: 'El Salvador', expirationDate: '2026-03-17', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'SD', name: 'Sudan', expirationDate: '2026-09-09', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' },
  { code: 'UA', name: 'Ukraine', expirationDate: '2026-10-19', lastUpdated: '2025-10-25', description: 'Ongoing armed conflict and extraordinary conditions' }
];


export const getTPSCountryOptions = () => {
  return TPS_COUNTRIES.map(country => ({
    label: country.name,
    value: country.code,
    searchText: country.name
  }));
};

export const getTPSExpirationDate = (countryCode: string): string | null => {
  const country = TPS_COUNTRIES.find(c => c.code === countryCode);
  return country ? country.expirationDate : null;
};

export const getTPSCountryInfo = (countryCode: string): TPSCountry | null => {
  return TPS_COUNTRIES.find(c => c.code === countryCode) || null;
};

export const isTPSActive = (countryCode: string): boolean => {
  const expirationDate = getTPSExpirationDate(countryCode);
  if (!expirationDate) return false;
  
  const expiration = new Date(expirationDate);
  const now = new Date();
  
  return now < expiration;
};

export const getTPSStatusMessage = (countryCode: string): string => {
  const country = getTPSCountryInfo(countryCode);
  if (!country) return 'Country not found';
  
  const isActive = isTPSActive(countryCode);
  const expirationDate = new Date(country.expirationDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  if (isActive) {
    return `TPS for ${country.name} is currently active and expires on ${expirationDate}.`;
  } else {
    return `TPS for ${country.name} expired on ${expirationDate}.`;
  }
};