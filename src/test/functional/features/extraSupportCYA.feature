@JIRA-TEST-KEY:HDPD-1595 @regression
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
        And I check the page for accessibility issues

    @AC1 @JIRA-TEST-KEY:PTSD-1089
    Scenario: Verify Check your answers page content

        When I select "No - I do not need any support at this time" for the question "Do you have a physical, mental or learning disability or health condition that means you need support during your case?"
        And I click "Save and continue"
        Then I check that the text "Support for physical and mental health conditions" is displayed on the page
        And I check that the text "Check your answers" is displayed on the page
        And I check that the text "You can review and change your answers before you submit your application." is displayed on the page

    @AC2 @JIRA-TEST-KEY:PTSD-1090
    Scenario: Verify Conditional display: Yes with detail

        When I select "Yes" for the question "Do you have a physical, mental or learning disability or health condition that means you need support during your case?"
        Then I check that the text "Tell us what support you need to ask for" is displayed on the page
        When  I enter "Need docudment detail" for the label "Tell us what support you need to ask for"
        And I click "Save and continue"
        Then I check that the text "Do you have a physical, mental or learning disability or health condition that means you need support during your case?" is displayed on the page
        And I check that the text "Tell us what support you need to ask for" is displayed on the page
        And I check that the text "yes" is displayed on the page
        And I check that the text "you need to ask for	Need docudment detail" is displayed on the page
        And I check the page for accessibility issues

    @AC3 @JIRA-TEST-KEY:PTSD-1091
    Scenario: Verify Conditional display: No

        When I select "No - I do not need any support at this time" for the question "Do you have a physical, mental or learning disability or health condition that means you need support during your case?"
        And I click "Save and continue"
        And I check that the text "Do you have a physical, mental or learning disability or health condition that means you need support during your case?" is displayed on the page
        And I check that the text "No - I do not need any support at this time" is displayed on the page
        And I check the page for accessibility issues


    @AC4 @JIRA-TEST-KEY:PTSD-1092
    Scenario: Verify Change link
        When I select "Yes" for the question "Do you have a physical, mental or learning disability or health condition that means you need support during your case?"
        Then I check that the text "Tell us what support you need to ask for" is displayed on the page
        When  I enter "Need docudment detail" for the label "Tell us what support you need to ask for"
        And I click "Save and continue"
        Then I check that the text "Do you have a physical, mental or learning disability or health condition that means you need support during your case?" is displayed on the page
        When I click the change link for "Do you have a physical, mental or learning disability or health condition that means you need support during your case?"
        Then I check that the text "Extra support during your case" is displayed on the page
        When I select "No - I do not need any support at this time" for the question "Do you have a physical, mental or learning disability or health condition that means you need support during your case?"
        And I click "Save and continue"
        And I check that the text "Do you have a physical, mental or learning disability or health condition that means you need support during your case?" is displayed on the page
        And I check that the text "No - I do not need any support at this time" is displayed on the page

    @AC5 @JIRA-TEST-KEY:PTSD-1093
    Scenario: Verify Complete this section

        When I select "Yes" for the question "Do you have a physical, mental or learning disability or health condition that means you need support during your case?"
        Then I check that the text "Tell us what support you need to ask for" is displayed on the page
        When  I enter "Need docudment detail" for the label "Tell us what support you need to ask for"
        And I click "Save and continue"
        Then I check that the text "Do you have a physical, mental or learning disability or health condition that means you need support during your case?" is displayed on the page
        When I click "Complete this section"
        Then check that the user is redirected to the task-list citizen dashboard page


    @AC6 @JIRA-TEST-KEY:PTSD-1094
    Scenario: Verify Complete this section

        When I select "Yes" for the question "Do you have a physical, mental or learning disability or health condition that means you need support during your case?"
        Then I check that the text "Tell us what support you need to ask for" is displayed on the page
        When  I enter "Need docudment detail" for the label "Tell us what support you need to ask for"
        And I click "Save and continue"
        Then I check that the text "Do you have a physical, mental or learning disability or health condition that means you need support during your case?" is displayed on the page
        When I click "Save for later"
        Then check that the user is redirected to the task-list citizen dashboard page