// Stage 1: query operators, projections, sorting and pagination.
load('lib/assert.js');

db = db.getSiblingDB('learn_02_queries');
db.dropDatabase();

db.users.insertMany([
  { _id: 1, name: 'Alex', dept: 'Engineering', age: 32, salary: 135000, tags: ['mongodb', 'typescript'],
    address: { city: 'Seattle', zip: '98101' }, certs: [{ name: 'DBA', year: 2021 }, { name: 'DEV', year: 2024 }] },
  { _id: 2, name: 'Sarah', dept: 'Engineering', age: 29, salary: 142000, tags: ['go', 'mongodb', 'kafka'],
    address: { city: 'Austin', zip: '78701' }, certs: [{ name: 'DBA', year: 2024 }], phone: null },
  { _id: 3, name: 'Marcus', dept: 'Data', age: 41, salary: 165000, tags: ['spark'],
    address: { city: 'Seattle', zip: '98109' }, certs: [], phone: '+1-555-0100' },
  { _id: 4, name: 'Elena', dept: 'DevOps', age: 26, salary: 118000, tags: ['kubernetes', 'docker'],
    address: { city: 'Boston', zip: '02110' }, certs: [{ name: 'CKA', year: 2023 }] },
  { _id: 5, name: 'Devon', dept: 'Engineering', age: 36, salary: 152000, tags: ['mongodb', 'node'],
    address: { city: 'Austin', zip: '78702' }, certs: [{ name: 'DEV', year: 2022 }] }
]);

const ids = (cursor) => cursor.toArray().map((d) => d._id);

// Comparison: two operators on one field are ANDed.
assertEq(ids(db.users.find({ salary: { $gte: 130000, $lte: 160000 } }).sort({ _id: 1 })), [1, 2, 5], '$gte and $lte on one field');

// Duplicate keys in a JS object literal: the last one silently wins.
const sloppy = { age: { $gt: 30 } };
sloppy.age = { $lt: 40 }; // what { age: {$gt: 30}, age: {$lt: 40} } really sends
assertEq(db.users.countDocuments(sloppy), 4, 'a repeated key keeps only the last condition');
assertEq(db.users.countDocuments({ age: { $gt: 30, $lt: 40 } }), 2, 'put both operators in one object instead');

// $in, $nin and $or.
assertEq(db.users.countDocuments({ dept: { $in: ['Data', 'DevOps'] } }), 2, '$in matches any listed value');
assertEq(db.users.countDocuments({ $or: [{ age: { $lt: 27 } }, { salary: { $gt: 160000 } }] }), 2, '$or of two predicates');

// Nested fields: dot notation vs whole-subdocument equality.
assertEq(db.users.countDocuments({ 'address.city': 'Seattle' }), 2, 'dot notation reaches into a subdocument');
assertEq(db.users.countDocuments({ address: { city: 'Seattle' } }), 0, 'subdocument equality needs every field, in order');

// Arrays: a scalar filter matches any element.
assertEq(db.users.countDocuments({ tags: 'mongodb' }), 3, 'scalar filter on an array matches an element');
assertEq(db.users.countDocuments({ tags: { $all: ['mongodb', 'go'] } }), 1, '$all needs every value');
assertEq(db.users.countDocuments({ tags: { $size: 3 } }), 1, '$size matches an exact length');

// Without $elemMatch, conditions on an array of subdocuments may match different elements.
assertEq(db.users.countDocuments({ 'certs.name': 'DBA', 'certs.year': 2024 }), 2, 'conditions spread across elements');
assertEq(db.users.countDocuments({ certs: { $elemMatch: { name: 'DBA', year: 2024 } } }), 1, '$elemMatch pins both to one element');

// null matches both "field is null" and "field is missing".
assertEq(db.users.countDocuments({ phone: null }), 4, 'null matches null and missing');
assertEq(db.users.countDocuments({ phone: { $exists: true } }), 2, '$exists only checks presence');
assertEq(db.users.countDocuments({ phone: { $type: 'null' } }), 1, '$type: "null" matches only an explicit null');

// $regex: anchor it with ^ so an index can be used.
assertEq(db.users.countDocuments({ name: { $regex: '^D' } }), 1, 'anchored prefix regex');

// $expr compares two fields of the same document.
db.users.updateMany({}, [{ $set: { budget: { $multiply: ['$age', 4100] } } }]);
assertEq(ids(db.users.find({ $expr: { $gt: ['$salary', '$budget'] } }).sort({ _id: 1 })), [1, 2, 4, 5], '$expr compares fields');

// Projection: include fields; _id comes back unless you exclude it.
const projected = db.users.findOne({ _id: 1 }, { name: 1, 'address.city': 1, _id: 0 });
assertEq(projected, { name: 'Alex', address: { city: 'Seattle' } }, 'inclusion projection with a nested path');

// Sort, then skip/limit (offset pagination).
const page2 = db.users.find({}, { name: 1 }).sort({ salary: -1 }).skip(2).limit(2).toArray();
assertEq(page2.map((d) => d.name), ['Sarah', 'Alex'], 'skip/limit returns page 2');

// Keyset pagination: remember the last sort key instead of counting skipped rows.
const first = db.users.find({}).sort({ salary: -1, _id: 1 }).limit(2).toArray();
const last = first[first.length - 1];
const next = db.users
  .find({ $or: [{ salary: { $lt: last.salary } }, { salary: last.salary, _id: { $gt: last._id } }] })
  .sort({ salary: -1, _id: 1 })
  .limit(2)
  .toArray();
assertEq(next.map((d) => d.name), page2.map((d) => d.name), 'keyset page 2 equals offset page 2');

print('02-queries: all assertions passed');
