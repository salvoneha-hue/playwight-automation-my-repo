Feature: Ixt WebForm Regression suite
    Background:
        Given I am logged into Salesforce with the respective user
        

    @ixt_mailbox_sync_case_TC01 @Neha @IXTWebForm @TC5788780 @Regression
    Scenario: IXT_Case creation through IXT webform
        When I submit the IXT webform for the "TC-5788780"
        Then The form should be successfully submitted
        And I do the proxy login as "businessUser1" to verify the case details
        And I verify the fields in the immigration mailbox sync record for the "TC-5788780"
        And I verify the "Status" field that should contain "Sent" under the Email section

    @ixt_mailbox_sync_case_TC12 @Neha @IXTWebForm @TC5823487 @Regression
    Scenario: IXT_ Verify immigration record creation through IXT webform
        When I submit the IXT webform for the "TC-5823487"
        Then The form should be successfully submitted
        And I do the proxy login as "businessUser1" to verify the case details
        And I verify the fields in the immigration mailbox sync record for the "TC-5823487"
        And I verify the "Status" field that should contain "Sent" under the Email section



     @Perm_greencard_US01_TC06 @Neha @Perm_greencard @TC6130315 @Regression
     Scenario: Verify the IXT form submission for Green card sponsorship  
        When Navigate to the IXT WebForm Page
        And Fill the IXT webform for the "TC-GreenCardSponsorship" and submit
        
     @Perm_greencard_US02_TC02 @Neha @Perm_greencard @TC6148468 @Regression
     Scenario: Verify employee user cannot access IXT (PERM record)
        When I do the proxy login as "emptestuser"
        And Search for IXT Mailbox App in the App Launcher and should not see in the search results

     @Perm_greencard_US03_TC01 @Neha @Perm_greencard @TC6151683 @Regression
     Scenario: Verify existing URL is redirecting to same webform (PERM Green card)
        When I hit the "old url" it redirects me to the same "IXT webform page" 

     @Perm_greencard_US03_TC02 @Neha @Perm_greencard @TC6151943 @Regression    
     Scenario: Verify submission of IXT webform using old url (PERM Green card) 
        When I hit the "old url" it redirects me to the same "IXT webform page"  
        Then Fill the IXT webform for the "TC-GreenCardSponsorship" and submit

     @Perm_greencard_US03_TC03 @Neha @Perm_greencard @TC6154492 @Regression    
     Scenario: Perm record creation and verification of populated value  
        And Navigate to the IXT WebForm Page
        And Fill the IXT webform for the "TC-GreenCardSponsorship" and submit
        And Navigate to salesforce Home page
        Then I open the respective IXT mailbox record
        Then the field "Record Type" should have value "PERM Case Initiation"
        Then the field "Owner" should have value "PERM CI Team Queue"
        Then the field "Source" should have value "Form"
        Then the field "Category" should have value "Green Card Sponsorship Initiation"
        Then the field "Subcategory 1" should have value "Employment-Based Sponsorship"
     
     
     @Perm_greencard_US04_TC01 @Neha @Perm_greencard @TC6145843 @Regression   
     Scenario: Validation of Create Consulting PERM Initiation Record (text update on this button) for PERM records
        And Navigate to the IXT WebForm Page
        And Fill the IXT webform for the "TC-GreenCardSponsorship" and submit
        And Navigate to salesforce Home page
        Then I open the respective IXT mailbox record   
        Then the field "Business" should have value "Consulting"
        Then "Create Consulting PERM Initiation Record" button is visible on the page

     @Perm_greencard_US04_TC02 @Neha @Perm_greencard @TC6149269 @Regression 
     Scenario: Validation of Create Consulting PERM Initiation Record button not visible for non consulting business value
        When I do the proxy login as "emptestuser"
        And Navigate to the IXT WebForm Page
        And Fill the IXT webform for the "TC-GreenCardSponsorship" and submit
        And I log out the employee user
        And Navigate to salesforce Home page
        And I do the proxy login as "businessUser1" as a testbusiness user
        Then I open the respective IXT mailbox record   
        Then the field "Business" should not have value "Consulting"
        Then "Create Consulting PERM Initiation Record" button is not visible on the page
           
     @Perm_greencard_US04_TC04 @Neha @Perm_greencard @TC6149257 @Regression 
     Scenario: Validation of Create Consulting PERM Initiation Record button not visible for blank business value
        When I do the proxy login as "emptestuser"
        And Navigate to the IXT WebForm Page
        And Fill the IXT webform for the "TC-GreenCardSponsorship" and submit
        And I log out the employee user
        And Navigate to salesforce Home page
        And I do the proxy login as "businessUser1" as a testbusiness user
        Then I open the respective IXT mailbox record   
        Then the field "Business" should have blank value
        Then "Create Consulting PERM Initiation Record" button is not visible on the page
           
