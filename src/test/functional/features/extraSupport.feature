@JIRA-TEST-KEY:HDPD-1594 @regression
Feature: Verify Notice proposing a new rent question Check Your Answers Page

    Background:
        And the user has successfully logged on to market-rent-determination application
        When user clicks on the my application link
        Then check that the user is redirected to the application-type page
        And I select the option "Challenge my rent as excessive within the first 6 months of the tenancy"
        And I click "Continue"
        Then check that the user is redirected to the "tenancy-type" page
        And I select the option "Assured periodic tenancy"
        And I click "Continue"
        Then check that the user is redirected to the task-list citizen dashboard page
        When I click "Tell us if you need extra support during your case" link
        Then I check that the text "Extra support during your case" is displayed on the page


    @AC1 @JIRA-TEST-KEY:PTSD-1073
    Scenario: Verify Check your answers page content

        And I check that the text "Some people need support to access information and use our services. We" is displayed on the page
        And I check that the text "call this a reasonable adjustment. Some reasonable adjustments need to be" is displayed on the page
        And I check that the text "agreed by the judge or HMCTS. You can discuss with the tribunal if your needs" is displayed on the page
        And I click what support is available
        Then I check that the text "Reasonable adjustments can include:" is displayed on the page
        And I check that the text "documents in alternative formats, colours and fonts" is displayed on the page
        And I check that the text "help with communicating, sight, hearing, speaking and interpretation" is displayed on the page
        And I check that the text "access and mobility support if you attend a hearing in person" is displayed on the page
        And I check that the text "Do you have a physical, mental or learning disability or health condition that means you need support during your case?" is displayed on the page
        And I check the page for accessibility issues

    @AC2 @JIRA-TEST-KEY:PTSD-1074
    Scenario: Select Yes radio button and click on save and continue button

        When I select "Yes" for the question "Do you have a physical, mental or learning disability or health condition that means you need support during your case?"
        Then I check that the text "Tell us what support you need to ask for" is displayed on the page
        And I enter "s" for the label "Tell us what support you need to ask for"
        And I click "Save and continue"
        Then I check that the error message "Details about the support you need must be 2 characters or more" is displayed on the page
        When  I enter "Need docudment detail" for the label "Tell us what support you need to ask for"
        And I click "Save and continue"
        Then I check that the text "Support for physical and mental health conditions" is displayed on the page
        And I check that the text "Check your answers" is displayed on the page
        And I check the page for accessibility issues


    @AC3 @JIRA-TEST-KEY:PTSD-1075
    Scenario: Select No radio button and click on save and continue button

        When I select "No - I do not need any support at this time" for the question "Do you have a physical, mental or learning disability or health condition that means you need support during your case?"
        And I click "Save and continue"
        Then I check that the text "Support for physical and mental health conditions" is displayed on the page
        And I check that the text "Check your answers" is displayed on the page


    @AC4 @JIRA-TEST-KEY:PTSD-1076
    Scenario: Select save for later button

        When I click "Save for later"
        Then check that the user is redirected to the task-list citizen dashboard page


    @AC5 @JIRA-TEST-KEY:PTSD-1077
    Scenario: check text are not displayed when what support is available is click twice

        When I click what support is available
        Then I check that the text "Reasonable adjustments can include:" is displayed on the page
        And I click what support is available
        Then the field "Reasonable adjustments can include:" is "not displayed"


    @AC6 @JIRA-TEST-KEY:PTSD-1078
    Scenario: Validate error message without selecting any value

        When I click "Save and continue"
        Then I check that the error message "Select whether you have a physical, mental or learning disability or health condition that means you need support during your case" is displayed on the page