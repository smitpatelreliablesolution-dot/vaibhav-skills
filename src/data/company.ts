export const COMPANY = {
  brandName: "Vaibhav Silks",
  establishedYear: 1990,
  address: {
    line1: "580–581, Upper Ground Floor,",
    line2: "Jash Textile Market, Ring Road,",
    cityPostal: "Surat – 395002, Gujarat,",
    country: "INDIA",
    full: "580–581, Upper Ground Floor, Jash Textile Market, Ring Road, Surat – 395002, Gujarat, INDIA",
    streetAddress: "580–581, Upper Ground Floor, Jash Textile Market, Ring Road",
    city: "Surat",
    region: "Gujarat",
    postalCode: "395002",
    countryCode: "IN",
  },
  contact: {
    phoneDisplay: "+91 8000123187",
    phoneHref: "tel:+918000123187",
    whatsappNumber: "918000123187",
    whatsappDisplay: "+91 8000123187",
    primaryEmail: "sales@vaibhavsilks.com",
    additionalEmail: "vaibhav@vaibhavsilks.com",
    confirmationSenderEmail: "info@vaibhavsilks.com",
    websiteDisplay: "www.vaibhavsilks.com",
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://www.vaibhavsilks.com",
  },
  colors: {
    cobaltBlue: "#0071BC",
    saffronOrange: "#F5821F",
    crimsonRed: "#ED1C24",
    executiveNavy: "#0A2540",
  },
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${COMPANY.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
