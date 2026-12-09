const { I } = inject();

Given('I clear the value for {string}', async function (fieldName: string) {
  I.clearField(fieldName);
});
