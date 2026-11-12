/**
 * Utility functions untuk format currency dan perhitungan persentase donasi
 */

/**
 * Format angka menjadi format mata uang
 * @param {number} amount - Jumlah angka
 * @param {string} currency - Kode mata uang (IDR, USD, EUR, dll)
 * @returns {string} - Angka terformat (contoh: "Rp 1.000.000" atau "$1,000.00")
 */
export const formatCurrency = (amount, currency = 'IDR') => {
  const num = parseFloat(amount) || 0;
  
  switch (currency.toUpperCase()) {
    case 'IDR':
      // Format: Rp 1.000.000 (tanpa desimal)
      return `Rp ${num.toLocaleString('id-ID', { 
        minimumFractionDigits: 0,
        maximumFractionDigits: 0 
      })}`;
    
    case 'USD':
      // Format: $1,000.00
      return `$${num.toLocaleString('en-US', { 
        minimumFractionDigits: 2,
        maximumFractionDigits: 2 
      })}`;
    
    case 'EUR':
      // Format: €1.000,00
      return `€${num.toLocaleString('de-DE', { 
        minimumFractionDigits: 2,
        maximumFractionDigits: 2 
      })}`;
    
    case 'GBP':
      // Format: £1,000.00
      return `£${num.toLocaleString('en-GB', { 
        minimumFractionDigits: 2,
        maximumFractionDigits: 2 
      })}`;
    
    case 'MYR':
      // Format: RM 1,000.00
      return `RM ${num.toLocaleString('en-MY', { 
        minimumFractionDigits: 2,
        maximumFractionDigits: 2 
      })}`;
    
    default:
      // Fallback: gunakan locale default dengan simbol mata uang
      return `${currency} ${num.toLocaleString('en-US', { 
        minimumFractionDigits: 2,
        maximumFractionDigits: 2 
      })}`;
  }
};

/**
 * Hitung persentase progress donasi
 * @param {number} current - Jumlah terkumpul
 * @param {number} target - Target donasi
 * @returns {number} - Persentase (0-100)
 */
export const calculatePercent = (current, target) => {
  const curr = parseFloat(current) || 0;
  const tgt = parseFloat(target) || 0;
  
  if (tgt <= 0) return 0;
  
  const percent = (curr / tgt) * 100;
  
  // Cap maximum at 100%
  return Math.min(Math.round(percent), 100);
};

/**
 * Format angka singkat untuk tampilan compact (1K, 1M, dll)
 * @param {number} amount - Jumlah angka
 * @returns {string} - Angka terformat singkat
 */
export const formatCompactNumber = (amount) => {
  const num = parseFloat(amount) || 0;
  
  if (num >= 1000000000) {
    return `${(num / 1000000000).toFixed(1)}B`;
  }
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
};
