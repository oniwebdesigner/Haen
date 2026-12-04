import { Manrope, Playfair_Display, Poppins } from "next/font/google";

export const display = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--ff-display",
  display: "swap",
});

export const sans = Manrope({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--ff-sans",
  display: "swap",
});

/** Titujt në telefon. */
export const mobile = Poppins({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  variable: "--ff-mobile",
  display: "swap",
});