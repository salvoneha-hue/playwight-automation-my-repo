Feature: 3PD Regression suite
    Background:
        Given I am logged into Salesforce with the respective user


    @tc001 @Neha @3PD @TC5705730 @Regression
    Scenario: US1_TC001 - 3PD intake form submission for MSA
        When 3PD intake form submission for MSA  

    @tc002 @Neha @3PD @TC5705731 @Regression
    Scenario: US1_TC002 - Record creation for MSA
        When 3PD intake form submission for MSA  
        And Copying the created record id for "MSA" from submission page 
        And Navigate to salesforce Home page
        And Verify record creation by searching for the copied record id in the global search bar
        
    @tc003 @Neha @3PD @TC5705732 @Regression
    Scenario: US1_TC003 - 3PD intake form submission for Consent
        When 3PD intake form submission for Consent  
        
    
    @tc004 @Neha @3PD @TC5705733 @Regression
     Scenario: US1_TC004 - Record creation for Consent
        When 3PD intake form submission for Consent  
        And Copying the created record id for "Consent" from submission page 
        And Navigate to salesforce Home page
        And Setting "Consent" in search box
        Then Verify the record creation for "Consent"

    @tc005 @Neha @3PD @TC5705734 @Regression
     Scenario: US1_TC005 - 3PD intake form submission for SOW with consent rider
        When 3PD intake form submission for SOW with consent rider
      
    @tc006 @Neha @3PD @TC5705735 @Regression
     Scenario: US1_TC006 - Record creation for SOW with consent rider (consent record)
        When 3PD intake form submission for SOW with consent rider 
        And Copying the created record id for "Consent" from submission page 
        And Navigate to salesforce Home page
        And Setting "Consent" in search box
        Then Verify the record creation for "Consent"

    @tc007 @Neha @3PD @TC7242806 @Regression
     Scenario: US1_TC007 - Record creation for SOW with consent rider (SOWC record)
        When 3PD intake form submission for SOW with consent rider 
        And Copy SOWC record id from submission page 
        And Navigate to salesforce Home page
        And Setting "SOWs with Consent Riders" in search box
        Then Verify record creation for SOWC  

     @tc008 @Neha @3PD @TC5705736 @Regression
     Scenario: US1_TC008 - 3PD intake form for Current engagement Contract
        When 3PD intake form submission for Current engagement Contract
           
     @tc009 @Neha @3PD @TC5705737 @Regression
     Scenario: US1_TC009 - Record creation for Current engagement Contract
        When 3PD intake form submission for Current engagement Contract      
        And Copying the created record id for "Contract" from submission page
        And Navigate to salesforce Home page
        And Setting "Contracts" in search box
        Then Verify the record creation for "Contracts"

    @tc010 @Neha @3PD @TC7308455 @Regression
    Scenario: US1_TC010 - Verify upload functionality for MSA record
        When 3PD intake form submission for MSA  
        And Copying the created record id for "MSA" from submission page 
        And Navigate to salesforce Home page
        And Verify record creation by searching for the copied record id in the global search bar 
        And Click on "Upload MSA" button
        And Verify upload functionality and its success message on screen

    @tc011 @Neha @3PD @TC7308456 @Regression
    Scenario: US1_TC011 - Verify upload functionality for Consent record
        When 3PD intake form submission for Consent  
        And Copying the created record id for "Consent" from submission page 
        And Navigate to salesforce Home page
        And Setting "Consent" in search box
        Then Verify the record creation for "Consent" 
        And Click on "Upload Consent Letter" button
        And Verify upload functionality and its success message on screen

    @tc012 @Neha @3PD @TC7308457 @Regression
    Scenario: US1_TC012 - Verify upload functionality for SOW with consent rider record
        When 3PD intake form submission for SOW with consent rider 
        And Copy SOWC record id from submission page 
        And Navigate to salesforce Home page
        And Setting "SOWs with Consent Riders" in search box
        Then Verify record creation for SOWC  
        And Click on "Upload SOWs with Consent Riders" button
        And Verify upload functionality and its success message on screen

    @tc013 @Neha @3PD @TC7308458 @Regression
    Scenario: US1_TC013 - Verify upload functionality for Current engagement Contract record
        When 3PD intake form submission for Current engagement Contract
        And Copying the created record id for "Contract" from submission page
        And Navigate to salesforce Home page
        And Setting "Contracts" in search box
        Then Verify the record creation for "Contracts"
        And Click on "Upload Contract" button
        And Verify upload functionality and its success message on screen

    @tc014 @Neha @3PD @TC7308461 @Regression
    Scenario: US1_TC014 - Verify document is visible under Content Versions after uploading the document for MSA record
        When 3PD intake form submission for MSA  
        And Copying the created record id for "MSA" from submission page 
        And Navigate to salesforce Home page
        And Verify record creation by searching for the copied record id in the global search bar 
        And Click on "Upload MSA" button
        And Verify upload functionality and its success message on screen    
        And Navigate to Related Tab
        And click on "Content Versions" section
        Then Verify uploaded file for "MSA-" is visible

   @tc015 @Neha @3PD @TC7308462 @Regression
    Scenario: US1_TC015 - Verify document is visible under Notes & Attachments after uploading the document for Consent record
        When 3PD intake form submission for Consent  
        And Copying the created record id for "Consent" from submission page 
        And Navigate to salesforce Home page
        And Setting "Consent" in search box
        Then Verify the record creation for "Consent" 
        And Click on "Upload Consent Letter" button
        And Verify upload functionality and its success message on screen    
        And Navigate to Related Tab
        And click on "Notes & Attachments" section
        Then Verify uploaded file for "LET-" is visible

    @tc016 @Neha @3PD @TC7308463 @Regression
    Scenario: US1_TC016 - Verify document is visible under Content Versions after uploading the document for SOW with consent rider record
        When 3PD intake form submission for SOW with consent rider 
        And Copy SOWC record id from submission page 
        And Navigate to salesforce Home page
        And Setting "SOWs with Consent Riders" in search box
        Then Verify record creation for SOWC  
        And Click on "Upload SOWs with Consent Riders" button
        And Verify upload functionality and its success message on screen
        And Navigate to Related Tab
        And click on "Content Versions" section
        Then Verify uploaded file for "SOWC-" is visible

    @tc017 @Neha @3PD @TC7308464 @Regression
    Scenario: US1_TC017 - Verify document is visible under Content Versions after uploading the document for Current engagement Contract record
        When 3PD intake form submission for Current engagement Contract
        And Copying the created record id for "Contract" from submission page
        And Navigate to salesforce Home page
        And Setting "Contracts" in search box
        Then Verify the record creation for "Contracts"
        And Click on "Upload Contract" button
        And Verify upload functionality and its success message on screen
        And Navigate to Related Tab
        And click on "Content Versions" section
        Then Verify uploaded file for "CON-" is visible

    