// Thousands separator + 2 decimals, Hermes-safe (no Intl dependency).
export const formatMoney = (n: number | string | undefined) => {
  const num = Number(n ?? 0);
  const fixed = (isNaN(num) ? 0 : num).toFixed(2);
  const [int, dec] = fixed.split(".");
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${dec}`;
};
