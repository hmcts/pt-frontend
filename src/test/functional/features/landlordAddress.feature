@JIRA-TEST-KEY:HDPD-1746 @regression
Feature: Landlord's address
    As a citizen applying for an open market rent determination
    I want to provide my landlord's address
    So that the tribunal can contact my landlord

    Background:
        Given the user navigates to PT url
        And the user has successfully logged on to market-rent-determination application
        When user clicks on the my application link
        Then check that the user is redirected to the application-type page
        When I select the option "Challenge my rent as excessive within the first 6 months of the tenancy"
        And I click "Continue"
        Then check that the user is redirected to the "tenancy-type" page
        When I select the option "Assured periodic tenancy"
        And I click "Continue"
        Then check that the user is redirected to the task-list citizen dashboard page
        When I click "Landlord details including any representatives" link
        Then the page URL should be "landlord-individual-or-organisation"
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        Then the page URL should be "landlord-address"

    @AC1 @JIRA-TEST-KEY:PTSD-1143
    Scenario: The landlord's address page displays its content and controls
        Then the landlord's address page displays its expected content

    @AC2 @JIRA-TEST-KEY:PTSD-1144
    Scenario: Save all address details and continue
        When I enter "10 High Street" for the label "Address line 1"
        And I enter "Flat 2" for the label "Address line 2 (optional)"
        And I enter "London" for the label "Town or city"
        And I enter "Greater London" for the label "County or region (optional)"
        And I enter "SW1A 1AA" for the label "Postcode or area code (optional)"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        Then the page URL should be "landlord-email-address"
        And I should see the text field labelled "What is your landlord's email address? (optional)"

    @AC3 @JIRA-TEST-KEY:PTSD-1145
    Scenario: Save for later returns to the application dashboard
        When I click "Save for later"
        Then check that the user is redirected to the task-list citizen dashboard page

    @AC4 @JIRA-TEST-KEY:PTSD-1146
    Scenario: Continue with only the mandatory address fields
        When I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        Then the page URL should be "landlord-email-address"
        And I should see the text field labelled "What is your landlord's email address? (optional)"
        When I click "Save for later"
        Then check that the user is redirected to the task-list citizen dashboard page

    @AC5 @JIRA-TEST-KEY:PTSD-1147
    Scenario Outline: Accept UK, international and non-standard area codes
        When I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I enter "<postcode>" for the label "Postcode or area code (optional)"
        And I click "Save and continue"
        Then the page URL should be "landlord-email-address"
        And I should see the text field labelled "What is your landlord's email address? (optional)"
        When I click "Save for later"
        Then check that the user is redirected to the task-list citizen dashboard page
        Examples:
            | postcode |
            | SW1A 1AA |
            | 10001    |
            | AREA-42  |

    @AC6 @JIRA-TEST-KEY:PTSD-1148
    Scenario: Empty mandatory fields show linked errors and are not saved
        When I enter "Flat 2" for the label "Address line 2 (optional)"
        And I click "Save and continue"
        Then the page URL should be "landlord-address"
        And I should see an error summary link for "Enter address line 1, typically the building and street"
        And I should see inline error "Enter address line 1, typically the building and street" for the question "Address line 1"
        And I should see an error summary link for "Enter town or city"
        And I should see inline error "Enter town or city" for the question "Town or city"
        And I should see an error summary link for "Enter country"
        And I should see inline error "Enter country" for the question "Country"
        When I click back link
        And I click "Save and continue"
        Then the page URL should be "landlord-address"
        And I check "" for the question "Address line 2 (optional)"

    @AC6 @JIRA-TEST-KEY:PTSD-1148
    Scenario: Values shorter than two characters show linked errors and are not saved
        When I enter "A" for the label "Address line 1"
        And I enter "B" for the label "Address line 2 (optional)"
        And I enter "C" for the label "Town or city"
        And I enter "D" for the label "County or region (optional)"
        And I enter "E" for the label "Country"
        And I click "Save and continue"
        Then the page URL should be "landlord-address"
        And I should see an error summary link for "Address line 1 must be 2 characters or more"
        And I should see inline error "Address line 1 must be 2 characters or more" for the question "Address line 1"
        And I should see an error summary link for "Address line 2 must be 2 characters or more"
        And I should see inline error "Address line 2 must be 2 characters or more" for the question "Address line 2 (optional)"
        And I should see an error summary link for "Town or city must be 2 characters or more"
        And I should see inline error "Town or city must be 2 characters or more" for the question "Town or city"
        And I should see an error summary link for "County or region must be 2 characters or more"
        And I should see inline error "County or region must be 2 characters or more" for the question "County or region (optional)"
        And I should see an error summary link for "Country must be 2 characters or more"
        And I should see inline error "Country must be 2 characters or more" for the question "Country"
        When I click back link
        And I click "Save and continue"
        Then the page URL should be "landlord-address"
        And I check "" for the question "Address line 1"
        And I check "" for the question "Address line 2 (optional)"
        And I check "" for the question "Town or city"
        And I check "" for the question "County or region (optional)"
        And I check "" for the question "Country"

    @AC6 @JIRA-TEST-KEY:PTSD-1148
    Scenario: Values exceeding 100 characters show linked errors and are not saved
        When I enter 101 characters in each landlord address field with a 100-character limit
        And I click "Save and continue"
        And I should see an error summary link for "Address line 1 must be 100 characters or less"
        And I should see inline error "Address line 1 must be 100 characters or less" for the question "Address line 1"
        And I should see an error summary link for "Address line 2 must be less than 100 characters or less"
        And I should see inline error "Address line 2 must be less than 100 characters or less" for the question "Address line 2 (optional)"
        And I should see an error summary link for "Town or city must be 100 characters or less"
        And I should see inline error "Town or city must be 100 characters or less" for the question "Town or city"
        And I should see an error summary link for "County or region must be 100 characters or less"
        And I should see inline error "County or region must be 100 characters or less" for the question "County or region (optional)"
        And I should see an error summary link for "Country must be 100 characters or less"
        And I should see inline error "Country must be 100 characters or less" for the question "Country"
        When I click back link
        And I click "Save and continue"
        Then the page URL should be "landlord-address"
        And I check "" for the question "Address line 1"
        And I check "" for the question "Address line 2 (optional)"
        And I check "" for the question "Town or city"
        And I check "" for the question "County or region (optional)"
        And I check "" for the question "Country"
