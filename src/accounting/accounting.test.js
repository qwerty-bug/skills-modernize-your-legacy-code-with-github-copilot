'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

const appPath = path.join(__dirname, 'index.js');

function runApp(input) {
  const result = spawnSync(process.execPath, [appPath], {
    encoding: 'utf8',
    input,
    timeout: 5000,
  });

  if (result.error) {
    throw result.error;
  }
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

function countMatches(output, expression) {
  return (output.match(expression) ?? []).length;
}

test('ACC-001 initializes a student account at 1000.00', () => {
  const output = runApp('1\n4\n');

  assert.match(output, /Current balance: 1000\.00/);
});

test('ACC-002 viewing the balance does not change it', () => {
  const output = runApp('1\n1\n4\n');

  assert.equal(countMatches(output, /Current balance: 1000\.00/g), 2);
});

test('ACC-003 credits a fractional amount and retains the updated balance', () => {
  const output = runApp('2\n25.75\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 1025\.75/);
  assert.match(output, /Current balance: 1025\.75/);
});

test('ACC-004 debits an amount when sufficient funds are available', () => {
  const output = runApp('3\n125.50\n1\n4\n');

  assert.match(output, /Amount debited\. New balance: 874\.50/);
  assert.match(output, /Current balance: 874\.50/);
});

test('ACC-005 permits a debit equal to the available balance', () => {
  const output = runApp('3\n1000.00\n1\n4\n');

  assert.match(output, /Amount debited\. New balance: 0\.00/);
  assert.match(output, /Current balance: 0\.00/);
});

test('ACC-006 rejects an overdraw and leaves the balance unchanged', () => {
  const output = runApp('3\n1000.01\n1\n4\n');

  assert.match(output, /Insufficient funds for this debit\./);
  assert.match(output, /Current balance: 1000\.00/);
});

test('ACC-007 applies sequential transactions to the latest balance', () => {
  const output = runApp('2\n50.00\n3\n20.00\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 1050\.00/);
  assert.match(output, /Amount debited\. New balance: 1030\.00/);
  assert.match(output, /Current balance: 1030\.00/);
});

test('ACC-008 accepts zero-value credit and debit without changing balance', () => {
  const output = runApp('2\n0.00\n3\n0.00\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 1000\.00/);
  assert.match(output, /Amount debited\. New balance: 1000\.00/);
  assert.match(output, /Current balance: 1000\.00/);
});

test('ACC-009 rejects invalid menu choices and returns to the menu', () => {
  const output = runApp('0\n5\n1\n4\n');

  assert.equal(countMatches(output, /Invalid choice, please select 1-4\./g), 2);
  assert.match(output, /Current balance: 1000\.00/);
});

test('ACC-010 returns to the menu after account operations', () => {
  const output = runApp('1\n2\n10.00\n1\n4\n');

  assert.equal(countMatches(output, /Account Management System/g), 4);
  assert.match(output, /Current balance: 1010\.00/);
});

test('ACC-011 exits with the goodbye message', () => {
  const output = runApp('4\n');

  assert.match(output, /Exiting the program\. Goodbye!/);
  assert.equal(countMatches(output, /Account Management System/g), 1);
});

test('ACC-012 resets the account balance when a new process starts', () => {
  const firstRun = runApp('2\n25.75\n4\n');
  const secondRun = runApp('1\n4\n');

  assert.match(firstRun, /Amount credited\. New balance: 1025\.75/);
  assert.match(secondRun, /Current balance: 1000\.00/);
});
