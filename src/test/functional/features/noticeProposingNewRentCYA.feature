@JIRA-TEST-KEY:HDPD-586 @regression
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
        When I click "Landlord's notice proposing a new rent" link
        Then I check that the text "Do you have a landlord's notice proposing a new rent to upload?" is displayed on the page
        When I select "Yes" for the question "Do you have a landlord's notice proposing a new rent to upload?"
        And I click "Save and continue"
        Then I check that the text "Upload your landlord’s notice proposing a new rent" is displayed on the page
        When I upload "supported-file"
        And  I click 'Save and continue'
        Then I check that the text "Your notice proposing a new rent" is displayed on the page
        When I select "Yes" for the question "Do you think the notice is legally valid?"
        And  I click 'Save and continue'
        Then I check that the text "Hardship" is displayed on the page
        When I select "Yes" for the question "Will a rent increase on the proposed start date cause you hardship?"
        And  I click 'Save and continue'
        And I check that the text "Upload your supporting evidence for how you would experience hardship (optional)" is displayed on the page
        And  I click 'Save and continue'



    @AC1 @JIRA-TEST-KEY:PTSD-1061 @AC2 @JIRA-TEST-KEY:PTSD-1062
    Scenario: Verify Check your answers page content

        Then I check that the text "Application documents" is displayed on the page
        And I check that the text "Check your answers" is displayed on the page
        And I check that the text "Do you have a landlord’s notice proposing a new rent to upload?" is displayed on the page
        And I check that the text "Upload your landlord’s notice proposing a new rent" is displayed on the page
        And I check that the text "Do you think the notice is legally valid?" is displayed on the page
        And I check that the text "Will a rent increase on the proposed start date cause you hardship?" is displayed on the page
        And I check that the text "You can review and change your answers before you submit your application." is displayed on the page
        And I check the page for accessibility issues


    @AC3 @JIRA-TEST-KEY:PTSD-1063
    Scenario: Verify reason displayed when notice not uploaded

        When I click the change link for "Do you think the notice is legally valid?"
        Then I check that the text "Your notice proposing a new rent" is displayed on the page
        When I select "No" for the question "Do you think the notice is legally valid?"
        And I enter "yes it is valid" for the question "Explain why the notice is not legally valid (optional)"
        And  I click 'Save and continue'
        And  I click 'Save and continue'
        And  I click 'Save and continue'
        And  I click 'Save and continue'
        And I check that the text "Explain why the notice is not legally valid (optional)" is displayed on the page
        And I check the page for accessibility issues


    @AC4 @JIRA-TEST-KEY:PTSD-1064
    Scenario: Verify legal validity explanation is displayed

        When I click the change link for "Do you think the notice is legally valid?"
        Then I check that the text "Your notice proposing a new rent" is displayed on the page
        When I select "No" for the question "Do you think the notice is legally valid?"
        And I enter "Not informed earlier" for the question "Explain why the notice is not legally valid (optional)"
        And  I click 'Save and continue'
        And  I click 'Save and continue'
        And  I click 'Save and continue'
        And  I click 'Save and continue'
        And I check that the text "Not informed earlier" is displayed on the page
        And I check the page for accessibility issues

    @AC5 @JIRA-TEST-KEY:PTSD-1065
    Scenario: Verify legal validity evidence upload is displayed

        When I click the change link for "Do you think the notice is legally valid?"
        Then I check that the text "Your notice proposing a new rent" is displayed on the page
        When I select "No" for the question "Do you think the notice is legally valid?"
        And I enter "Not informed earlier" for the question "Explain why the notice is not legally valid (optional)"
        And  I click 'Save and continue'
        Then I check that the text "Upload evidence to show why you think the notice is not legally valid (optional)" is displayed on the page
        When I upload "supported-file"
        And  I click 'Save and continue'
        Then I check that the text "Hardship" is displayed on the page
        When I select "Yes" for the question "Will a rent increase on the proposed start date cause you hardship?"
        And  I click 'Save and continue'
        And  I click 'Save and continue'
        And I check that the text "Upload evidence to show why you think the notice is not legally valid (optional)" is displayed on the page
        And I check that the text "supportedFile.docx" is displayed on the page
        And I check the page for accessibility issues


    @AC6  @AC7 @JIRA-TEST-KEY:PTSD-1066 @JIRA-TEST-KEY:PTSD-1067
    Scenario: Verify hardship details are displayed

        When I click the change link for "Will a rent increase on the proposed start date cause you hardship?"
        And  I click 'Save and continue'
        Then I check that the text "Upload your supporting evidence for how you would experience hardship (optional)" is displayed on the page
        When I upload "supported-file"
        And  I click 'Save and continue'
        Then I check that the text "Upload your supporting evidence for how you would experience hardship (optional)" is displayed on the page
        And I check that the text "supportedFile.docx" is displayed on the page


    @AC8 @JIRA-TEST-KEY:PTSD-1068 @AC9 @JIRA-TEST-KEY:PTSD-1069
    Scenario: Verify only hardship question displayed when answer is No

        When I click the change link for "Will a rent increase on the proposed start date cause you hardship?"
        And I select "No" for the question "Will a rent increase on the proposed start date cause you hardship?"
        And  I click 'Save and continue'
        Then I check that the text "Will a rent increase on the proposed start date cause you hardship?" is displayed on the page
        And I check that the text "No" is displayed on the page

    @AC10 @JIRA-TEST-KEY:PTSD-1070
    Scenario: Verify Change link functionality

        When I click the change link for "Do you think the notice is legally valid?"
        And I select "No" for the question "Do you think the notice is legally valid?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Check your answers" is displayed on the page
        And I check the page for accessibility issues

    @AC11 @JIRA-TEST-KEY:PTSD-1071
    Scenario: Complete Application Documents section

        When I click "Complete this section"
        Then check that the user is redirected to the task-list citizen dashboard page

    @AC12 @JIRA-TEST-KEY:PTSD-1072
    Scenario: Save Application Documents section for later

        When I click "Save for later"
        Then check that the user is redirected to the task-list citizen dashboard page