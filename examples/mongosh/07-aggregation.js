// Stage 3: the aggregation pipeline, stage by stage.
load('lib/assert.js');

db = db.getSiblingDB('learn_07_aggregation');
db.dropDatabase();

db.customers.insertMany([
  { _id: 'c1', name: 'Acme', region: 'NA' },
  { _id: 'c2', name: 'Globex', region: 'EU' },
  { _id: 'c3', name: 'Initech', region: 'NA' }
]);
db.orders.insertMany([
  { _id: 1, customerId: 'c1', status: 'COMPLETED', at: ISODate('2026-01-05'), total: 120, cost: 80,
    items: [{ sku: 'KB', qty: 1, price: 120 }] },
  { _id: 2, customerId: 'c1', status: 'COMPLETED', at: ISODate('2026-01-20'), total: 200, cost: 150,
    items: [{ sku: 'MS', qty: 4, price: 50 }] },
  { _id: 3, customerId: 'c2', status: 'COMPLETED', at: ISODate('2026-02-02'), total: 450, cost: 300,
    items: [{ sku: 'MN', qty: 1, price: 400 }, { sku: 'MS', qty: 1, price: 50 }] },
  { _id: 4, customerId: 'c2', status: 'CANCELLED', at: ISODate('2026-02-10'), total: 90, cost: 60,
    items: [{ sku: 'HS', qty: 1, price: 90 }] },
  { _id: 5, customerId: 'c3', status: 'COMPLETED', at: ISODate('2026-02-15'), total: 60, cost: 20,
    items: [{ sku: 'MS', qty: 1, price: 50 }, { sku: 'PAD', qty: 1, price: 10 }] }
]);

// $match -> $group -> $sort: revenue per customer for completed orders.
const revenue = db.orders
  .aggregate([
    { $match: { status: 'COMPLETED' } },
    { $group: { _id: '$customerId', revenue: { $sum: '$total' }, orders: { $sum: 1 }, avg: { $avg: '$total' } } },
    { $sort: { revenue: -1 } }
  ])
  .toArray();
assertEq(revenue, [
  { _id: 'c2', revenue: 450, orders: 1, avg: 450 },
  { _id: 'c1', revenue: 320, orders: 2, avg: 160 },
  { _id: 'c3', revenue: 60, orders: 1, avg: 60 }
], '$group computes revenue, count and average per key');

// $project with expressions: margin as a percentage, rounded.
const margins = db.orders
  .aggregate([
    { $match: { _id: { $in: [1, 3] } } },
    { $project: { margin: { $round: [{ $multiply: [{ $divide: [{ $subtract: ['$total', '$cost'] }, '$total'] }, 100] }, 1] } } },
    { $sort: { _id: 1 } }
  ])
  .toArray();
assertEq(margins, [{ _id: 1, margin: 33.3 }, { _id: 3, margin: 33.3 }], '$project computes derived fields');

// $unwind turns one order with N items into N documents.
const units = db.orders
  .aggregate([
    { $match: { status: 'COMPLETED' } },
    { $unwind: '$items' },
    { $group: { _id: '$items.sku', units: { $sum: '$items.qty' } } },
    { $sort: { units: -1, _id: 1 } },
    { $limit: 2 }
  ])
  .toArray();
assertEq(units, [{ _id: 'MS', units: 6 }, { _id: 'KB', units: 1 }], '$unwind + $group counts units per SKU');

// $lookup (equality form) joins customers, then group by their region.
const byRegion = db.orders
  .aggregate([
    { $match: { status: 'COMPLETED' } },
    { $lookup: { from: 'customers', localField: 'customerId', foreignField: '_id', as: 'customer' } },
    { $unwind: '$customer' },
    { $group: { _id: '$customer.region', revenue: { $sum: '$total' } } },
    { $sort: { _id: 1 } }
  ])
  .toArray();
assertEq(byRegion, [{ _id: 'EU', revenue: 450 }, { _id: 'NA', revenue: 380 }], '$lookup then $group by a joined field');

// $lookup with a sub-pipeline: only each customer's orders above 100.
const bigOrders = db.customers
  .aggregate([
    {
      $lookup: {
        from: 'orders',
        let: { cid: '$_id' },
        pipeline: [
          { $match: { $expr: { $and: [{ $eq: ['$customerId', '$$cid'] }, { $gt: ['$total', 100] }] } } },
          { $project: { _id: 1 } }
        ],
        as: 'big'
      }
    },
    { $project: { big: '$big._id' } },
    { $sort: { _id: 1 } }
  ])
  .toArray();
assertEq(bigOrders, [{ _id: 'c1', big: [1, 2] }, { _id: 'c2', big: [3] }, { _id: 'c3', big: [] }], 'correlated $lookup with let and $expr');

// $facet: several pipelines over the same input in one round trip.
const facets = db.orders
  .aggregate([
    { $match: { status: 'COMPLETED' } },
    {
      $facet: {
        total: [{ $count: 'n' }],
        page: [{ $sort: { at: -1 } }, { $limit: 2 }, { $project: { _id: 1 } }],
        priceBands: [
          { $bucket: { groupBy: '$total', boundaries: [0, 100, 250, 1000], default: 'other', output: { n: { $sum: 1 } } } }
        ]
      }
    }
  ])
  .toArray()[0];
assertEq(facets.total, [{ n: 4 }], '$facet: total count');
assertEq(facets.page, [{ _id: 5 }, { _id: 3 }], '$facet: newest page');
assertEq(facets.priceBands, [{ _id: 0, n: 1 }, { _id: 100, n: 2 }, { _id: 250, n: 1 }], '$facet: $bucket histogram');

// $setWindowFields: a running total per customer, ordered by date.
const running = db.orders
  .aggregate([
    { $match: { customerId: 'c1' } },
    {
      $setWindowFields: {
        partitionBy: '$customerId',
        sortBy: { at: 1 },
        output: { runningTotal: { $sum: '$total', window: { documents: ['unbounded', 'current'] } } }
      }
    },
    { $project: { runningTotal: 1 } }
  ])
  .toArray();
assertEq(running.map((d) => d.runningTotal), [120, 320], '$setWindowFields running total');

// $merge: write results into a summary collection. Running it twice is safe.
const monthly = [
  { $match: { status: 'COMPLETED' } },
  { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$at' } }, revenue: { $sum: '$total' } } },
  { $merge: { into: 'monthly_revenue', on: '_id', whenMatched: 'replace', whenNotMatched: 'insert' } }
];
db.orders.aggregate(monthly);
db.orders.aggregate(monthly);
assertEq(
  db.monthly_revenue.find().sort({ _id: 1 }).toArray(),
  [{ _id: '2026-01', revenue: 320 }, { _id: '2026-02', revenue: 510 }],
  '$merge is idempotent with whenMatched: replace'
);

print('07-aggregation: all assertions passed');
