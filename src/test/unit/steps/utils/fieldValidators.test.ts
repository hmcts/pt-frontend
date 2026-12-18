import {
  getTextLengthError,
  getTooShortErrorIfUnderMinimumCharacters,
  looksLikeHtml,
  normaliseLineBreaks,
  stripHtmlTags,
  textAreaIsValidLength,
} from '../../../../main/steps/utils/fieldValidators';

describe('looksLikeHtml', () => {
  it('returns false for comparison text with many spaces after <', () => {
    expect(looksLikeHtml(`1 bedroom is <${' '.repeat(5000)}2 bedrooms`)).toBe(false);
  });

  it('returns true for spaced tag-like markup', () => {
    expect(looksLikeHtml('< script>alert(1)</script>')).toBe(true);
  });
});

describe('stripHtmlTags', () => {
  it('strips tags per jsxss no-tag example', () => {
    const input = '<strong>hello</strong><script>alert(/xss/);</script>end';
    expect(stripHtmlTags(input)).toBe('helloend');
  });

  describe('unchanged plain text', () => {
    it.each([
      ['Assured shorthold', 'free text'],
      ["O'Brien", 'name with apostrophe'],
      ['07123456789', 'phone number'],
      ['user@example.com', 'email address'],
      ['1234.56', 'currency amount'],
      ['SW1A 1AA', 'postcode'],
      ['1 bedroom is < 2 bedrooms', 'less-than comparison'],
      ['1 bedroom > 2 bedrooms', 'greater-than comparison'],
      ['Bedroom 1 < 2 (smaller room)', 'comparison with parenthetical'],
    ])('returns %s unchanged (%s)', input => {
      expect(stripHtmlTags(input)).toBe(input);
    });
  });

  it('strips script tags when input looks like HTML', () => {
    const input = '<script>alert(1)</script>hello';
    expect(stripHtmlTags(input)).toBe('hello');
  });

  it('strips non-script HTML tags', () => {
    expect(stripHtmlTags('<strong>x</strong>')).toBe('x');
  });

  it('leaves plain-text XSS-style attribute injection unchanged (spike gap)', () => {
    const input = '" onfocus="alert(1)';
    expect(stripHtmlTags(input)).toBe(input);
  });
});

describe('normaliseLineBreaks', () => {
  it('turns a CRLF or a lone CR into a single LF', () => {
    expect(normaliseLineBreaks('a\r\nb\rc\nd')).toBe('a\nb\nc\nd');
  });
});

describe('textAreaIsValidLength', () => {
  it('returns false when value for text area exceeds max', () => {
    expect(textAreaIsValidLength('Here is my test string', 5)).toBe(false);
  });

  it('returns true when value entered is a valid length', () => {
    expect(textAreaIsValidLength('Here is my test string')).toBe(true);
  });

  it('counts a submitted line break as one character, matching the character count on the page', () => {
    expect(textAreaIsValidLength('a'.repeat(4996) + '\r\n\r\n', 5000)).toBe(true);
  });

  it('counts a lone carriage return as one character', () => {
    expect(textAreaIsValidLength('a'.repeat(4998) + '\r', 5000)).toBe(true);
  });

  it('still rejects a value over the max once line breaks are normalised', () => {
    expect(textAreaIsValidLength('a'.repeat(4999) + '\r\n\r\n', 5000)).toBe(false);
  });

  describe('getTextLengthError', () => {
    it('returns undefined when value is empty', () => {
      expect(getTextLengthError(undefined, 2, 50)).toBeUndefined();
      expect(getTextLengthError('', 2, 50)).toBeUndefined();
    });

    it('returns "tooShort" when value is shorter than min', () => {
      expect(getTextLengthError('a', 2, 50)).toBe('tooShort');
    });

    it('returns "tooLong" when value is longer than max', () => {
      expect(getTextLengthError('a'.repeat(51), 2, 50)).toBe('tooLong');
    });

    it('returns undefined when value is within min and max', () => {
      expect(getTextLengthError('a'.repeat(25), 2, 50)).toBeUndefined();
    });

    it('counts line breaks as one character each', () => {
      expect(getTextLengthError('a'.repeat(49) + '\r\n', 2, 50)).toBeUndefined();
      expect(getTextLengthError('a'.repeat(48) + '\r\n\r\n', 2, 50)).toBeUndefined();
      expect(getTextLengthError('a'.repeat(48) + '\r\n\r\n\r\n', 2, 50)).toBe('tooLong');
    });
  });

  describe('getTooShortErrorIfUnderMinimumCharacters', () => {
    it('returns the tooShort error key when value is shorter than 2 characters', () => {
      expect(getTooShortErrorIfUnderMinimumCharacters('a', 'landlordAddressLine1')).toBe(
        'errors.landlordAddressLine1.tooShort'
      );
    });

    it('returns true if 2 characters or more', () => {
      expect(getTooShortErrorIfUnderMinimumCharacters('ab', 'landlordAddressLine1')).toBe(true);
    });

    it('returns the tooShort error when set to min 3 characters and it has 2 characters', () => {
      expect(getTooShortErrorIfUnderMinimumCharacters('ab', 'landlordAddressLine1', 3)).toBe(
        'errors.landlordAddressLine1.tooShort'
      );
    });

    it('returns true set to min 3 characters and 3 characters or more', () => {
      expect(getTooShortErrorIfUnderMinimumCharacters('abc', 'landlordAddressLine1')).toBe(true);
    });

    it('counts a line break as one character', () => {
      expect(getTooShortErrorIfUnderMinimumCharacters('ab\r\n', 'landlordAddressLine1', 4)).toBe(
        'errors.landlordAddressLine1.tooShort'
      );
    });

    it('returns true when blank value', () => {
      expect(getTooShortErrorIfUnderMinimumCharacters('', 'landlordAddressLine1')).toBe(true);
      expect(getTooShortErrorIfUnderMinimumCharacters(undefined, 'landlordAddressLine1')).toBe(true);
    });
  });
});
