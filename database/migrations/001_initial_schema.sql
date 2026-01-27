-- Initial Database Schema Migration - MS SQL Server
-- For Azure SQL Database
-- Run this after creating the database

-- BaseEntity - Common fields for all entities
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[base_entity]') AND type in (N'U'))
BEGIN
    CREATE TABLE base_entity (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
    );
END

-- Person - Core person information
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[person]') AND type in (N'U'))
BEGIN
    CREATE TABLE person (
        person_id UNIQUEIDENTIFIER PRIMARY KEY,
        first_name NVARCHAR(255) NOT NULL,
        last_name NVARCHAR(255) NOT NULL,
        middle_name NVARCHAR(255),
        date_of_birth DATE,
        gender NVARCHAR(50),
        ssn_last4 CHAR(4),
        phone NVARCHAR(50),
        email NVARCHAR(255),
        preferred_language NVARCHAR(50),
        FOREIGN KEY (person_id) REFERENCES base_entity(id)
    );
END

-- Address - Reusable address information
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[address]') AND type in (N'U'))
BEGIN
    CREATE TABLE address (
        address_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        line1 NVARCHAR(255),
        line2 NVARCHAR(255),
        city NVARCHAR(100),
        state NVARCHAR(50),
        zip_code NVARCHAR(20),
        country NVARCHAR(50) DEFAULT 'USA'
    );
END

-- EntityAddress - Polymorphic link between entities and addresses
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[entity_address]') AND type in (N'U'))
BEGIN
    CREATE TABLE entity_address (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        entity_id UNIQUEIDENTIFIER REFERENCES base_entity(id),
        address_id UNIQUEIDENTIFIER REFERENCES address(address_id),
        type NVARCHAR(50),
        is_primary BIT,
        valid_from DATE,
        valid_to DATE
    );
END

-- Resident Profile - Applicant/resident specific information
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[resident_profile]') AND type in (N'U'))
BEGIN
    CREATE TABLE resident_profile (
        resident_id UNIQUEIDENTIFIER PRIMARY KEY,
        person_id UNIQUEIDENTIFIER REFERENCES person(person_id),
        marital_status NVARCHAR(50),
        ethnicity NVARCHAR(255),
        race NVARCHAR(50),
        is_homeowner BIT,
        co_applicant_name NVARCHAR(255),
        FOREIGN KEY (resident_id) REFERENCES base_entity(id)
    );
END

-- Household - Group of people living together
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[household]') AND type in (N'U'))
BEGIN
    CREATE TABLE household (
        household_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        household_name NVARCHAR(255),
        created_by UNIQUEIDENTIFIER REFERENCES person(person_id),
        created_at DATETIME2 DEFAULT GETDATE()
    );
END

-- HouseholdMember - Members of a household
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[household_member]') AND type in (N'U'))
BEGIN
    CREATE TABLE household_member (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        household_id UNIQUEIDENTIFIER REFERENCES household(household_id),
        person_id UNIQUEIDENTIFIER REFERENCES person(person_id),
        relationship NVARCHAR(50),
        is_head_of_household BIT,
        start_date DATE,
        end_date DATE
    );
END

-- Employment - Employment history
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[employment]') AND type in (N'U'))
BEGIN
    CREATE TABLE employment (
        employment_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        person_id UNIQUEIDENTIFIER REFERENCES person(person_id),
        employer_name NVARCHAR(255),
        position NVARCHAR(255),
        employer_address NVARCHAR(500),
        phone NVARCHAR(50),
        start_date DATE,
        end_date DATE,
        pay_rate DECIMAL(18,2),
        pay_frequency NVARCHAR(50),
        annual_income DECIMAL(18,2),
        is_current BIT DEFAULT 0
    );
END

-- Income Source - Other sources of income
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[income_source]') AND type in (N'U'))
BEGIN
    CREATE TABLE income_source (
        income_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        person_id UNIQUEIDENTIFIER REFERENCES person(person_id),
        source_type NVARCHAR(100),
        description NVARCHAR(500),
        amount DECIMAL(18,2),
        frequency NVARCHAR(50)
    );
END

-- Asset - Assets and asset income
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[asset]') AND type in (N'U'))
BEGIN
    CREATE TABLE asset (
        asset_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        person_id UNIQUEIDENTIFIER REFERENCES person(person_id),
        asset_type NVARCHAR(100),
        asset_value DECIMAL(18,2),
        account_number NVARCHAR(100),
        annual_income_from_asset DECIMAL(18,2)
    );
