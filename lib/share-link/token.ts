import { isHousingId } from "@/lib/housing-id";

export function isHousingShareToken(token: string): boolean {
  return token.startsWith("h-") && isHousingId(token.slice(2));
}

export function isValidShareToken(token: string): boolean {
  return /^[0-9a-f]{24}$/.test(token) || isHousingShareToken(token);
}
