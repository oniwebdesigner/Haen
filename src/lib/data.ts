import "server-only";
import { cache } from "react";
import { getBrands, getCatalog, getCategories } from "./repo";

export const catalog = cache(getCatalog);
export const brands = cache(getBrands);
export const categories = cache(getCategories);
