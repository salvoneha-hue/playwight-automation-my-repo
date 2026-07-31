Feature: Ixt WebForm Regression suite
    Background:
        Given I am logged into Salesforce with the respective user
        
     @outlook
     Scenario: Verify the IXT form submission for Green card sponsorship  
       And I do the proxy login as "outlooktestuser" as a testbusiness user
       When Navigate to the IXT WebForm Page
       And Fill the IXT webform for the "TC-GreenCardSponsorship" and submit
       And I should receive email notification matching subject "Sandbox: Your immigration inquiry - [IXT-*] [ref_*]"
