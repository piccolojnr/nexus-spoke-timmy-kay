# Business Context: Sparkle Clean Laundry

## Business Type

**Laundry Service**
A local laundry business offering wash & fold and dry cleaning services.

## Financial Definitions

### Revenue

- **Source:** Customer payments for services.
- **Recognition:** Recognized immediately upon payment.
- **Accounts:** `Revenue` account.

### Expenses

- **Source:** Operational costs.
- **Types:**
  - Detergent & Supplies
  - Utilities (Water, Electricity)
  - Rent
  - Staff Wages
- **Accounts:** `Expense` account.

### Internal Transfers

- **Cash Management:** Moving cash from the register (`Cash` account) to the bank account (`Bank` account).

### Calendar Month

- **Definition:** Standard Gregorian calendar month (e.g., 2026-01-01 to 2026-01-31).
- **Reporting:** KPIs are aggregated by the `occurredAt` date of transactions falling within this range.

## Consulting Relevance

- **Consulting Fee:** A fixed monthly fee paid to the Hub for consulting services.
- **Trigger:** Payment of the fee.
- **Ledger Event:** `CONSULTING_FEE` emitted when the payment transaction is recorded.

## Roles

- **Admin:** Owner. Can view all reports and manage settings.
- **Staff:** Counter staff. Can record sales and daily expenses.
