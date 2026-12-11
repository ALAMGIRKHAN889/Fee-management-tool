export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthName = (m) => MONTHS[m - 1] || '-';
export const money = (v) => 'Rs ' + Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
// Local date (UTC nahi) taake Pakistan mein raat 12 se 5 baje tak ghalat din na aaye
export const toInputDate = (d) => {
  if (!d) return '';
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
export const initial = (name) => (name || '?').trim().charAt(0).toUpperCase();
