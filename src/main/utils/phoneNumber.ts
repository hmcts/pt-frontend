import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

// Parses the number; defaults to GB when no country code is given (e.g. 07...).
// extract: false stops a number being picked out of other text, like "call me on 07400 123456",
// and an extension is rejected, so only a number on its own is accepted.
function parsePhoneNumber(phoneNumber: string) {
  const parsedPhoneNumber = parsePhoneNumberFromString(phoneNumber, { defaultCountry: 'GB', extract: false });
  return parsedPhoneNumber?.ext ? undefined : parsedPhoneNumber;
}

// Valid UK or international landline or mobile.
export function isValidPhoneNumber(phoneNumber: string): boolean {
  return parsePhoneNumber(phoneNumber)?.isValid() ?? false;
}

// Valid mobile, including shared mobile/landline ranges used by countries such as the US and Canada which are returned as FIXED_LINE_OR_MOBILE. Definite landlines are returned as FIXED_LINE and will not be accepted.
export function isValidMobilePhoneNumber(phoneNumber: string): boolean {
  const parsedPhoneNumber = parsePhoneNumber(phoneNumber);
  const phoneNumberType = parsedPhoneNumber?.getType();

  return Boolean(
    parsedPhoneNumber?.isValid() && (phoneNumberType === 'MOBILE' || phoneNumberType === 'FIXED_LINE_OR_MOBILE')
  );
}
