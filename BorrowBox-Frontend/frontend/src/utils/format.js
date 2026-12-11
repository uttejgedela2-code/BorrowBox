// Dates from the API are UTC midnight, so we format them in UTC to avoid off-by-one-day errors.
export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    : '-';

export const formatRange = (start, end) => (start === end ? formatDate(start) : `${formatDate(start)} to ${formatDate(end)}`);

// Today's date as YYYY-MM-DD in the user's own time zone (for <input type="date" min=...>)
export const todayInputValue = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

export const capitalize = (text = '') => text.charAt(0).toUpperCase() + text.slice(1);
