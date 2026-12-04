// import { config as testConfig } from '../config';
import { extraSupport } from '../functional/page-data/extraSupport.data';

const { I } = inject();
// const ptUrl = (path: string): string => new URL(path, testConfig.TEST_URL).toString();

Given('I click what support is available', () => {
  I.click(extraSupport.extraSupportAvailabilitylocator);
});
