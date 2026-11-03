// Stage 3: indexes, the ESR rule and reading explain() output.
load('lib/assert.js');

db = db.getSiblingDB('learn_08_indexes');
db.dropDatabase();

// 5,000 synthetic employees, deterministic so the numbers below never change.
const depts = ['Engineering', 'Data', 'DevOps', 'Sales', 'Support'];
const docs = [];
for (let i = 0; i < 5000; i++) {
  docs.push({
    _id: i,
    dept: depts[i % 5],
    age: 20 + (i % 45),
    salary: 50000 + ((i * 7919) % 150000),
    active: i % 10 !== 0,
    tags: i % 3 === 0 ? ['mongodb', 'go'] : ['sql'],
    email: `user${i}@corp.test`
  });
}
db.people.insertMany(docs);

const filter = { dept: 'Engineering', age: { $gte: 30 } };
const sort = { salary: -1 };
const run = () => db.people.find(filter).sort(sort).explain('executionStats');

// 1. No index: a collection scan plus an in-memory sort.
let plan = run();
assertTrue(planStages(plan).includes('COLLSCAN'), 'no index: COLLSCAN');
assertTrue(planStages(plan).includes('SORT'), 'no index: blocking SORT stage');
assertEq(plan.executionStats.totalDocsExamined, 5000, 'no index: every document examined');
const matches = plan.executionStats.nReturned;

// 2. Equality, Range, Sort order: the range breaks the sort order, SORT remains.
db.people.createIndex({ dept: 1, age: 1, salary: -1 }, { name: 'e_r_s' });
plan = db.people.find(filter).sort(sort).hint('e_r_s').explain('executionStats');
assertTrue(planStages(plan).includes('IXSCAN'), 'E-R-S: uses the index');
assertTrue(planStages(plan).includes('SORT'), 'E-R-S: still needs an in-memory SORT');

// 3. Equality, Sort, Range: index order provides the sort, no SORT stage.
db.people.createIndex({ dept: 1, salary: -1, age: 1 }, { name: 'e_s_r' });
plan = db.people.find(filter).sort(sort).hint('e_s_r').explain('executionStats');
assertTrue(!planStages(plan).includes('SORT'), 'E-S-R: no SORT stage');
assertEq(plan.executionStats.nReturned, matches, 'E-S-R: same result count');
assertEq(plan.executionStats.totalDocsExamined, matches, 'E-S-R: examines only the documents it returns');

// 4. Covered query: everything the query needs is in the index, so no FETCH.
plan = db.people
  .find(filter, { _id: 0, dept: 1, salary: 1, age: 1 })
  .sort(sort)
  .hint('e_s_r')
  .explain('executionStats');
assertEq(plan.executionStats.totalDocsExamined, 0, 'covered query: zero documents fetched');
assertTrue(!planStages(plan).includes('FETCH'), 'covered query: no FETCH stage');

// 5. Multikey index: one key per array element.
db.people.createIndex({ tags: 1 });
plan = db.people.find({ tags: 'mongodb' }).explain('executionStats');
const ixscan = JSON.stringify(plan.queryPlanner.winningPlan);
assertTrue(ixscan.includes('"isMultiKey":true'), 'index on an array field is multikey');
assertEq(plan.executionStats.nReturned, 1667, 'multikey index finds every document holding the tag');

// 6. Partial index: smaller, but only used when the query implies its filter.
db.people.createIndex({ email: 1 }, { name: 'email_active', partialFilterExpression: { active: true } });
plan = db.people.find({ email: 'user1@corp.test', active: true }).explain();
assertTrue(JSON.stringify(plan.queryPlanner.winningPlan).includes('email_active'), 'partial index used when the filter matches');
plan = db.people.find({ email: 'user1@corp.test' }).explain();
assertTrue(!JSON.stringify(plan.queryPlanner.winningPlan).includes('email_active'), 'partial index skipped when the filter is missing');

// 7. TTL index: a background task deletes documents once the date is older than the TTL.
db.sessions.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 });
const ttl = db.sessions.getIndexes().find((ix) => ix.expireAfterSeconds !== undefined);
assertEq(ttl.expireAfterSeconds, 3600, 'TTL index records expireAfterSeconds');

// 8. Index sizes and usage counters.
db.people.createIndex({ email: 1 }, { name: 'email_all' });
const sizes = db.people.stats().indexSizes;
assertTrue(sizes.email_active < sizes.email_all, 'the partial index (90% of docs) is smaller than the full one');
const usage = db.people.aggregate([{ $indexStats: {} }]).toArray().map((s) => s.name);
assertTrue(usage.includes('e_s_r'), '$indexStats lists each index with its access counters');

print('08-indexes: all assertions passed');
