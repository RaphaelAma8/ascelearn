export const AFRICAN_COUNTRIES = [
  "Algeria", "Angola", "Benin", "Botswana", "Burkina Faso", "Burundi", "Cabo Verde", "Cameroon",
  "Central African Republic", "Chad", "Comoros", "Democratic Republic of the Congo", "Republic of the Congo",
  "Djibouti", "Egypt", "Equatorial Guinea", "Eritrea", "Eswatini", "Ethiopia", "Gabon", "Gambia", "Ghana",
  "Guinea", "Guinea-Bissau", "Ivory Coast", "Kenya", "Lesotho", "Liberia", "Libya", "Madagascar", "Malawi",
  "Mali", "Mauritania", "Mauritius", "Morocco", "Mozambique", "Namibia", "Niger", "Nigeria", "Rwanda",
  "Sao Tome and Principe", "Senegal", "Seychelles", "Sierra Leone", "Somalia", "South Africa", "South Sudan",
  "Sudan", "Tanzania", "Togo", "Tunisia", "Uganda", "Zambia", "Zimbabwe",
];

export const CATEGORIES = [
  "Data Science",
  "Business & Entrepreneurship",
  "Design",
  "Technology",
  "Health",
  "Agriculture",
  "Language",
];

export const SPINE_COLORS = ["#1F4E9C", "#D9A441", "#1E8A5C", "#5C4C9C", "#C1543A", "#1E8A8A"];

// Hard platform rule (spec section 48): no course may ever exceed this price.
// Enforced server-side in actions/courses.ts — never trust a client-submitted price alone.
export const PLATFORM_MAX_COURSE_PRICE = 50;
export const PLATFORM_MIN_COURSE_PRICE = 0;
