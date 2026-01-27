# Database Schema - MS SQL Server

This directory contains the MS SQL Server database schema for the Condo Loan Management application.

## Files

- `migrations/001_initial_schema.sql` - Initial migration file for MS SQL Server (Azure SQL Database)

## Setup

### Prerequisites
- Azure SQL Database or MS SQL Server instance
- SQL Server Management Studio (SSMS) or Azure Data Studio

### Initial Setup

1. Create the database in Azure SQL Database:
```sql
CREATE DATABASE CondoLoanManagement;
```

2. Connect to the database and run the migration:
```sql
USE CondoLoanManagement;
GO
-- Run the contents of migrations/001_initial_schema.sql
```

Or using Azure Data Studio / SSMS:
- Open the migration file
- Execute the script

## Schema Overview

### Core Tables
- `base_entity` - Base table with common fields (id, timestamps)
- `person` - Core person information
- `address` - Reusable address information
- `entity_address` - Links entities to addresses (polymorphic)

### Application Tables
- `resident_profile` - Applicant/resident profile
- `household` - Household grouping
- `household_member` - Household members
- `application` - Main application record

### Financial Tables
- `employment` - Employment history
- `income_source` - Other income sources
- `asset` - Assets and asset income
- `liability` - Debts and liabilities

### Property Tables
- `property` - Property information
- `insurance_policy` - Insurance policies

### Supporting Tables
- `document` - Uploaded documents
- `case_assignment` - Case worker assignments
- `consent_authorization` - Consent records

## Azure Deployment

When deploying to Azure SQL Database:

1. Create Azure SQL Database server
2. Create the database
3. Connect using SSMS or Azure Data Studio
4. Run the migration file
5. Configure connection strings in application settings

## Notes

- All tables use UNIQUEIDENTIFIER (GUID) primary keys
- Timestamps use DATETIME2 for better precision
- Text fields use NVARCHAR for Unicode support
- Boolean values use BIT type
- Decimal values use DECIMAL(18,2) for currency
- Indexes are created for common query patterns
- All CREATE statements are idempotent (use IF NOT EXISTS pattern)
