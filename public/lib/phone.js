// Indian mobile numbers only: 10 digits starting 6-9, with or without +91 / 91 / 0 in front.
// Returns "+91XXXXXXXXXX", or null when it is not a mobile number we can call.
export function toIndianMobile(input) {
  if (typeof input !== "string") return null;
  const digits = input.replace(/[^\d]/g, "");
  const ten = digits.length === 12 && digits.startsWith("91") ? digits.slice(2)
    : digits.length === 11 && digits.startsWith("0") ? digits.slice(1)
    : digits;
  return /^[6-9]\d{9}$/.test(ten) ? `+91${ten}` : null;
}
