@JIRA-TEST-KEY:HDPD-1256 @regression
Feature: Landlord response - Phone number
    As a landlord responding to a tenant's open market rent application
    I want to provide my phone number
    So that the tribunal can contact me urgently if needed

    Background:
        Given the user navigates to PT url
        And the "landlord" user has successfully logged on to market-rent-determination application
        Then check that the user is redirected to the my-application page
        When I open the latest respondent case
        Then the page URL should be "landlord-response/task-list"
        When I click "Respond to the tenant's application" link
        And I click "Start now"
        And I select "Yes" for the question "Has the tenant provided the correct address of the property?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then the page URL should be "landlord-response/your-phone-number"

    @AC01 @JIRA-TEST-KEY:PTSD-1121
    Scenario: Phone number page displays its content and controls
        Then I check that the text "What is your phone number?" is displayed on the page
        And I check that the text "We will only call you if we need to contact you urgently" is displayed on the page
        And I should see the link "Back"
        And I should see the button "Save and continue"
        And I should see the button "Save for later"

    @AC03 @JIRA-TEST-KEY:PTSD-1123
    Scenario: Empty phone number shows a linked error and is not saved
        When I clear the field for the question "What is your phone number?"
        And I click "Save and continue"
        Then the page URL should be "landlord-response/your-phone-number"
        And I should see an error summary link for "Enter a phone number"
        And I should see inline error "Enter a phone number" for the question "What is your phone number?"

    @AC03 @JIRA-TEST-KEY:PTSD-1123
    Scenario Outline: Invalid phone number shows a linked error and is not saved
        When I clear the field for the question "What is your phone number?"
        And I enter "<phoneNumber>" for the question "What is your phone number?"
        And I click "Save and continue"
        Then the page URL should be "landlord-response/your-phone-number"
        And I should see an error summary link for "Phone number must be in the correct format, like 01632 960 001, 07700 900 982 or +44 808 157 0192"
        And I should see inline error "Phone number must be in the correct format, like 01632 960 001, 07700 900 982 or +44 808 157 0192" for the question "What is your phone number?"
        When I reopen the current page
        Then the field for the question "What is your phone number?" should not contain "<phoneNumber>"
        Examples:
            | phoneNumber |
            | abc123      |
            | 12345       |
            | 07*90012345 |

    @AC04 @JIRA-TEST-KEY:PTSD-1124
    Scenario: Back from the phone number page returns to the landlord's address page
        When I click back link
        Then the page URL should be "landlord-response/landlords-address"
