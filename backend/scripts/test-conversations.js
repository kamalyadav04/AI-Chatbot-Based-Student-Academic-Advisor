/**
 * Conversational accuracy testing: predefined queries vs expected intents.
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { detectIntentByKeywords } from '../src/services/ai/intentService.js';
import { dialogflowAdapter } from '../src/services/lowcode/dialogflowAdapter.js';
import TestLog from '../src/models/TestLog.js';

dotenv.config();

const TEST_CASES = [
  { query: 'What courses should I take for machine learning?', expected: 'course_query' },
  { query: 'Recommend classes based on my programming skills', expected: 'course_query' },
  { query: 'What is the GPA probation policy?', expected: 'policy_query' },
  { query: 'When is the course withdrawal deadline?', expected: 'policy_query' },
  { query: 'I want to book an appointment with an advisor', expected: 'booking' },
  { query: 'Show me available advising slots', expected: 'booking' },
  { query: 'What is my 4-year degree plan for computer science?', expected: 'academic_plan' },
  { query: 'Help me plan my semesters for graduation', expected: 'academic_plan' },
  { query: 'Thank you, this was very helpful!', expected: 'feedback' },
  { query: 'Hello, I need some help', expected: 'general' },
];

async function runTests() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/academic-advising';
  await mongoose.connect(uri);

  let passed = 0;
  let failed = 0;
  const mismatches = [];

  console.log('\n=== Conversational Accuracy Tests ===\n');

  for (const test of TEST_CASES) {
    const keywordIntent = detectIntentByKeywords(test.query);
    const { intent: detected } = await dialogflowAdapter.classifyIntent(test.query);
    const isPass = detected === test.expected;

    await TestLog.create({
      query: test.query,
      expectedIntent: test.expected,
      detectedIntent: detected,
      passed: isPass,
    });

    if (isPass) {
      passed++;
      console.log(`✓ PASS: "${test.query.slice(0, 50)}..." → ${detected}`);
    } else {
      failed++;
      mismatches.push({ query: test.query, expected: test.expected, detected, keywordIntent });
      console.log(`✗ FAIL: "${test.query.slice(0, 50)}..."`);
      console.log(`  Expected: ${test.expected}, Got: ${detected} (keyword: ${keywordIntent})`);
    }
  }

  console.log(`\n--- Results: ${passed}/${TEST_CASES.length} passed, ${failed} failed ---\n`);

  if (mismatches.length) {
    console.log('Mismatches logged to TestLog collection in MongoDB.');
  }

  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
