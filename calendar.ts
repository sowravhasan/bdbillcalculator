export function currentYear(bn = false) {
  return new Intl.DateTimeFormat(bn ? "bn-BD" : "en-GB", {
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(new Date());
}
