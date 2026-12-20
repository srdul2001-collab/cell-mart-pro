export const SRI_LANKA_DISTRICTS = [
  "Colombo",
  "Gampaha",
  "Kalutara",
  "Kandy",
  "Matale",
  "Nuwara Eliya",
  "Galle",
  "Matara",
  "Hambantota",
  "Jaffna",
  "Kilinochchi",
  "Mannar",
  "Vavuniya",
  "Mullaitivu",
  "Batticaloa",
  "Ampara",
  "Trincomalee",
  "Kurunegala",
  "Puttalam",
  "Anuradhapura",
  "Polonnaruwa",
  "Badulla",
  "Monaragala",
  "Ratnapura",
  "Kegalle"
] as const;

export const DELIVERY_FEE_COLOMBO_LKR = 450;
export const DELIVERY_FEE_OUTSTATION_LKR = 650;

export function calculateDeliveryFee(district: string): number {
  return district === "Colombo" || district === "Gampaha"
    ? DELIVERY_FEE_COLOMBO_LKR
    : DELIVERY_FEE_OUTSTATION_LKR;
}
