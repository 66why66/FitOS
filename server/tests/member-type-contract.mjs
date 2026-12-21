import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migration = await readFile(new URL('../db/migrations/005_member_relationship_type.sql', import.meta.url), 'utf8');
const api = await readFile(new URL('../index.js', import.meta.url), 'utf8');
const ui = await readFile(new URL('../../src/App.tsx', import.meta.url), 'utf8');

assert.match(migration, /ADD COLUMN member_type VARCHAR\(20\) NOT NULL DEFAULT 'student'/);
assert.match(migration, /CHECK \(member_type IN \('student', 'trainer', 'both'\)\)/);
assert.match(api, /memberType: z\.enum\(\['student', 'trainer', 'both'\]\)/);
assert.match(api, /data\.memberType/);
assert.match(api, /SELECT id, member_no, first_name, last_name, email, phone, member_type/);
assert.match(ui, /name="memberType" required/);
assert.match(ui, /value="student"/);
assert.match(ui, /value="trainer"/);
assert.match(ui, /value="both"/);
console.log('PASS: member relationship type is required and connected across migration, API and UI.');
