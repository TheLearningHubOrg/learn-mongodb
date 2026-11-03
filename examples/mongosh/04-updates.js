// Stage 2: update operators, array updates, pipeline updates and bulkWrite.
load('lib/assert.js');

db = db.getSiblingDB('learn_04_updates');
db.dropDatabase();

db.users.insertOne({
  _id: 1,
  name: 'Alex',
  roles: ['dev'],
  logins: [],
  stats: { visits: 10, bestMs: 120, peak: 40 },
  scores: [
    { course: 'db101', score: 62 },
    { course: 'db201', score: 88 },
    { course: 'db301', score: 55 }
  ],
  legacyName: 'alex_m'
});

// Scalar operators in a single atomic update.
db.users.updateOne(
  { _id: 1 },
  {
    $inc: { 'stats.visits': 1 },
    $min: { 'stats.bestMs': 95 }, // only lowers the value
    $max: { 'stats.peak': 30 }, // 30 < 40, so nothing changes
    $currentDate: { updatedAt: true },
    $rename: { legacyName: 'handle' }
  }
);
let u = db.users.findOne({ _id: 1 });
assertEq([u.stats.visits, u.stats.bestMs, u.stats.peak], [11, 95, 40], '$inc, $min and $max');
assertEq([u.handle, u.legacyName], ['alex_m', undefined], '$rename moved the field');
assertTrue(u.updatedAt instanceof Date, '$currentDate wrote a server timestamp');

// Two operators on the same path in one update is an error.
assertThrows(
  () => db.users.updateOne({ _id: 1 }, { $set: { 'stats.visits': 0 }, $inc: { 'stats.visits': 1 } }),
  40,
  'conflicting operators on one path are rejected (code 40)'
);

// Arrays: $addToSet ignores duplicates, $push with $each/$slice keeps a bounded list.
db.users.updateOne({ _id: 1 }, { $addToSet: { roles: { $each: ['dev', 'admin'] } } });
for (let i = 1; i <= 5; i++) {
  db.users.updateOne({ _id: 1 }, { $push: { logins: { $each: [i], $slice: -3 } } });
}
u = db.users.findOne({ _id: 1 });
assertEq(u.roles, ['dev', 'admin'], '$addToSet with $each added only the new value');
assertEq(u.logins, [3, 4, 5], '$push with $slice: -3 keeps the newest three');

// $pull removes every element matching a condition; $pop removes from an end.
db.users.updateOne({ _id: 1 }, { $pull: { logins: { $lt: 4 } } });
db.users.updateOne({ _id: 1 }, { $pop: { roles: -1 } });
u = db.users.findOne({ _id: 1 });
assertEq([u.logins, u.roles], [[4, 5], ['admin']], '$pull by condition and $pop from the front');

// Positional operators.
db.users.updateOne({ _id: 1, 'scores.course': 'db201' }, { $set: { 'scores.$.passed': true } });
db.users.updateOne({ _id: 1 }, { $inc: { 'scores.$[].score': 1 } });
db.users.updateOne(
  { _id: 1 },
  { $set: { 'scores.$[low].retake': true } },
  { arrayFilters: [{ 'low.score': { $lt: 70 } }] }
);
u = db.users.findOne({ _id: 1 });
assertEq(
  u.scores,
  [
    { course: 'db101', score: 63, retake: true },
    { course: 'db201', score: 89, passed: true },
    { course: 'db301', score: 56, retake: true }
  ],
  '$ updates the first match, $[] all elements, $[id] the filtered ones'
);

// Update with an aggregation pipeline: compute a field from other fields.
db.items.insertMany([
  { _id: 'a', price: 10, qty: 3 },
  { _id: 'b', price: 4.5, qty: 2 }
]);
db.items.updateMany({}, [{ $set: { total: { $multiply: ['$price', '$qty'] } } }]);
assertEq(db.items.find({}, { _id: 0, total: 1 }).sort({ _id: 1 }).toArray(), [{ total: 30 }, { total: 9 }], 'pipeline update reads other fields');

// bulkWrite sends many operations in one round trip.
const bulk = db.items.bulkWrite(
  [
    { insertOne: { document: { _id: 'c', price: 1, qty: 1 } } },
    { updateOne: { filter: { _id: 'a' }, update: { $inc: { qty: 1 } } } },
    { deleteOne: { filter: { _id: 'b' } } },
    { updateOne: { filter: { _id: 'z' }, update: { $set: { price: 7 } }, upsert: true } }
  ],
  { ordered: true }
);
assertEq([bulk.insertedCount, bulk.modifiedCount, bulk.deletedCount, bulk.upsertedCount], [1, 1, 1, 1], 'bulkWrite counts each kind of operation');

print('04-updates: all assertions passed');
