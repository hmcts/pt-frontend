import type { Request } from 'express';
import type { TFunction } from 'i18next';

import { buildSectionCyaRows } from '../../../../main/steps/application/review-submit-and-pay/tell-us-if-you-need-help/check-your-answers-help-with-fees/buildSectionCyaRows';

const t = ((key: string) => key) as unknown as TFunction;

const CASE_REF = '1234123412341234';
const REFERENCE = 'HWF-A1B-23C';
const OTHER_REFERENCE = 'HWF-Z9Y-87X';

const ALL_LABELS = ['rows.needHelpWithFees.label', 'rows.appliedForHelpWithFees.label', 'rows.referenceNumber.label'];

const buildReq = (formData: Record<string, unknown> = {}, helpWithFeesDetails: Record<string, unknown> = {}) =>
  ({
    params: { caseReference: CASE_REF },
    session: {
      formData: { [CASE_REF]: formData },
      ccdCase: { caseReference: CASE_REF, helpWithFeesDetails },
    },
  }) as unknown as Request;

const keysOf = (rows: ReturnType<typeof buildSectionCyaRows>) => rows.map(row => row.key.text);
const valuesOf = (rows: ReturnType<typeof buildSectionCyaRows>) => rows.map(row => row.value.text ?? row.value.html);
const pathsOf = (rows: ReturnType<typeof buildSectionCyaRows>) =>
  rows.map(row => row.actions?.items[0].href.split('?')[0]);

const alreadyApplied = {
  'help-with-fees': { needHelpWithFees: 'Yes' },
  'have-you-applied-for-help': {
    appliedForHelpWithFees: 'Yes',
    'appliedForHelpWithFees.referenceNumber': REFERENCE,
  },
};

const notYetApplied = {
  'help-with-fees': { needHelpWithFees: 'Yes' },
  'have-you-applied-for-help': { appliedForHelpWithFees: 'No' },
  'you-need-to-apply-for-help-with-fees': { referenceNumber: OTHER_REFERENCE },
};

describe('buildSectionCyaRows for help with fees', () => {
  it('returns no rows when the route has no case reference', () => {
    const req = { session: {} } as unknown as Request;

    expect(buildSectionCyaRows(req, t)).toEqual([]);
  });

  it('returns no rows when nothing has been answered', () => {
    expect(buildSectionCyaRows(buildReq(), t)).toEqual([]);
  });

  it('shows the reference number when the applicant has already applied', () => {
    const rows = buildSectionCyaRows(buildReq(alreadyApplied), t);

    expect(keysOf(rows)).toEqual(ALL_LABELS);
    expect(valuesOf(rows)).toEqual(['rows.needHelpWithFees.options.Yes', 'options.yes', REFERENCE]);
  });

  it('shows the reference number when the applicant had not already applied', () => {
    const rows = buildSectionCyaRows(buildReq(notYetApplied), t);

    expect(keysOf(rows)).toEqual(ALL_LABELS);
    expect(valuesOf(rows)).toEqual(['rows.needHelpWithFees.options.Yes', 'options.no', OTHER_REFERENCE]);
  });

  it('only shows one row when help is not needed', () => {
    const rows = buildSectionCyaRows(buildReq({ 'help-with-fees': { needHelpWithFees: 'No' } }), t);

    expect(keysOf(rows)).toEqual(['rows.needHelpWithFees.label']);
    expect(valuesOf(rows)).toEqual(['rows.needHelpWithFees.options.No']);
  });

  it('does not show previously entered answers when help is updated to not needed', () => {
    const rows = buildSectionCyaRows(buildReq({ ...alreadyApplied, 'help-with-fees': { needHelpWithFees: 'No' } }), t);

    expect(keysOf(rows)).toEqual(['rows.needHelpWithFees.label']);
    expect(valuesOf(rows)).toEqual(['rows.needHelpWithFees.options.No']);
  });

  it('does not show the saved reference number when the applied answer has changed', () => {
    const rows = buildSectionCyaRows(
      buildReq(
        { 'have-you-applied-for-help': { appliedForHelpWithFees: 'No' } },
        { needHelpWithFees: 'Yes', appliedForHelpWithFees: 'Yes', referenceNumber: REFERENCE }
      ),
      t
    );

    expect(keysOf(rows)).toEqual(['rows.needHelpWithFees.label', 'rows.appliedForHelpWithFees.label']);
  });

  it.each([
    ['Yes', 'have-you-applied-for-help'],
    ['No', 'you-need-to-apply-for-help-with-fees'],
  ])(
    'reads the saved answers when there is no form data and appliedForHelpWithFees is %s',
    (appliedForHelpWithFees, referenceNumberStep) => {
      const rows = buildSectionCyaRows(
        buildReq({}, { needHelpWithFees: 'Yes', appliedForHelpWithFees, referenceNumber: REFERENCE }),
        t
      );

      expect(valuesOf(rows)).toEqual([
        'rows.needHelpWithFees.options.Yes',
        `options.${appliedForHelpWithFees.toLowerCase()}`,
        REFERENCE,
      ]);
      expect(pathsOf(rows)[2]).toBe(`/${CASE_REF}/${referenceNumberStep}`);
    }
  );

  it.each([
    ['already applied', alreadyApplied, 'have-you-applied-for-help'],
    ['not already applied', notYetApplied, 'you-need-to-apply-for-help-with-fees'],
  ])('links each row to the page that asked the question when %s', (_scenario, formData, referenceNumberStep) => {
    const rows = buildSectionCyaRows(buildReq(formData), t);

    expect(pathsOf(rows)).toEqual([
      `/${CASE_REF}/help-with-fees`,
      `/${CASE_REF}/have-you-applied-for-help`,
      `/${CASE_REF}/${referenceNumberStep}`,
    ]);
  });
});
