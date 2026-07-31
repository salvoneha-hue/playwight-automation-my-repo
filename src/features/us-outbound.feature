Feature: US Outbound - Ixt Mailbox Sync
    Background:
        Given I am logged into Salesforce with the respective user

    @us_outbound_TC06_US1 @us_outbound @TC5632445 @Regression
    Scenario: Verify new record type created is not accessible for non-US outbound members
        When I do the proxy login as "nonUsOutboundTeamMember" to verify the case details
        And I navigate to the immigation mailbox sync page
        And I select "US Outbound  -Master case list (all)" from the list views
        And I open few records and verify that the record type is not equal to "GVD-US Outbound"


    @us_outbound_US09_TC02 @Neha @us_outbound @TC5623423 @Regression
    Scenario: Verification of addition of new value "Business International travel related inquiries" added to category field in immigration mailbox sync object - record
        When I navigate to the immigation mailbox sync page
        And I select "US Outbound  -Master case list (all)" from the list views
        And I open any IXT record and verify the new value "Business International travel related inquiries" is added to the "Category" field

    @us_outbound_US03_TC01 @Neha @us_outbound @TC5604044 @Regression
    Scenario: Verify New sharing rule created to support new US Outbound functionality
        When I do the proxy login as "ixtBusinessTestUser1" to verify the case details
        And I navigate to the immigation mailbox sync page
        And I select "US Outbound  -Master case list (all)" from the list views
        And I open few records and verify that the record type is not equal to "GVD-US Outbound"

    @us_outbound_US03_TC02 @Neha @us_outbound @TC5604073 @Regression
    Scenario: Verify other record types are not accessible for new US Outbound functionality
        When I do the proxy login as "UsOutboundTeamMember" to verify the case details
        And I navigate to the immigation mailbox sync page
        And I select "US Outbound  -Master case list (all)" from the list views
        And I open few records and verify that the record type is not equal to "GVD-US Outbound"

    @us_outbound_US01_TC01 @Neha @us_outbound @TC5590747 @Regression
    Scenario: Validation of record type "GVD – US Outbound Record" on the page
        When I do the proxy login as "emptestuser"
        And Navigate to the IXT WebForm Page
        And I submit the IXT webform for the "TC-UsOutboundTestData"
        And The form should be successfully submitted
        And I log out the employee user
        And Navigate to salesforce Home page
        And I do the proxy login as "businessUser1" as a testbusiness user
        And I open the respective IXT mailbox record
        Then the field "Record Type" should have value "GVD – US Outbound Record"
        

    @us_outbound_US01_TC02 @Neha @us_outbound @TC5590748 @Regression
    Scenario: Validation of Owner "US Outbound – General Inquiries" on the page
        When I do the proxy login as "emptestuser"
        And Navigate to the IXT WebForm Page
        And I submit the IXT webform for the "TC-UsOutboundTestData"
        And The form should be successfully submitted
        And I log out the employee user
        And Navigate to salesforce Home page
        And I do the proxy login as "businessUser1" as a testbusiness user
        And I open the respective IXT mailbox record
        Then the field "Owner" should have value "US Outbound – General Inquiries"
          

    

    @us_outbound_US08_TC01 @Neha @us_outbound @TC5631523 @Regression
    Scenario: Validation of queue to support US Outbound Case handling for US Outbound - Consult required
        When I do the proxy login as "emptestuser"  
        When I navigate to the immigation mailbox sync page
        And I select the List View "US Outbound - Consult required"
        And I open first IXT record
        Then the field "Owner" should have value "US Outbound - Consult required"
        
    
    @us_outbound_US08_TC02 @Neha @us_outbound @TC5634382 @Regression
    Scenario: Validation of queue to support US Outbound Case handling for US Outbound - General Inquiries 
        When I do the proxy login as "emptestuser"
        And Navigate to the IXT WebForm Page
        And I submit the IXT webform for the "TC-UsOutboundTestData"
        And The form should be successfully submitted
        And I log out the employee user
        And Navigate to salesforce Home page
        And I do the proxy login as "businessUser1" as a testbusiness user
        And I navigate to the immigation mailbox sync page
        And I select the List View "US Outbound  -Master case list (all)"
        And I open first IXT record
        Then the field "Owner" should have value "US Outbound – General Inquiries"


   @us_outbound_US04_TC01 @Neha @us_outbound @TC5604759 @Regression
    Scenario: Verify field tracking for new fields on Immigration mailbox sync object 
        When I navigate to the immigation mailbox sync page 
        And I open first IXT record
        Then Immigration Mailbox Sync History has fields tracking available

   @us_outbound_US04_TC02 @Neha @us_outbound @TC5630647 @Regression
   Scenario: Validation of Immigration Mailbox Sync History fields for non tracked fields
       When I navigate to the immigation mailbox sync page 
       And I open first IXT record
       Then validation of Immigration Mailbox Sync History fields for non tracked fields


@us_outbound_US09_TC01 @Neha @us_outbound @TC5630669 @Regression
   Scenario: Verify field tracking for old fields on Immigration mailbox sync object
       When I navigate to the immigation mailbox sync page 
       And I open first IXT record
       Then Verify field tracking for old fields on Immigration mailbox sync object

        
@us_outbound_US05_TC01 @Neha @us_outbound @TC5608474 @Regression
   Scenario: Verify the added picklist values for Tag field to support new US Outbound functionality
       When I navigate to the immigation mailbox sync page 
       And I open first IXT record
       Then Verify the added picklist values for Tag field

@us_outbound_US05_TC02 @Neha @us_outbound @TC5631580 @Regression
    Scenario: Verify the added picklist values for Tag field are not available apart from US outbound record types
     When I navigate to the immigation mailbox sync page
     And I select the List View "IXTQueue - New"  
     And I open first IXT record
     Then Verify the added picklist values for Tag field are not available apart from US outbound record types


    @us_outbound_US9_TC03 @Neha @us_outbound @TC5623483 @Regression
    Scenario:Verification of addition of 4 new values  to "Tell us more" picklist field in IXT Form
        When Verify the picklist values on "Tell us more"

    @us_outbound_US9_TC05 @Neha @us_outbound @TC5623894 @Regression
    Scenario: Verification of addition of new field Permiso Assessment Complete? with yes/no options picklist field in immigration mailbox sync object - record
        When Verify the picklist values on "Have you completed a Permiso Online Assessment?"

    @us_outbound_US11_TC01 @Neha @us_outbound @TC7313261 @Regression   
    Scenario: IXT Form Submission for Business International Travel Related Inquiries
        
        When I do the proxy login as "emptestuser"
        And Navigate to the IXT WebForm Page
        And I submit the IXT webform for the "TC-UsOutboundTestData"
        Then The form should be successfully submitted

     @us_outbound_US09_TC01 @Neha @us_outbound @TC5623421 @Regression
    Scenario: Verification of addition of new value Business International travel related inquiries added to "I have a question about" picklist field in IXT Form
        When I do the proxy login as "emptestuser"
        And Navigate to the IXT WebForm Page
        And Validation of addition of new value Business International travel related inquiries in IXT Mailbox WebForm     

     @us_outbound_US10_TC01 @Neha @us_outbound @TC5623976 @Regression
    Scenario: Validate when Category chosen = US to Global Business Travel  then following questions should be displayed Have you completed a Permiso Online Assessment? with yes/no options picklist field in IXT webform
        When Navigate to the IXT WebForm Page
        And validation of Permiso Online Assessment picklist value as Yer or No present




    
   


