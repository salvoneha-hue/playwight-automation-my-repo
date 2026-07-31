Feature: US Inbound InSprint
    Background:
        Given I am logged into Salesforce with the respective user

    @Neha
    @us_inbound_US12_TC01 @Neha @us_inbound @TC6769963 @Regression
    Scenario: Validation of First Name field on Employee contact record
        When I navigate to contact object page
        And I select the contact List View "Employee"
        And I open first contact record and see the "First Name" field to be visible
        
          

    @us_inbound_US12_TC02 @Neha @us_inbound @TC6769966 @Regression
    Scenario: Validation of Last Name field on Employee contact record
        When I navigate to contact object page
        And I select the contact List View "Employee"
        And I open first contact record and see the "Last Name" field to be visible
        

    @us_inbound_US09_TC01 @Neha @us_inbound @TC7059278 @Regression
    Scenario: Validation of send email functionality with success message on screen upon sent
        When I navigate to US inbound queries object page
        And I select the US inbound queries List View "New"
        And I open first usinbound record
        Then Validation of Related tab
        Then Verifying success message on screen upon email being sent

    @us_inbound_US09_TC02 @Neha @us_inbound @TC7059280 @Regression
    Scenario: Validation of reply functionality
        When I navigate to US inbound queries object page
        And I select the US inbound queries List View "New"
        And I open first usinbound record
        Then Validation of Related tab
        Then Verifying success message on screen upon email being sent  
        Then Verify the reply functionality  

    @us_inbound_US09_TC03 @Neha @us_inbound @TC7067983 @Regression
    Scenario: Validation of reply all functionality
        When I navigate to US inbound queries object page
        And I select the US inbound queries List View "New"
        And I open first usinbound record
        Then Validation of Related tab
        Then Verifying success message on screen upon email being sent  
        Then Verify the reply all functionality   

     @us_inbound_US09_TC04 @Neha @us_inbound @TC6771783 @Regression
    Scenario: Validation of forward functionality
        When I navigate to US inbound queries object page
        And I select the US inbound queries List View "New"
        And I open first usinbound record
        Then Validation of Related tab
        Then Verifying success message on screen upon email being sent  
        Then Verify the forward functionality     
    
    @us_inbound_US09_TC05 @Neha @us_inbound @TC6771784 @Regression
    Scenario: Validation of rich text formatting in emails while replying to an email
        When I navigate to US inbound queries object page
        And I select the US inbound queries List View "New"
        And I open first usinbound record
        Then Validation of Related tab
        Then Verifying success message on screen upon email being sent
        Then Verify rich text formatting in emails while replying to an email

    @us_inbound_US09_TC06 @Neha @us_inbound @TC6771786 @Regression
    Scenario: Validation of from email address to be "US Inbound <inboundglobalvisas@gmail.com>"
        When I navigate to US inbound queries object page
        And I select the US inbound queries List View "New"
        And I open first usinbound record
        Then Validation of Related tab
        Then Validation of from email address to be "US Inbound <inboundglobalvisas@gmail.com>"   

    @us_inbound_US09_TC10 @Neha @us_inbound @TC6771822 @Regression
    Scenario: Validate to load premade templates
        When I navigate to US inbound queries object page
        And I select the US inbound queries List View "New"
        And I open first usinbound record
        Then Validation of Related tab
        Then Validate to load premade templates  

    @us_inbound_US09_TC11 @Neha @us_inbound @TC6771884 @Regression
    Scenario: Validate to edit premade templates
        When I navigate to US inbound queries object page
        And I select the US inbound queries List View "New"
        And I open first usinbound record
        Then Validation of Related tab
        Then Validate to load premade templates  
        Then Validate to edit premade templates  

    #@Neha @US634599 @US634599_TC01 @USInbound @smoke
    @us_inbound_US09_TC12 @Neha @us_inbound @TC6771997 @Regression
    Scenario: Validate that when sending emails, the To address should default to Submitter
        When I navigate to US inbound queries object page
        And I select the US inbound queries List View "New"
        And I open first usinbound record
        Then Validation of Related tab
        Then Verifying success message on screen upon email being sent    
        Then Validate that when sending emails, the To address should default to Submitter

    @us_inbound_US09_TC15 @Neha @us_inbound @TC7382259 @Regression
    Scenario: Validate the Related tab in IXT record
        When I navigate to US inbound queries object page
        And I select the US inbound queries List View "New"
        And I open first usinbound record
        Then Validation of Related tab   

       
        