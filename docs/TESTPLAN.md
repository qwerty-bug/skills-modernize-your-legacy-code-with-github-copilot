# Student Account Application Test Plan

## Purpose and scope

This plan describes stakeholder tests for the current COBOL console application and its student-account business logic. The test case IDs can also be used later to map these scenarios to Node.js unit and integration tests.

Unless a case says otherwise, start a fresh application process. The account balance is held in program working storage, starts at `1000.00`, is shared by operations during that process, and is not saved between runs. Run each case independently unless its steps explicitly perform multiple actions in one session.

The current implementation uses unsigned numeric fields with two decimal places. It does not define user-friendly handling for non-numeric input, negative amounts, or arithmetic overflow; these are not assigned expected outcomes below and should be clarified with stakeholders before they become migration requirements.

## Test cases

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| ACC-001 | Initialize a new student account | Application is not running. | 1. Start the application.<br>2. Choose **View Balance** (`1`). | The displayed balance is `1000.00` (the COBOL console may zero-pad it as `001000.00`). | To be recorded during execution. | Not run | Confirms the initial balance set by the data program. |
| ACC-002 | View balance without changing it | Start a fresh application process. | 1. Choose **View Balance** (`1`).<br>2. Choose **View Balance** (`1`) again. | Both displays show `1000.00`; viewing the balance does not change it. | To be recorded during execution. | Not run | Covers the balance read path and its non-mutating behavior. |
| ACC-003 | Credit an account with a fractional amount | Start a fresh application process. | 1. Choose **Credit Account** (`2`).<br>2. Enter `25.75`.<br>3. Choose **View Balance** (`1`). | The credit is reported successful; the updated and subsequently viewed balance is `1025.75`. | To be recorded during execution. | Not run | Confirms addition, two-decimal amounts, and persistence during one process. |
| ACC-004 | Debit part of the available balance | Start a fresh application process. | 1. Choose **Debit Account** (`3`).<br>2. Enter `125.50`.<br>3. Choose **View Balance** (`1`). | The debit is reported successful; the updated and subsequently viewed balance is `874.50`. | To be recorded during execution. | Not run | Confirms subtraction when funds are sufficient. |
| ACC-005 | Debit exactly the available balance | Start a fresh application process. | 1. Choose **Debit Account** (`3`).<br>2. Enter `1000.00`.<br>3. Choose **View Balance** (`1`). | The debit is accepted because the available balance equals the debit amount; the balance becomes `0.00`. | To be recorded during execution. | Not run | Confirms the current `balance >= amount` rule and that a zero balance is allowed. |
| ACC-006 | Reject a debit greater than the available balance | Start a fresh application process. | 1. Choose **Debit Account** (`3`).<br>2. Enter `1000.01`.<br>3. Choose **View Balance** (`1`). | The application reports insufficient funds. The balance remains `1000.00`. | To be recorded during execution. | Not run | Confirms a rejected debit does not write a changed balance or permit a negative balance. |
| ACC-007 | Apply multiple transactions to the same account | Start a fresh application process. | 1. Credit `50.00`.<br>2. Debit `20.00`.<br>3. View the balance. | Both transactions are reported successful and the final balance is `1030.00`. | To be recorded during execution. | Not run | Confirms operations use the latest stored balance, not a stale initial value. |
| ACC-008 | Handle zero-value credit and debit | Start a fresh application process. | 1. Credit `0.00`.<br>2. Debit `0.00`.<br>3. View the balance. | Under current implementation, both operations are reported successful and the balance remains `1000.00`. | To be recorded during execution. | Not run | Current behavior; ask stakeholders whether zero-value transactions should be permitted. |
| ACC-009 | Handle an invalid menu choice | Start a fresh application process. | 1. Enter `0` at the main menu.<br>2. Enter `5` at the next main menu.<br>3. Choose **View Balance** (`1`). | For each invalid choice, the application displays `Invalid choice, please select 1-4.` and returns to the menu. The subsequent view shows `1000.00`. | To be recorded during execution. | Not run | Confirms invalid menu choices do not perform an account operation or change the balance. |
| ACC-010 | Return to the menu after an account operation | Start a fresh application process. | 1. View the balance (`1`).<br>2. At the next menu, credit `10.00` (`2`).<br>3. At the next menu, view the balance (`1`). | The menu remains available after each completed operation; the final balance displayed is `1010.00`. | To be recorded during execution. | Not run | Covers the application's repeated menu loop and operation flow. |
| ACC-011 | Exit the application | Start a fresh application process. | 1. Choose **Exit** (`4`). | The application displays its goodbye message and terminates. | To be recorded during execution. | Not run | Confirms the exit menu choice ends the menu loop. |
| ACC-012 | Reset the account balance on a new run | Complete a transaction that changes the balance, such as ACC-003, and exit the process. | 1. Start a new application process.<br>2. View the balance (`1`). | The new process displays the initial balance `1000.00`; the previous run's balance is not retained. | To be recorded during execution. | Not run | Documents current in-memory storage behavior; confirm whether durable balances are required in the Node.js application. |

## Stakeholder decisions to confirm

- Should zero-value credits or debits be accepted?
- What should happen for non-numeric or negative amounts?
- What should happen when a credit would exceed the balance field's six-digit integer capacity?
- Should balances persist after the application exits, or is resetting to `1000.00` on each run intentional?
