# School Legacy COBOL Accounting System

This documentation describes the COBOL programs under `src/cobol/`. The system provides a console-based account-management interface for a school student account. It currently uses an in-memory balance, so each program execution starts with the initial balance.

## COBOL source files

### `main.cob`

`main.cob` is the entry point and presentation/menu layer. It displays the account-management options, accepts the user's numeric choice, and calls `Operations` with an operation code.

Key behavior:

- Runs repeatedly until the user chooses `4`.
- Sends `TOTAL ` for viewing the balance.
- Sends `CREDIT` for recording a credit/payment.
- Sends `DEBIT ` for recording a debit/purchase.
- Displays an error and shows the menu again for choices outside `1` through `4`.

### `operations.cob`

`operations.cob` contains the account-operation logic and is the intermediary between the menu program and persistent in-process data.

Key functions:

- `TOTAL ` reads the student account balance through `DataProgram` and displays it.
- `CREDIT` prompts for an amount, reads the current balance, adds the amount, writes the new balance, and displays the updated balance.
- `DEBIT ` prompts for an amount and reads the current balance. It subtracts the amount only when sufficient funds are available.
- An insufficient-funds attempt leaves the stored balance unchanged and displays `Insufficient funds for this debit.`

The operation and amount fields are fixed-width COBOL values. Operation codes include trailing spaces where necessary so they match the six-character fields.

### `data.cob`

`data.cob` owns the account balance storage and read/write interface. It maintains `STORAGE-BALANCE` as an unsigned six-digit integer part plus two decimal places, with an initial value of `1000.00`.

Key functions:

- `READ` copies `STORAGE-BALANCE` into the balance returned to the caller.
- `WRITE` replaces `STORAGE-BALANCE` with the balance supplied by the caller.

This is the central data boundary for the application. The balance is held in program working storage rather than in an external database or file.

## Student account business rules

- The initial student account balance is `1000.00`.
- A valid account menu choice is an integer from `1` through `4`.
- Credits are added directly to the existing balance.
- Debits are allowed only when the current balance is greater than or equal to the debit amount.
- A debit that exceeds the available balance is rejected; no negative balance is created.
- Successful credits and debits update the stored balance.
- Viewing the total performs a read and does not change the balance.
- Exiting with menu choice `4` stops the program.

## Data flow

The following Mermaid sequence diagram shows how a user request moves through the COBOL programs.

```mermaid
sequenceDiagram
    actor User
    participant Main as main.cob
    participant Operations as operations.cob
    participant Data as data.cob

    User->>Main: Choose account action
    Main->>Operations: Call with operation code

    alt View balance
        Operations->>Data: READ
        Data-->>Operations: Current balance
        Operations-->>User: Display balance
    else Credit account
        User->>Operations: Enter credit amount
        Operations->>Data: READ
        Data-->>Operations: Current balance
        Operations->>Operations: Add amount
        Operations->>Data: WRITE
        Data-->>Operations: Updated balance
        Operations-->>User: Display new balance
    else Debit account
        User->>Operations: Enter debit amount
        Operations->>Data: READ
        Data-->>Operations: Current balance
        alt Balance is sufficient
            Operations->>Operations: Subtract amount
            Operations->>Data: WRITE
            Data-->>Operations: Updated balance
            Operations-->>User: Display new balance
        else Insufficient funds
            Operations-->>User: Insufficient funds
        end
    else Exit
        Main-->>User: Exiting the program
    end
```
