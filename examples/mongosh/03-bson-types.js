// Stage 1: BSON types and the surprises they cause.
load('lib/assert.js');

db = db.getSiblingDB('learn_03_bson');
db.dropDatabase();

db.samples.insertOne({
  _id: 'types',
  small: 5, // a JS integer that fits in 32 bits is sent as int32
  fraction: 5.5, // double
  big: Long('9007199254740993'), // int64, beyond the 2^53 safe range of a double
  money: Decimal128('19.99'), // decimal128, exact base-10
  created: new Date('2026-01-15T09:30:00Z'), // BSON date (int64 ms since epoch)
  createdText: Date(), // pitfall: Date() without "new" returns a string
  key: UUID('3b241101-e2bb-4255-8caf-4136c566a962'), // binary subtype 4
  flags: [true, false]
});

const types = db.samples
  .aggregate([
    { $match: { _id: 'types' } },
    {
      $project: {
        _id: 0,
        small: { $type: '$small' },
        fraction: { $type: '$fraction' },
        big: { $type: '$big' },
        money: { $type: '$money' },
        created: { $type: '$created' },
        createdText: { $type: '$createdText' },
        key: { $type: '$key' },
        flags: { $type: '$flags' }
      }
    }
  ])
  .toArray()[0];

assertEq(
  types,
  { small: 'int', fraction: 'double', big: 'long', money: 'decimal', created: 'date',
    createdText: 'string', key: 'binData', flags: 'array' },
  'server-side $type of each field'
);

// Doubles cannot represent 0.1 exactly; Decimal128 can.
db.money.insertMany([
  { _id: 'double', a: 0.1, b: 0.2 },
  { _id: 'decimal', a: Decimal128('0.1'), b: Decimal128('0.2') }
]);
const sums = db.money.aggregate([{ $project: { total: { $add: ['$a', '$b'] } } }, { $sort: { _id: 1 } }]).toArray();
assertEq(sums[0].total.toString(), '0.3', 'decimal128: 0.1 + 0.2 is exactly 0.3');
assertEq(sums[1].total, 0.30000000000000004, 'double: 0.1 + 0.2 is not 0.3');

// Numeric types compare by value across int, long, double and decimal.
assertEq(db.samples.countDocuments({ small: 5.0 }), 1, 'int32 5 equals double 5.0 in a query');

// Type bracketing: a numeric range never matches strings.
db.mixed.insertMany([{ v: 10 }, { v: '20' }, { v: 30 }]);
assertEq(db.mixed.countDocuments({ v: { $gt: 5 } }), 2, '$gt on a number ignores string values');

// Field order is part of subdocument equality.
db.order.insertOne({ dims: { w: 10, h: 20 } });
assertEq(db.order.countDocuments({ dims: { w: 10, h: 20 } }), 1, 'same order matches');
assertEq(db.order.countDocuments({ dims: { h: 20, w: 10 } }), 0, 'different order does not');

// Dates: range queries need real dates, not strings.
assertEq(db.samples.countDocuments({ created: { $gte: ISODate('2026-01-01') } }), 1, 'date range on a BSON date');
assertEq(db.samples.countDocuments({ createdText: { $gte: ISODate('2026-01-01') } }), 0, 'a date string never matches a date range');

print('03-bson-types: all assertions passed');