END

-- Liability - Debts and liabilities
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[liability]') AND type in (N'U'))
BEGIN
    CREATE TABLE liability (
        liability_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        person_id UNIQUEIDENTIFIER REFERENCES person(person_id),
        creditor_name NVARCHAR(255),
        liability_type NVARCHAR(100),
        balance_owed DECIMAL(18,2),
        monthly_payment DECIMAL(18,2)
    );
END

-- Property - Property information
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[property]') AND type in (N'U'))
BEGIN
    CREATE TABLE property (
        property_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        resident_id UNIQUEIDENTIFIER REFERENCES resident_profile(resident_id),
        is_owned BIT,
        lender_name NVARCHAR(255),
        monthly_payment DECIMAL(18,2),
        loan_number NVARCHAR(100),
        hoa_name NVARCHAR(255),
        hoa_payment DECIMAL(18,2),
        hoa_phone NVARCHAR(50),
        special_assessment_fee DECIMAL(18,2),
        has_liens BIT,
        in_foreclosure BIT,
        for_sale BIT,
        for_rent BIT,
        year_built INT,
        homestead_exemption BIT
    );
END

-- Insurance Policy - Insurance information
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[insurance_policy]') AND type in (N'U'))
BEGIN
    CREATE TABLE insurance_policy (
        policy_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        property_id UNIQUEIDENTIFIER REFERENCES property(property_id),
        policy_type NVARCHAR(100),
        company_name NVARCHAR(255),
        policy_number NVARCHAR(100),
        phone NVARCHAR(50)
    );
END

-- Application - Main application record
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[application]') AND type in (N'U'))
BEGIN
    CREATE TABLE application (
        application_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        resident_id UNIQUEIDENTIFIER REFERENCES resident_profile(resident_id),
        household_id UNIQUEIDENTIFIER REFERENCES household(household_id),
        property_id UNIQUEIDENTIFIER REFERENCES property(property_id),
        submitted_at DATETIME2 DEFAULT GETDATE(),
        status NVARCHAR(50),
        decision_date DATE,
        notes NVARCHAR(MAX),
        folio_number NVARCHAR(100),
        funding_source NVARCHAR(100),
        consent_verification BIT
    );
END

-- Document - Uploaded documents
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[document]') AND type in (N'U'))
BEGIN
    CREATE TABLE document (
        document_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        uploaded_by UNIQUEIDENTIFIER REFERENCES person(person_id),
        related_entity UNIQUEIDENTIFIER REFERENCES base_entity(id),
        document_type NVARCHAR(100),
        file_path NVARCHAR(500),
        uploaded_at DATETIME2 DEFAULT GETDATE(),
        is_verified BIT
    );
END

-- Case Assignment - Case worker assignments
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[case_assignment]') AND type in (N'U'))
BEGIN
    CREATE TABLE case_assignment (
        case_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        resident_id UNIQUEIDENTIFIER REFERENCES resident_profile(resident_id),
        case_worker_id UNIQUEIDENTIFIER REFERENCES person(person_id),
        assigned_on DATE,
        closed_on DATE,
        status NVARCHAR(50)
    );
END

-- Consent Authorization - Consent records
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[consent_authorization]') AND type in (N'U'))
BEGIN
    CREATE TABLE consent_authorization (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        resident_id UNIQUEIDENTIFIER REFERENCES resident_profile(resident_id),
        type NVARCHAR(100),
        consented_by UNIQUEIDENTIFIER REFERENCES person(person_id),
        consented_at DATETIME2,
        scope NVARCHAR(MAX)
    );
END

-- Indexes for performance
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_person_name' AND object_id = OBJECT_ID('person'))
BEGIN
    CREATE INDEX idx_person_name ON person(last_name, first_name);
END

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_household_member_household' AND object_id = OBJECT_ID('household_member'))
BEGIN
    CREATE INDEX idx_household_member_household ON household_member(household_id);
END

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_employment_person' AND object_id = OBJECT_ID('employment'))
BEGIN
    CREATE INDEX idx_employment_person ON employment(person_id);
END

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_application_resident' AND object_id = OBJECT_ID('application'))
BEGIN
    CREATE INDEX idx_application_resident ON application(resident_id);
END

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_application_status' AND object_id = OBJECT_ID('application'))
BEGIN
    CREATE INDEX idx_application_status ON application(status);
END
