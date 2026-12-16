'use strict';

const readline = require('node:readline');

const INITIAL_BALANCE_CENTS = 100_000;
const MAX_AMOUNT_CENTS = 99_999_999;

function parseAmount(input) {
  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(input);
  if (!match) {
    return null;
  }

  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return cents <= MAX_AMOUNT_CENTS ? cents : null;
}

function formatAmount(cents) {
  const dollars = Math.floor(cents / 100);
  const remainingCents = String(cents % 100).padStart(2, '0');
  return `${dollars}.${remainingCents}`;
}

async function main() {
  const terminal = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });
  const lines = terminal[Symbol.asyncIterator]();
  let balanceCents = INITIAL_BALANCE_CENTS;

  async function prompt(message) {
    process.stdout.write(message);
    const { value, done } = await lines.next();
    return done ? null : value.trim();
  }

  try {
    let running = true;
    while (running) {
      console.log('--------------------------------');
      console.log('Account Management System');
      console.log('1. View Balance');
      console.log('2. Credit Account');
      console.log('3. Debit Account');
      console.log('4. Exit');
      console.log('--------------------------------');

      const choice = await prompt('Enter your choice (1-4): ');
      if (choice === null) {
        break;
      }

      switch (choice) {
        case '1':
          console.log(`Current balance: ${formatAmount(balanceCents)}`);
          break;

        case '2':
        case '3': {
          const isCredit = choice === '2';
          const rawAmount = await prompt(
            isCredit ? 'Enter credit amount: ' : 'Enter debit amount: ',
          );
          if (rawAmount === null) {
            running = false;
            break;
          }

          const amountCents = parseAmount(rawAmount);
          if (amountCents === null) {
            console.log('Invalid amount. Enter a non-negative amount with up to two decimal places.');
            break;
          }

          if (isCredit) {
            if (balanceCents + amountCents > MAX_AMOUNT_CENTS) {
              console.log('Credit would exceed the maximum supported balance.');
              break;
            }

            balanceCents += amountCents;
            console.log(`Amount credited. New balance: ${formatAmount(balanceCents)}`);
          } else if (balanceCents >= amountCents) {
            balanceCents -= amountCents;
            console.log(`Amount debited. New balance: ${formatAmount(balanceCents)}`);
          } else {
            console.log('Insufficient funds for this debit.');
          }
          break;
        }

        case '4':
          running = false;
          break;

        default:
          console.log('Invalid choice, please select 1-4.');
      }
    }

    console.log('Exiting the program. Goodbye!');
  } finally {
    terminal.close();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Application error:', error);
    process.exitCode = 1;
  });
}
