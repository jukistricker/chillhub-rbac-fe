const USER_TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const formatToLocalTime = (isoString: any) => {
  if (!isoString) return '';
  
  const date = new Date(isoString);
  
  // Tạo bộ formatter custom chi tiết
  const formatter = new Intl.DateTimeFormat(undefined, {
    timeZone: USER_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false // Ép dùng định dạng 24h
  });

  // Bóc tách các thành phần thời gian ra để tự ghép chuỗi
  const parts = formatter.formatToParts(date);
  const hash = Object.fromEntries(parts.map(p => [p.type, p.value]));

  return `${hash.hour}:${hash.minute}:${hash.second} ${hash.day}/${hash.month}/${hash.year}`;
};

export { USER_TIMEZONE };