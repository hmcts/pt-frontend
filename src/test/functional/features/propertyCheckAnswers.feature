@JIRA-TEST-KEY:HDPD-620 @regression
Feature: The Property - Check Your Answers
    As a citizen
    I want to review all property details on a single Check your answers page
    So that I can verify and amend details before completing the section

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
        When I click "Property details" link
        Then check that the user is redirected to the property-details page
        When I enter "100" for the question "Address line 1"
        And I enter "Test Street" for the question "Address line 2 (optional)"
        And I enter "London" for the question "Town or city"
        And I enter "E1 1AA" for the question "Postcode"
        And I click "Save and continue"
        When I select "Flat" for the question "What are you renting?"
        And I enter "10" for the question "What floor or floors is the flat on? (optional)"
        And I click "Save and continue"
        When I select "No" for the question "Do you have a floor plan of the property?"
        And I enter "Room 1: 10x10, Room 2: 12x12" for the question "Tell us the number and type of rooms, and their sizes (optional)"
        And I click "Save and continue"
        And I enter "heating is good" for the question "Tell us about the property's indoor features (optional)"
        And I click "Save and continue"
        When I select "No" for the question "Does the tenancy include any other facilities?"
        And I click "Save and continue"
        When I select "No" for the question "Do you share the property with your landlord?"
        And I click "Save and continue"
        Then the page should include "Upload a photo of the outside of the property (optional)"
        And I click "Save and continue"
        Then the page should include "Upload a photo of each room at your property (optional)"
        And I click "Save and continue"
        And I select "No" for the question "Is furniture provided in your tenancy?"
        And I click "Save and continue"
        When I select "No" for the question "Are any services provided in your tenancy?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Repairs and improvements" is displayed on the page
        And I click "Save and continue"
        When I select "Yes" for the question "Have you or any past tenants made any changes or repairs to the property?"
        And I enter "finishing is done proprly" for the question "Describe the repairs and improvements work"
        And I click "Save and continue"
        Then I check that the text "Upload evidence of the repairs or improvements (optional)" is displayed on the page
        And I click "Save and continue"

    @JIRA-TEST-KEY:PTSD-2100
    Scenario: Verify mandatory answers are displayed on Check your answers page

        Then I check that the text "The property" is displayed on the page
        And I check that the text "Check your answers" is displayed on the page
        And I check that the text "100" is displayed on the page
        And I check that the text "Test Street" is displayed on the page
        And I check that the text "London" is displayed on the page
        And I check that the text "What are you renting?" is displayed on the page
        And I check that the text "Flat" is displayed on the page
        And I check that the text "What floor or floors is the flat on? (optional)" is displayed on the page
        And I check that the text "10" is displayed on the page
        And I check that the text "Do you have a floor plan of the property?" is displayed on the page
        And I check that the text "No" is displayed on the page
        And I check that the text "Tell us the number and type of rooms, and their sizes (optional)" is displayed on the page
        And I check that the text "Room 1: 10x10, Room 2: 12x12" is displayed on the page
        And I check that the text "Tell us about the property's indoor features (optional)" is displayed on the page
        And I check that the text "heating is good" is displayed on the page
        And I check that the text "Does the tenancy include any other facilities?" is displayed on the page
        And I check that the text "No" is displayed on the page
        And I check that the text "Do you share the property with your landlord?" is displayed on the page
        And I check that the text "No" is displayed on the page
        And I check that the text "Is furniture provided in your tenancy?" is displayed on the page
        And I check that the text "No" is displayed on the page
        And I check that the text "Are any services provided in your tenancy?" is displayed on the page
        And I check that the text "No" is displayed on the page
        And I check that the text "Have you or any past tenants made any repairs or improvements to the property?" is displayed on the page
        And I check that the text "Yes" is displayed on the page
        And I check that the text "Describe the repairs and improvements work" is displayed on the page
        And I check that the text "finishing is done proprly" is displayed on the page
        And I check that the text "You can review and change your answers before you submit your application." is displayed on the page
        And the field "Change" is "displayed"

    @JIRA-TEST-KEY:PTSD-2200
    Scenario: Verify  Address formatting

        And I check that the text "100" is displayed on the page
        And I check that the text "Test Street" is displayed on the page
        And I check that the text "London" is displayed on the page

    @JIRA-TEST-KEY:PTSD-2199
    Scenario: Verify  Conditional display: Flat → floor information (hidden when unanswered)

        And I check that the text "What floor or floors is the flat on? (optional)" is displayed on the page
        When I click the change link for "What floor or floors is the flat on? (optional)"
        And I clear the value for "What floor or floors is the flat on? (optional)"
        And I click "Save and continue"
        When I select "No" for the question "Do you have a floor plan of the property?"
        And I enter "Room 1: 10x10, Room 2: 12x12" for the question "Tell us the number and type of rooms, and their sizes (optional)"
        And I click "Save and continue"
        And I enter "heating is good" for the question "Tell us about the property's indoor features (optional)"
        And I click "Save and continue"
        When I select "No" for the question "Does the tenancy include any other facilities?"
        And I click "Save and continue"
        When I select "No" for the question "Do you share the property with your landlord?"
        And I click "Save and continue"
        Then the page should include "Upload a photo of the outside of the property (optional)"
        And I click "Save and continue"
        Then the page should include "Upload a photo of each room at your property (optional)"
        And I click "Save and continue"
        And I select "No" for the question "Is furniture provided in your tenancy?"
        And I click "Save and continue"
        When I select "No" for the question "Are any services provided in your tenancy?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Repairs and improvements" is displayed on the page
        When I select "Yes" for the question "Have you or any past tenants made any changes or repairs to the property?"
        And I enter "finishing is done proprly" for the question "Describe the repairs and improvements work"
        And I click "Save and continue"
        And I click "Save and continue"
        Then the field "What floor or floors is the flat on? (optional)" is "not displayed"

    @JIRA-TEST-KEY:PTSD-2190
    Scenario: Verify  Conditional display: Room or rooms → describe property (hidden when unanswered)

        When I click the change link for "Tell us the number and type of rooms, and their sizes (optional)"
        And I clear the value for "Tell us the number and type of rooms, and their sizes (optional)"
        And I click "Save and continue"
        And I enter "heating is good" for the question "Tell us about the property's indoor features (optional)"
        And I click "Save and continue"
        When I select "No" for the question "Does the tenancy include any other facilities?"
        And I click "Save and continue"
        When I select "No" for the question "Do you share the property with your landlord?"
        And I click "Save and continue"
        Then the page should include "Upload a photo of the outside of the property (optional)"
        And I click "Save and continue"
        Then the page should include "Upload a photo of each room at your property (optional)"
        And I click "Save and continue"
        And I select "No" for the question "Is furniture provided in your tenancy?"
        And I click "Save and continue"
        When I select "No" for the question "Are any services provided in your tenancy?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Repairs and improvements" is displayed on the page
        When I select "Yes" for the question "Have you or any past tenants made any changes or repairs to the property?"
        And I enter "finishing is done proprly" for the question "Describe the repairs and improvements work"
        And I click "Save and continue"
        And I click "Save and continue"
        Then the field "Tell us the number and type of rooms, and their sizes (optional)" is "not displayed"


    @JIRA-TEST-KEY:PTSD-2191
    Scenario: Verify  Conditional display: Other → describe property

        When I click the change link for "What are you renting?"
        And I select "Other" for the question "What are you renting?"
        And I enter "Independent Flat" for the question "Describe what type of property you are renting"
        And I click "Save and continue"
        When I select "No" for the question "Do you have a floor plan of the property?"
        And I enter "Room 1: 10x10, Room 2: 12x12" for the question "Tell us the number and type of rooms, and their sizes (optional)"
        And I click "Save and continue"
        And I enter "heating is good" for the question "Tell us about the property's indoor features (optional)"
        And I click "Save and continue"
        When I select "No" for the question "Does the tenancy include any other facilities?"
        And I click "Save and continue"
        When I select "No" for the question "Do you share the property with your landlord?"
        And I click "Save and continue"
        Then the page should include "Upload a photo of the outside of the property (optional)"
        And I click "Save and continue"
        Then the page should include "Upload a photo of each room at your property (optional)"
        And I click "Save and continue"
        And I select "No" for the question "Is furniture provided in your tenancy?"
        And I click "Save and continue"
        When I select "No" for the question "Are any services provided in your tenancy?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Repairs and improvements" is displayed on the page
        When I select "Yes" for the question "Have you or any past tenants made any changes or repairs to the property?"
        And I enter "finishing is done proprly" for the question "Describe the repairs and improvements work"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Independent Flat" is displayed on the page


    @JIRA-TEST-KEY:PTSD-2192
    Scenario: Verify  Conditional display: floor plan upload

        When I click the change link for "Do you have a floor plan of the property?"
        When I select "Yes" for the question "Do you have a floor plan of the property?"
        And I click "Save and continue"
        When I upload "supported-file"
        When  I click 'Save and continue'
        And I enter "heating is good" for the question "Tell us about the property's indoor features (optional)"
        And I click "Save and continue"
        When I select "No" for the question "Does the tenancy include any other facilities?"
        And I click "Save and continue"
        When I select "No" for the question "Do you share the property with your landlord?"
        And I click "Save and continue"
        Then the page should include "Upload a photo of the outside of the property (optional)"
        And I click "Save and continue"
        Then the page should include "Upload a photo of each room at your property (optional)"
        And I click "Save and continue"
        And I select "No" for the question "Is furniture provided in your tenancy?"
        And I click "Save and continue"
        When I select "No" for the question "Are any services provided in your tenancy?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Repairs and improvements" is displayed on the page
        When I select "Yes" for the question "Have you or any past tenants made any changes or repairs to the property?"
        And I enter "finishing is done proprly" for the question "Describe the repairs and improvements work"
        And I click "Save and continue"
        And I click "Save and continue"
        And I check that the text "Upload a floor plan of the property" is displayed on the page
        And I check that the text "supportedFile.docx" is displayed on the page
        Then I check that the text "Yes" is displayed on the page


    @JIRA-TEST-KEY:PTSD-2193
    Scenario: Verify   Conditional display: indoor features (hidden when unanswered)

        When I click the change link for "Tell us about the property's indoor features (optional)"
        And I clear the value for "Tell us about the property's indoor features (optional)"
        And  I click 'Save and continue'
        When I select "No" for the question "Does the tenancy include any other facilities?"
        And I click "Save and continue"
        When I select "No" for the question "Do you share the property with your landlord?"
        And I click "Save and continue"
        Then the page should include "Upload a photo of the outside of the property (optional)"
        And I click "Save and continue"
        Then the page should include "Upload a photo of each room at your property (optional)"
        And I click "Save and continue"
        And I select "No" for the question "Is furniture provided in your tenancy?"
        And I click "Save and continue"
        When I select "No" for the question "Are any services provided in your tenancy?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Repairs and improvements" is displayed on the page
        When I select "Yes" for the question "Have you or any past tenants made any changes or repairs to the property?"
        And I enter "finishing is done proprly" for the question "Describe the repairs and improvements work"
        And I click "Save and continue"
        And I click "Save and continue"
        Then the field "Tell us about the property's indoor features (optional)" is "not displayed"


    @JIRA-TEST-KEY:PTSD-2194
    Scenario: Verify   Conditional display: facilities detail

        When I click the change link for "Does the tenancy include any other facilities?"
        And I select "Yes" for the question "Does the tenancy include any other facilities?"
        And I enter "extra cleaning things" for the question "What other facilities does your tenancy include?"
        And I click "Save and continue"
        When I select "No" for the question "Do you share the property with your landlord?"
        And I click "Save and continue"
        Then the page should include "Upload a photo of the outside of the property (optional)"
        And I click "Save and continue"
        Then the page should include "Upload a photo of each room at your property (optional)"
        And I click "Save and continue"
        And I select "No" for the question "Is furniture provided in your tenancy?"
        And I click "Save and continue"
        When I select "No" for the question "Are any services provided in your tenancy?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Repairs and improvements" is displayed on the page
        When I select "Yes" for the question "Have you or any past tenants made any changes or repairs to the property?"
        And I enter "finishing is done proprly" for the question "Describe the repairs and improvements work"
        And I click "Save and continue"
        And I click "Save and continue"
        And I check that the text "What other facilities does your tenancy include?" is displayed on the page
        Then I check that the text "extra cleaning things" is displayed on the page


    @JIRA-TEST-KEY:PTSD-2195
    Scenario: Verify   Conditional display: share the property detail

        When I click the change link for "Do you share the property with your landlord?"
        When I select "Yes" for the question "Do you share the property with your landlord?"
        And I enter "email" for the question "Tell us how you share the property with the landlord"
        And I click "Save and continue"
        Then the page should include "Upload a photo of the outside of the property (optional)"
        And I click "Save and continue"
        Then the page should include "Upload a photo of each room at your property (optional)"
        And I click "Save and continue"
        And I select "No" for the question "Is furniture provided in your tenancy?"
        And I click "Save and continue"
        When I select "No" for the question "Are any services provided in your tenancy?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Repairs and improvements" is displayed on the page
        When I select "Yes" for the question "Have you or any past tenants made any changes or repairs to the property?"
        And I enter "finishing is done proprly" for the question "Describe the repairs and improvements work"
        And I click "Save and continue"
        And I click "Save and continue"
        And I check that the text "Tell us how you share the property with the landlord" is displayed on the page
        Then I check that the text "email" is displayed on the page


    @JIRA-TEST-KEY:PTSD-2196
    Scenario: Verify   Conditional display: share the property detail

        When I click the change link for "Do you share the property with your landlord?"
        When I select "Yes" for the question "Do you share the property with your landlord?"
        And I enter "email" for the question "Tell us how you share the property with the landlord"
        And I click "Save and continue"
        Then the page should include "Upload a photo of the outside of the property (optional)"
        And I click "Save and continue"
        Then the page should include "Upload a photo of each room at your property (optional)"
        And I click "Save and continue"
        And I select "No" for the question "Is furniture provided in your tenancy?"
        And I click "Save and continue"
        When I select "No" for the question "Are any services provided in your tenancy?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        Then I check that the text "Repairs and improvements" is displayed on the page
        When I select "Yes" for the question "Have you or any past tenants made any changes or repairs to the property?"
        And I enter "finishing is done proprly" for the question "Describe the repairs and improvements work"
        And I click "Save and continue"
        And I click "Save and continue"
        And I check that the text "Tell us how you share the property with the landlord" is displayed on the page
        Then I check that the text "email" is displayed on the page


    @JIRA-TEST-KEY:PTSD-2197
    Scenario: Verify   Conditional display: furniture detail

        When I click the change link for "Is furniture provided in your tenancy?"
        When I select "Yes" for the question "Is furniture provided in your tenancy?"
        And I enter "Sofa" for the question "Describe the furniture provided"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I check that the text "Describe the furniture provided" is displayed on the page
        Then I check that the text "Sofa" is displayed on the page


    @JIRA-TEST-KEY:PTSD-2198
    Scenario: Verify   Conditional display: landlord repairs (hidden when unanswered)

        When I click the change link for "Are any services provided in your tenancy?"
        When I select "No" for the question "Are any services provided in your tenancy?"
        And I click "Save and continue"
        And I enter "Any damage in property" for the question "What repairs are the landlord's responsibility? (optional)"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I check that the text "What repairs are the landlord's responsibility? (optional)" is displayed on the page
        Then I check that the text "Any damage in property" is displayed on the page


    @JIRA-TEST-KEY:PTSD-3000
    Scenario: Verify   Conditional display: tenant repairs (hidden when unanswered)

        When I click the change link for "Are any services provided in your tenancy?"
        When I select "No" for the question "Are any services provided in your tenancy?"
        And I click "Save and continue"
        And I click "Save and continue"
        And I enter "Any damage in property by tenant" for the question "What repairs are the tenant's responsibility? (optional)"
        And I click "Save and continue"
        And I click "Save and continue"
        And I click "Save and continue"
        And I check that the text "What repairs are the tenant's responsibility? (optional)" is displayed on the page
        Then I check that the text "Any damage in property by tenant" is displayed on the page


    @JIRA-TEST-KEY:PTSD-3000
    Scenario: Verify   Conditional display: repairs and improvements detail

        Then I check that the text "Repairs and improvements" is displayed on the page
        When I click the change link for "Repairs and improvements"
        And I select "No" for the question "Repairs and improvements"
        And I click "Save and continue"

         Then I check that the text "Any damage in property by tenant" is displayed on the page
