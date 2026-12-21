@JIRA-TEST-KEY:HDPD-XXXX @regression @WIP
Feature: Landlord details - Check your answers
    As a citizen applying for an open market rent determination
    I want to review the landlord details I have entered
    So that I can check and change them before I complete the section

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

    # ---------- AC1 / AC2 / AC2.1 / AC2.3 / AC3 / AC5: full answers, Individual landlord with a representative ----------

    @AC1 @AC2 @AC2.1 @AC2.3 @AC3 @AC5 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario: Check your answers shows every answer for an individual landlord with a representative
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        Then the page URL should be "landlord-address"
        When I enter "10 High Street" for the label "Address line 1"
        And I enter "Flat 2" for the label "Address line 2 (optional)"
        And I enter "London" for the label "Town or city"
        And I enter "Greater London" for the label "County or region (optional)"
        And I enter "SW1A 1AA" for the label "Postcode or area code (optional)"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        Then the page URL should be "landlord-email-address"
        When I enter "landlord@example.com" for the label "What is your landlord's email address?"
        And I click "Save and continue"
        And I enter "07700900123" for the label "What is your landlord's phone number?"
        And I click "Save and continue"
        And I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        And I enter "Rep" for the label "First name"
        And I enter "Agent" for the label "Last name"
        And I enter "ABC Lettings" for the label "Company name (optional)"
        And I click "Save and continue"
        And I enter "20 Market Road" for the label "Address line 1"
        And I enter "Leeds" for the label "Town or city"
        And I enter "LS1 4AP" for the label "Postcode or area code (optional)"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I enter "rep@example.com" for the label "Email address (optional)"
        And I click "Save and continue"
        And I enter "07700900456" for the label "Contact phone number (optional)"
        And I click "Save and continue"
        Then I should see the caption "Landlord details"
        And I should see the heading "Check your answers"
        And the summary list rows should be displayed in order:
            | Is your landlord an individual or an organisation? |
            | What is your landlord’s first name?                |
            | What is your landlord’s last name                  |
            | What is your landlord’s address?                   |
            | What is your landlord’s email address? (optional)  |
            | What is your landlord’s phone number (optional)    |
            | Does your landlord have a representative?          |
            | Representative’s first name                        |
            | Representative’s last name                         |
            | Company name (optional)                            |
            | Representative’s address                           |
            | Representative’s email address                     |
            | Representative’s contact phone number              |
        And the field "What is your landlord’s first name?" with value "Test" is "displayed"
        And the field "What is your landlord’s last name" with value "Landlord" is "displayed"
        And the field "What is your landlord’s email address? (optional)" with value "landlord@example.com" is "displayed"
        And the field "What is your landlord’s phone number (optional)" with value "07700900123" is "displayed"
        And the field "Does your landlord have a representative?" with value "Yes" is "displayed"
        And the field "Representative’s first name" with value "Rep" is "displayed"
        And the field "Representative’s last name" with value "Agent" is "displayed"
        And the field "Company name (optional)" with value "ABC Lettings" is "displayed"
        And the field "Representative’s email address" with value "rep@example.com" is "displayed"
        And the field "Representative’s contact phone number" with value "07700900456" is "displayed"
        And every summary list row should have a "Change" link
        And I check that the text "You can review and change your answers before you submit your application." is displayed on the page
        And I should see the button "Complete this section"
        And I should see the button "Save for later"

    # ---------- AC2: address formatting ----------

    @AC2 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario: Landlord address shows each completed line separately and omits blank lines
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I select "No" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        Then I should see the heading "Check your answers"
        And the field "What is your landlord’s address?" should display the lines:
            | 10 High Street |
            | London         |
            | United Kingdom |

    @AC2 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario: Landlord address shows all six lines when every field is completed
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "Flat 2" for the label "Address line 2 (optional)"
        And I enter "London" for the label "Town or city"
        And I enter "Greater London" for the label "County or region (optional)"
        And I enter "SW1A 1AA" for the label "Postcode or area code (optional)"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I select "No" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        Then the field "What is your landlord’s address?" should display the lines:
            | 10 High Street |
            | Flat 2         |
            | London         |
            | Greater London |
            | SW1A 1AA       |
            | United Kingdom |

    # ---------- AC2.2: Organisation landlord ----------

    @AC2.2 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario: Organisation landlord shows the organisation name row instead of the name rows
        When I select "Organisation" for the question "Is your landlord an individual or an organisation?"
        And I enter "Acme Property Ltd" for the label "What is the organisation’s name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I select "No" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        Then I should see the heading "Check your answers"
        And the field "Is your landlord an individual or an organisation?" with value "Organisation" is "displayed"
        And the field "What is the organisation’s name?" with value "Acme Property Ltd" is "displayed"
        And the field "What is your landlord’s first name?" is "not displayed"
        And the field "What is your landlord’s last name" is "not displayed"
        And every summary list row should have a "Change" link

    # ---------- AC2.3 / AC3 / AC7: optional rows hidden when unanswered ----------

    @AC2.3 @AC3 @AC7 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario: Unanswered optional landlord and representative questions are not shown
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        And I enter "Rep" for the label "First name"
        And I enter "Agent" for the label "Last name"
        And I click "Save and continue"
        And I enter "20 Market Road" for the label "Address line 1"
        And I enter "Leeds" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I should see the heading "Check your answers"
        And the field "What is your landlord’s email address? (optional)" is "not displayed"
        And the field "What is your landlord’s phone number (optional)" is "not displayed"
        And the field "Company name (optional)" is "not displayed"
        And the field "Representative’s email address" is "not displayed"
        And the field "Representative’s contact phone number" is "not displayed"
        And the field "Representative’s first name" with value "Rep" is "displayed"
        And the field "Representative’s address" should display the lines:
            | 20 Market Road |
            | Leeds          |
            | United Kingdom |

    @AC7 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario: An unanswered optional question can still be answered by going back from Check your answers
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I select "No" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        Then the field "What is your landlord’s phone number (optional)" is "not displayed"
        When I click back link
        And I click back link
        And I enter "07700900123" for the label "What is your landlord's phone number?"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I should see the heading "Check your answers"
        And the field "What is your landlord’s phone number (optional)" with value "07700900123" is "displayed"

    # ---------- AC4 / AC6: representation answer ----------

    @AC4 @AC6 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario Outline: Representation answer is shown and no representative rows appear for "<answer>"
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I select "<answer>" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        Then I should see the heading "Check your answers"
        And the field "Does your landlord have a representative?" with value "<displayed value>" is "displayed"
        And the field "Does your landlord have a letting agent or representative?" is "not displayed"
        And the field "Representative’s first name" is "not displayed"
        And the field "Representative’s last name" is "not displayed"
        And the field "Company name (optional)" is "not displayed"
        And the field "Representative’s address" is "not displayed"
        And the field "Representative’s email address" is "not displayed"
        And the field "Representative’s contact phone number" is "not displayed"
        Examples:
            | answer       | displayed value                                             |
            | No           | My landlord does not have a letting agent or representative |
            | I’m not sure | I’m not sure                                                |

    # ---------- AC8: Change links ----------

    @AC8 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario Outline: Change link opens the question with the previous answer populated
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I enter "landlord@example.com" for the label "What is your landlord's email address?"
        And I click "Save and continue"
        And I enter "07700900123" for the label "What is your landlord's phone number?"
        And I click "Save and continue"
        And I select "No" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        When I click the change link for "<row>"
        Then the page URL should be "<page>"
        And I check "<value>" for the question "<field>"
        Examples:
            | row                                               | page                               | field                                  | value                |
            | What is your landlord’s first name?               | landlord-individual-or-organisation | What is the landlord’s first name?     | Test                 |
            | What is your landlord’s last name                 | landlord-individual-or-organisation | What is the landlord’s last name?      | Landlord             |
            | What is your landlord’s address?                  | landlord-address                   | Address line 1                         | 10 High Street       |
            | What is your landlord’s email address? (optional) | landlord-email-address             | What is your landlord's email address? | landlord@example.com |
            | What is your landlord’s phone number (optional)   | landlord-phone-number              | What is your landlord's phone number?  | 07700900123          |

    @AC8 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario: Change link on a radio question shows the previous selection
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I select "No" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        When I click the change link for "Is your landlord an individual or an organisation?"
        Then I check "Individual or private landlord" is selected for the question "Is your landlord an individual or an organisation?"
        When I click back link
        And I click the change link for "Does your landlord have a representative?"
        Then I check "No" is selected for the question "Does your landlord have a representative?"

    @AC8 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario: A changed answer is shown on Check your answers
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I select "No" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        When I click the change link for "What is your landlord’s first name?"
        And I clear the field for the question "What is the landlord’s first name?"
        And I enter "David" for the label "What is the landlord’s first name?"
        And I click "Save and continue"
        Then I should see the heading "Check your answers"
        And the field "What is your landlord’s first name?" with value "David" is "displayed"

    # ---------- AC9: No -> Yes routes through the representative sub-flow ----------

    @AC9 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario Outline: Changing the representation answer from "<previous answer>" to Yes captures the representative details
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I select "<previous answer>" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        Then the field "Representative’s first name" is "not displayed"
        When I click the change link for "Does your landlord have a representative?"
        And I select "Yes" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        Then I check that the text "Representative" is displayed on the page
        When I enter "Rep" for the label "First name"
        And I enter "Agent" for the label "Last name"
        And I click "Save and continue"
        And I enter "20 Market Road" for the label "Address line 1"
        And I enter "Leeds" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I enter "rep@example.com" for the label "Email address (optional)"
        And I click "Save and continue"
        And I enter "07700900456" for the label "Contact phone number (optional)"
        And I click "Save and continue"
        Then I should see the heading "Check your answers"
        And the field "Does your landlord have a representative?" with value "Yes" is "displayed"
        And the field "Representative’s first name" with value "Rep" is "displayed"
        And the field "Representative’s last name" with value "Agent" is "displayed"
        And the field "Representative’s address" should display the lines:
            | 20 Market Road |
            | Leeds          |
            | United Kingdom |
        And the field "Representative’s email address" with value "rep@example.com" is "displayed"
        And the field "Representative’s contact phone number" with value "07700900456" is "displayed"
        Examples:
            | previous answer |
            | No              |
            | I’m not sure    |

    # ---------- AC10: Complete this section ----------

    @AC10 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario: Complete this section saves the answers and marks the section as complete
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I select "No" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        And I click "Complete this section"
        Then check that the user is redirected to the task-list citizen dashboard page
        And the task list section "Landlord details including any representatives" should have the status "Completed"
        When I click "Landlord details including any representatives" link
        Then the page URL should be "landlord-individual-or-organisation"
        And I check "Individual or private landlord" is selected for the question "Is your landlord an individual or an organisation?"
        And I check "Test" for the question "What is the landlord’s first name?"

    # ---------- AC11: Save for later ----------

    @AC11 @JIRA-TEST-KEY:PTSD-XXXX
    Scenario: Save for later returns to the dashboard with the section in progress
        When I select "Individual or private landlord" for the question "Is your landlord an individual or an organisation?"
        And I enter "Test" for the label "What is the landlord’s first name?"
        And I enter "Landlord" for the label "What is the landlord’s last name?"
        And I click "Save and continue"
        And I enter "10 High Street" for the label "Address line 1"
        And I enter "London" for the label "Town or city"
        And I enter "United Kingdom" for the label "Country"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I select "No" for the question "Does your landlord have a representative?"
        And I click "Save and continue"
        And I click "Save for later"
        Then check that the user is redirected to the task-list citizen dashboard page
        And the task list section "Landlord details including any representatives" should have the status "In progress"
