Feature: Billing bot Regression suite
    Background:
        Given I am logged into Salesforce with the respective user

    @billing_tc001 @Neha @BillingBot @TC5757991 @Regression
    Scenario: US1_TC001 - Verify upload of CSV file successfully
        When I do the proxy login as "businessUser1" as a testbusiness user
        And User clicks on Upload CIP Billing BAL link present on home page
        Then Verify user is able to upload the CSV file using test data

    @billing_tc002 @Neha @BillingBot @TC5757992 @Regression
    Scenario: US1_TC002 - Verify uploaded record created
        When I do the proxy login as "businessUser1" as a testbusiness user
        And User clicks on Upload CIP Billing BAL link present on home page
        Then Verify user is able to upload the CSV file using test data "validCSV"
        And navigate back to the first tab
        When the user clicks on the "App Launcher" button
        And the user searches for "Billing" in the app search box
        And the user selects "Billing" from the search results
        And click on the Billing list view and select "BAL last modified - Today" value from dropdown
        And open the BAL first record
        Then Verify field "Last Modified By" has value as today's date

    @billing_tc003 @Neha @BillingBot @TC5759091 @Regression
    Scenario: US1_TC003 - Verify linked contact is present on the record 
        When I do the proxy login as "businessUser1" as a testbusiness user
        And User clicks on Upload CIP Billing BAL link present on home page
        And Verify user is able to upload the CSV file using test data "validCSV"
        And navigate back to the first tab
        When the user clicks on the "App Launcher" button
        And the user searches for "Billing" in the app search box
        And the user selects "Billing" from the search results
        And click on the Billing list view and select "BAL last modified - Today" value from dropdown
        And open the BAL first record
        Then Verify field "Contact" should not have blank value

    @billing_tc004 @Neha @BillingBot @TC5757994 @Regression
    Scenario: US1_TC004 - Verify linked invoice number is present on the record 
        When I do the proxy login as "businessUser1" as a testbusiness user
        And User clicks on Upload CIP Billing BAL link present on home page
        Then Verify user is able to upload the CSV file using test data "validCSV"
        And navigate back to the first tab
        When the user clicks on the "App Launcher" button
        And the user searches for "Billing" in the app search box
        And the user selects "Billing" from the search results
        And click on the Billing list view and select "BAL last modified - Today" value from dropdown
        And open the BAL first record 
        Then Verify field "Invoice # No" should not have blank value

    @billing_tc005 @Neha @BillingBot @TC7295581 @Regression
    Scenario: US1_TC005 - Verify value is populating on field check stub text on the record 
        When I do the proxy login as "businessUser1" as a testbusiness user
        And User clicks on Upload CIP Billing BAL link present on home page
        Then Verify user is able to upload the CSV file using test data "validCSV"
        And navigate back to the first tab
        When the user clicks on the "App Launcher" button
        And the user searches for "Billing" in the app search box
        And the user selects "Billing" from the search results
        And click on the Billing list view and select "BAL last modified - Today" value from dropdown
        And open the BAL first record 
        Then Verify field "Check Stub Text" should not have blank value

    
    @billing_tc006 @Neha @BillingBot @TC5757993 @Regression
    Scenario: US1_TC006 - Verify field "Last Modified By" has value as today's date when record gets created under billing Staging object upon successful .csv file upload 
        When I do the proxy login as "businessUser1" as a testbusiness user
        And User clicks on Upload CIP Billing BAL link present on home page
        Then Verify user is able to upload the CSV file using test data "validCSV"
        And navigate back to the first tab
        When the user clicks on the "App Launcher" button
        And the user searches for "Billing Staging" in the app search box
        And the user selects "Billing Staging" from the search results
        And click on the Billing list view and select "BAL last modified - Today" value from dropdown
        And open the BAL first record 
        Then Verify field "Last Modified By" has value as today's date

    @billing_tc007 @Neha @BillingBot @TC7296984 @Regression
    Scenario: US1_TC007 - Verify that "Status" field should not have blank value when record gets created under billing Staging object upon successful .csv file upload 
        When I do the proxy login as "businessUser1" as a testbusiness user
        And User clicks on Upload CIP Billing BAL link present on home page
        Then Verify user is able to upload the CSV file using test data "validCSV"
        And navigate back to the first tab
        When the user clicks on the "App Launcher" button
        And the user searches for "Billing Staging" in the app search box
        And the user selects "Billing Staging" from the search results
        And click on the Billing list view and select "BAL last modified - Today" value from dropdown
        And open the BAL first record 
        Then Verify field "Status" should not have blank value    

    @billing_tc008 @Neha @BillingBot @TC7301111 @Regression
    Scenario: US1_TC008 -  Verify that user gets error message1 when tries to upload the CSV file with invalid file name format under CSV Error Message section
         When I do the proxy login as "businessUser1" as a testbusiness user
        And User clicks on Upload CIP Billing BAL link present on home page
        Then Verify user is able to upload the CSV file using test data "invalidCSV"
        Then Verify user gets an error message "errorMessage" displayed on screen

    @billing_tc009 @Neha @BillingBot @TC7301160@Regression
    Scenario: US1_TC009 - Verify that user gets error message2 when tries to upload the CSV file with invalid file name format under Failed Records section
         When I do the proxy login as "businessUser1" as a testbusiness user
        And User clicks on Upload CIP Billing BAL link present on home page
        Then Verify user is able to upload the CSV file using test data "invalidCSV"
        Then Verify user gets an error message "errorMessage2" under the Failed Records section displayed on screen

        