@JIRA-EPIC:HDPD-1748 @regression
Feature: Update Landlord's representative flow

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
        And I enter "HMCS" for the question "What is the organisation’s name?"
        And I click "Save and continue"
        When I enter "100" for the question "Address line 1"
        And I enter "Test Street" for the question "Address line 2 (optional)"
        And I enter "London" for the question "Town or city"
        And I enter "E1 1AA" for the question "Postcode"
        And I enter "UK" for the question "Country"
        And I click "Save and continue"
        And I enter "test@gmail.com" for the question "What is your landlord's email address?"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Does your landlord have a representative?" is displayed on the page
        And I check the page for accessibility issues

    @AC1 @JIRA-TEST-KEY:PTSD-1125
    Scenario: Verify triage question page content
        And I check that the text "This could be a letting agent or legal representative" is displayed on the page



    @AC2 @JIRA-TEST-KEY:PTSD-1126
    Scenario: Navigate to representative details page when Yes is selected
        When I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        Then I check that the text "The landlord's representative’s details" is displayed on the page
        And I check the page for accessibility issues

    @AC3 @JIRA-TEST-KEY:PTSD-1127
    Scenario: Verify error message when no option selected
        When I click "Save and continue"
        Then I check that the error message "Select whether your landlord has a representative" is displayed on the page

    @AC4 @JIRA-TEST-KEY:PTSD-1126
    Scenario Outline: Skip representative flow when No or I'm not sure is selected
        When I select "<option>" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        Then I check that the text "Check your answers - Landlord details" is displayed on the page
        And I check the page for accessibility issues

        Examples:
            | option       |
            | No           |
            | I'm not sure |


    @AC4 @JIRA-TEST-KEY:PTSD-1128
    Scenario: Verify representative details page fields

        When I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        Then I check that the text "The landlord's representative’s details" is displayed on the page
        And I check that the text "First name" is displayed on the page
        And I check that the text "Last name" is displayed on the page
        And I check that the text "Company name (optional)" is displayed on the page
        And the field "Reference number for communication (optional)" is "not displayed"


    @AC5 @JIRA-TEST-KEY:PTSD-1129
    Scenario Outline: Representative details validation errors
        When I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        And I enter "<firstName>" for the label "First name"
        And I enter "<lastName>" for the label "Last name"
        And I enter "<companyName>" for the label "Company name"
        And I click "Save and continue"
        Then I check that the error message "<errorMessage>" is displayed on the page


        Examples:
            | firstName | lastName | companyName | errorMessage                                                                                                |
            |           | Smith    |             | Enter a first name                                                                                          |
            | John      |          |             | Enter a last name                                                                                           |
            | John123   | Smith    |             | First name must only include letters a to z, and special characters such as hyphens, spaces and apostrophes |
            | John      | Smith123 |             | Last name must only include letters a to z, and special characters such as hyphens, spaces and apostrophes  |
            | J         | Smith    |             | First name must be 2 characters or more                                                                     |
            | John      | S        |             | Last name must be 2 characters or more                                                                      |

    @AC5 @JIRA-TEST-KEY:PTSD-1129

    Scenario: Verify first name maximum length validation

        When I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        When I enter "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" in "First name"
        And I click "Save and continue"
        Then I check that the error message "First name must be 100 characters or less" is displayed on the page

    @AC6 @JIRA-TEST-KEY:PTSD-1129
    Scenario: Verify last name maximum length validation

        When I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        And I enter "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB" in "Last name"
        And I click "Save and continue"
        Then I check that the error message "Last name must be 100 characters or less" is displayed on the page


    @AC6 @JIRA-TEST-KEY:PTSD-1130
    Scenario: Verify representative email page content

        When I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        And I enter "John" for the label "First name"
        And I enter "Smith" for the label "Last name"
        And I enter "hmc" for the label "Company name"
        And I click "Save and continue"
        Then I check that the text "The landlord's representative’s email address (optional)" is displayed on the page
        And I check the page for accessibility issues


    @AC6 @JIRA-TEST-KEY:PTSD-1130
    Scenario Outline: Verify invalid email address validation
        When I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        And I enter "John" for the label "First name"
        And I enter "Smith" for the label "Last name"
        And I enter "hmc" for the label "Company name"
        And I click "Save and continue"
        When I enter "<email>" for the label "The landlord's representative’s email address (optional)"
        And I click "Save and continue"
        Then I check that the error message "Email address must be in the correct format, like name@example.com" is displayed on the page

        Examples:
            | email      |
            | abc        |
            | abc@       |
            | abc.com    |
            | @gmail.com |

    @AC6 @JIRA-TEST-KEY:PTSD-1131
    Scenario: Continue with blank email address

        When I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        And I enter "John" for the label "First name"
        And I enter "Smith" for the label "Last name"
        And I enter "hmc" for the label "Company name"
        And I click "Save and continue"
        Then I check that the text "The landlord's representative’s email address (optional)" is displayed on the page
        When I click "Save and continue"
        Then I check that the text "The landlord's representative’s contact phone number (optional)" is displayed on the page
        And I check the page for accessibility issues

    @AC7 @JIRA-TEST-KEY:PTSD-1131
    Scenario Outline: Verify invalid phone number validation
        When I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        And I enter "John" for the label "First name"
        And I enter "Smith" for the label "Last name"
        And I enter "hmc" for the label "Company name"
        And I click "Save and continue"
        Then I check that the text "The landlord's representative’s email address (optional)" is displayed on the page
        And I click "Save and continue"
        When I enter "<phoneNumber>" for the label "The landlord's representative’s contact phone number (optional)"
        And I click "Save and continue"
        Then I check that the error message "Phone number must be in the correct format, like 01632 960 001, 07700 900 982 or +44 808 157 0192" is displayed on the page

        Examples:
            | phoneNumber    |
            | abcdef         |
            | 123abc         |
            | ++447700900982 |
            | 123            |

    @AC8 @JIRA-TEST-KEY:PTSD-1132
    Scenario: Verify Save for later functionality from representative flow

        When I click "Save for later"
        Then check that the user is redirected to the task-list citizen dashboard page