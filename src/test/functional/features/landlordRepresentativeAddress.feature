@JIRA-EPIC:HDPD-1751 @regression
Feature: Landlord representative address

    Background:
        Given the user navigates to PT url
        And the user has successfully logged on to market-rent-determination application
        When user clicks on the my application link
        Then check that the user is redirected to the application-type page
        And I select the option "Challenge my rent as excessive within the first 6 months of the tenancy"
        And I click "Continue"
        Then check that the user is redirected to the "tenancy-type" page
        And I select the option "Assured periodic tenancy"
        And I click "Continue"
        Then check that the user is redirected to the task-list citizen dashboard page
        When I click "Landlord details including any representatives" link
        Then I check that the text "Is your landlord an individual or an organisation?" is displayed on the page
        And I select "Organisation" for the question "Is your landlord an individual or an organisation?"
        And I enter "HMCTS" for the question "What is the organisation’s name?"
        And I click "Save and continue"
        And I enter "100 Test Street" for the question "Address line 1"
        And I enter "Flat 2" for the question "Address line 2 (optional)"
        And I enter "London" for the question "Town or city"
        And I enter "E1 1AA" for the question "Postcode"
        And I enter "United Kingdom" for the question "Country"
        And I click "Save and continue"
        And I enter "landlord@test.com" for the question "What is your landlord's email address?"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Does your landlord have a representative?" is displayed on the page
        And I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        And I enter "John" for the question "First name"
        And I enter "Smith" for the question "Last name"
        And I click "Save and continue"


    @AC1 @JIRA-TEST-KEY:PTSD-1149
    Scenario: Verify landlord representative address page content
        Then I check that the text "The landlord's representative's address" is displayed on the page
        And I check that the text "Address line 1" is displayed on the page
        And I check that the text "Address line 2 (optional)" is displayed on the page
        And I check that the text "Town or city" is displayed on the page
        And I check that the text "County or region (optional)" is displayed on the page
        And I check that the text "Postcode or area code (optional)" is displayed on the page
        And I check that the text "Leave blank if the address does not have one" is displayed on the page


    @AC2 @JIRA-TEST-KEY:PTSD-1150
    Scenario: Citizen successfully enters representative address details

        When I enter "221 Baker Street" for the question "Address line 1"
        And I enter "Building A" for the question "Address line 2 (optional)"
        And I enter "London" for the question "Town or city"
        And I enter "Greater London" for the question "County or region (optional)"
        And I enter "NW1 6XE" for the question "Postcode or area code (optional)"
        And I click "Save and continue"
        And I check that the text "The landlord's representative’s email address (optional)" is displayed on the page

    @AC3 @JIRA-TEST-KEY:PTSD-1151
    Scenario: Citizen saves representative address and returns to dashboard
        When I enter "221 Baker Street" for the question "Address line 1"
        And I enter "London" for the question "Town or city"
        And I click "Save for later"
        Then check that the user is redirected to the task-list citizen dashboard page


    @AC4 @JIRA-TEST-KEY:PTSD-1152
    Scenario: Citizen completes mandatory address fields only
        When I enter "221 Baker Street" for the question "Address line 1"
        And I enter "London" for the question "Town or city"
        And I click "Save and continue"
        And I check that the text "The landlord's representative’s email address (optional)" is displayed on the page

    @AC5 @JIRA-TEST-KEY:PTSD-1152
    Scenario: Accept UK postcode format
        When I enter "221 Baker Street" for the question "Address line 1"
        And I enter "London" for the question "Town or city"
        And I enter "SW1A 1AA" for the question "Postcode or area code (optional)"
        And I click "Save and continue"
        And I check that the text "The landlord's representative’s email address (optional)" is displayed on the page

    @AC6 @JIRA-TEST-KEY:PTSD-1153
    Scenario: Accept US ZIP code format
        When I enter "123 Main Street" for the question "Address line 1"
        And I enter "New York" for the question "Town or city"
        And I enter "SL11RR" for the question "Postcode or area code (optional)"
        And I click "Save and continue"
        And I check that the text "The landlord's representative’s email address (optional)" is displayed on the page

    @AC7 @JIRA-TEST-KEY:PTSD-1154
    Scenario: Display error when Address line 1 is empty
        When I enter "London" for the question "Town or city"
        And I click "Save and continue"
        Then I check that the error message "Enter address line 1, typically the building and street" is displayed on the page

    @AC8 @JIRA-TEST-KEY:PTSD-1154
    Scenario: Display error when Town or city is empty
        When I enter "221 Baker Street" for the question "Address line 1"
        And I click "Save and continue"
        Then I check that the error message "Enter town or city" is displayed on the page

    @AC9 @JIRA-TEST-KEY:PTSD-1154
    Scenario: Display validation error when Address line 1 contains less than 2 characters
        When I enter "A" for the question "Address line 1"
        And I enter "London" for the question "Town or city"
        And I click "Save and continue"
        Then I check that the error message "Address line 1 must be 2 characters or more" is displayed on the page

    @AC10 @JIRA-TEST-KEY:PTSD-1154
    Scenario: Display validation error when Address line 2 contains less than 2 characters
        When I enter "221 Baker Street" for the question "Address line 1"
        And I enter "A" for the question "Address line 2 (optional)"
        And I enter "London" for the question "Town or city"
        And I click "Save and continue"
        Then I check that the error message "Address line 2 must be 2 characters or more" is displayed on the page

    @AC11 @JIRA-TEST-KEY:PTSD-1154
    Scenario: Display validation error when Town or city contains less than 2 characters
        When I enter "221 Baker Street" for the question "Address line 1"
        And I enter "A" for the question "Town or city"
        And I click "Save and continue"
        Then I check that the error message "Town or city must be 2 characters or more" is displayed on the page

    @AC12 @JIRA-TEST-KEY:PTSD-1154
    Scenario: Verify GOV UK error summary for multiple invalid fields
        When I click "Save and continue"
        Then I check that the error message "Enter address line 1, typically the building and street" is displayed on the page
        And I check that the error message "Enter town or city" is displayed on the page
