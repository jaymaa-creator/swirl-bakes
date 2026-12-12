export const DELIVERY_ADDRESS_MAX_LENGTH = 300;
export const DELIVERY_UNIT_MAX_LENGTH = 40;

export function formatDeliveryAddress(address, unitNumber = '') {
  const street = address.trim();
  const unit = unitNumber.trim();
  if (!street) return '';
  return unit ? `${street}\nUnit: ${unit}` : street;
}
