Feature: Requirement 6952381 - I-9 enhancement
    Background:
        Given I am logged into Salesforce with the respective user

    @US1_TC001 @Neha @I9Enhancement @TC7083749 @Regression
    Scenario: US1_TC001 - Verify a new Date field Case Closure Date exists on I-9 Reverification records
        When I do the proxy login as "businessUser1" as a testbusiness user
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        Then Validate that the field "Case Closure Date" is visible on the record

    @US1_TC002 @Neha @I9Enhancement @TC7083761 @Regression
    Scenario: US1_TC002 - Verify the field is blank by default when a record is created
        When I do the proxy login as "businessUser1" as a testbusiness user
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And Create a new I-9 Reverification record
        Then the field "Case Closure Date" should have blank value

    @US1_TC003 @Neha @I9Enhancement @TC7083876 @Regression
    Scenario: US1_TC003 - When Reverification Status = Closed, Case Closure Date auto-populates with today's date
        When I do the proxy login as "businessUser1" as a testbusiness user
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And Create a new I-9 Reverification record
        Then Change Reverification Status to "Closed" and validate that Case Closure Date field auto-populates with today's date
        

    @US1_TC004 @Neha @I9Enhancement @TC7083878 @Regression
    Scenario: US1_TC004 - When Reverification Status changes from Closed to any other value, Case Closure Date is cleared
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And Create a new I-9 Reverification record
        And Change Reverification Status to any value other than "Closed" 
        Then the field "Case Closure Date" should have blank value

    @US1_TC005 @Neha @I9Enhancement @TC7083895 @Regression
    Scenario: US1_TC005 - When Reverification Status changes from Closed to any other value, dependent fields are cleared
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        And Change Reverification Status to "Closed"
        And update values for the field Appointment Type, Documents Uploaded, and Documents Uploaded Date
        And Change "Reverification Status" field value to "New"
        Then the field "Appointment Type" should have blank value
        And the field "Documents Uploaded" should have blank value
        And the field "Documents Uploaded Date" should have blank value
        

    @US1_TC006 @Neha @I9Enhancement @TC7083899 @Regression
    Scenario: US1_TC006 - Verify Case Closure Date field is visible as read-only to users with I-9 access
        When I do the proxy login as "businessUser2" as a testbusiness user
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        Then Verify "Case Closure Date" field is read-only

    @US1_TC007 @Neha @I9Enhancement @TC7083935 @Regression
    Scenario: US1_TC007 - Verify field history tracking is enabled for Case Closure Date
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        And Change "Reverification Status" field value to "New"
        And Navigate to Related Tab
        Then Validate that Case Closure Date field change history is available

    @US02_TC001 @Neha @I9Enhancement @TC7083974 @Regression
    Scenario: US02_TC001 - Validation of removal of Agent-related fields from I-9 Reverification page layout
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        And Validate "Agent Deloitte Email" field not visible on the record page layout
        And Validate "Agent (Processor) Email (SAP)" field not visible on the record page layout
        And Validate "Agent (Processor) Email" field not visible on the record page layout
        And Validate "Agent (Processor) First Name (fr)" field not visible on the record page layout
        And Validate "Agent (Processor) Last Name" field not visible on the record page layout
        And Validate "Agent (Processor) Name (SAP)" field not visible on the record page layout

    @US02_TC002 @Neha @I9Enhancement @TC7083978 @Regression
    Scenario: US02_TC002 - Validation of removal of Agent-related fields from I-9 Global Rotators page layout
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "I9 Global Rotators: New" from the list options
        And I open any I-9 GR record
        And Validate "Agent Deloitte Email" field not visible on the record page layout
        And Validate "Agent (Processor) Email (SAP)" field not visible on the record page layout
        And Validate "Agent (Processor) Email" field not visible on the record page layout
        And Validate "Agent (Processor) First Name (fr)" field not visible on the record page layout
        And Validate "Agent (Processor) Last Name" field not visible on the record page layout
        And Validate "Agent (Processor) Name (SAP)" field not visible on the record page layout

    @US03_TC001 @Neha @I9Enhancement @TC7084019 @Regression
    Scenario: US03_TC001 - Validate the restriction of Reverification Status picklist values in I-9 Reverification record
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        Then Validate that the "Reverification Status" has "--None--" "New" "Open" "Closed" values available

    @US4_TC001 @Neha @I9Enhancement @TC7084659 @Regression
    Scenario: US4_TC001 - Create Appointment Type picklist field on I-9 Reverification records
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        Then Validate that the field "Appointment Type" is visible on the record
        

    @US4_TC002 @Neha @I9Enhancement @TC7084664 @Regression
    Scenario: US4_TC002 - Validate that Undecided is automatically selected for Appointment Type field when a new I-9 Reverification record is created
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And Create a new I-9 Reverification record
        Then the field "Appointment Type" should have value "Undecided"

    @US4_TC003 @Neha @I9Enhancement @TC7084681 @Regression
    Scenario: US4_TC003 - Appointment Type picklist field on I-9 Reverification records is editable
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        Then Validate that the "Appointment Type" field is editable on the record page layout having value "In-Person Appointment"

    @US4_TC004 @Neha @I9Enhancement @TC7084686 @Regression
    Scenario: US4_TC004 - Verify Field history tracking must be enabled for Appointment Type picklist field - I9 Reverification page
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        Then Validate that the "Appointment Type" field is editable on the record page layout
        And Navigate to Related Tab
        Then Validate that "Appointment Type" field change history is available with value "In-Person Appointment"

    @US4_TC005 @Neha @I9Enhancement @TC7084688 @Regression
    Scenario: US4_TC005 - Create Appointment Type picklist field on I-9 GR records
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "I9 Global Rotators: New" from the list options
        And I open any I-9 GR record
        Then Validate that the field "Appointment Type" is visible on the record

    @US4_TC006 @Neha @I9Enhancement @TC7084689 @Regression
    Scenario: US4_TC006 - Validate that Undecided is automatically selected for Appointment Type field when a new I9 Global Rotator record is created
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "I9 Global Rotators: New" from the list options
        And I create a new I-9 GR record
        Then the field "Appointment Type" should have value "Undecided"

    @US4_TC007 @Neha @I9Enhancement @TC7084690 @Regression
    Scenario: US4_TC007 - Appointment Type picklist field on I9 Global Rotator records is editable
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "I9 Global Rotators: New" from the list options
        And I open any I-9 GR record
        Then Validate that the "Appointment Type" field is editable on the record page layout

    @US4_TC008 @Neha @I9Enhancement @TC7084691 @Regression
    Scenario: US4_TC008 - Verify Field history tracking must be enabled for Appointment Type picklist field - I9 Global Rotator record
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "I9 Global Rotators: New" from the list options
        And I open any I-9 GR record
        Then Validate that the "Appointment Type" field is editable on the record page layout having value "In-Person Appointment"
        #Then Validate that the "Appointment Type" field is editable on the record page layout
        And Navigate to Related Tab
        Then Validate that "Appointment Type" field change history is available with value "In-Person Appointment"

    @US5_TC001 @Neha @I9Enhancement @TC7084707 @Regression
    Scenario: US5_TC001 - Create Documents Uploaded picklist field on I-9 Reverification records
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        Then Validate that the field "Documents Uploaded" is visible on the record

    @US5_TC002 @Neha @I9Enhancement @TC7084708 @Regression
    Scenario: US5_TC002 - Validate that Documents Uploaded field has blank default value for a newly created I-9 Reverification record
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And Create a new I-9 Reverification record
        Then the field "Documents Uploaded" should have blank value

    @US5_TC003 @Neha @I9Enhancement @TC7084709 @Regression
    Scenario: US5_TC003 - Documents Uploaded picklist field on I-9 Reverification records is editable
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        Then Validate that the "Documents Uploaded" field is editable on the record page layout having value "Yes"
        

    @US5_TC004 @Neha @I9Enhancement @TC7084710 @Regression
    Scenario: US5_TC004 - Verify Field history tracking must be enabled for Documents Uploaded picklist field - I9 Reverification page
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "Reverification - New" from the list options
        And I open any I-9 Reverification record
        And Change "Documents Uploaded" field value to "Yes"
        And Navigate to Related Tab
        Then Validate that "Documents Uploaded" field change history is available with value "Yes"

    @US5_TC005 @Neha @I9Enhancement @TC7084728 @Regression
    Scenario: US5_TC005 - Create Documents Uploaded picklist field on I9 Global Rotator records
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "I9 Global Rotators: New" from the list options
        And I open any I-9 GR record
        Then Validate that the field "Documents Uploaded" is visible on the record

    @US5_TC006 @Neha @I9Enhancement @TC7084729 @Regression
    Scenario: US5_TC006 - Validate that Documents Uploaded field has blank default value for a newly created I9 Global Rotator record
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "I9 Global Rotators: New" from the list options
        And I create a new I-9 GR record
        Then the field "Documents Uploaded" should have blank value

    @US5_TC007 @Neha @I9Enhancement @TC7084730 @Regression
    Scenario: US5_TC007 - Documents Uploaded picklist field on I9 Global Rotator records is editable
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "I9 Global Rotators: New" from the list options
        And I open any I-9 GR record
        Then Validate that the "Documents Uploaded" field is editable on the record page layout having value "Yes"

    @US5_TC008 @Neha @I9Enhancement @TC7084731 @Regression
    Scenario: US5_TC008 - Verify Field history tracking must be enabled for Documents Uploaded picklist field - I9 Global Rotator record
        When the user clicks on the "App Launcher" button
        And the user searches for "I-9 Process" in the app search box
        And the user selects "I-9 Process" from the search results
        And the user opens the list view dropdown "Select a List View: I-9"
        And the user selects "I9 Global Rotators: New" from the list options
        And I open any I-9 GR record
        And Change "Documents Uploaded" field value to "Yes"
        And Navigate to Related Tab
        Then Validate that "Documents Uploaded" field change history is available with value "Yes"