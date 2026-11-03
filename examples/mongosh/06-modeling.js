// Stage 2: embedding vs referencing, and the patterns that follow from them.
load('lib/assert.js');

db = db.getSiblingDB('learn_06_modeling');
db.dropDatabase();

// Embed: an order owns its line items and shipping address. One read, one atomic write.
db.orders.insertOne({
  _id: 'o-1001',
  customerId: 'c-1',
  placedAt: ISODate('2026-05-01T10:00:00Z'),
  status: 'PAID',
  shipTo: { line1: '1 Main St', city: 'Austin', country: 'US' },
  lines: [
    { sku: 'KB-001', qty: 1, unitPrice: Decimal128('119.99') },
    { sku: 'MS-001', qty: 2, unitPrice: Decimal128('39.50') }
  ]
});

// Changing a line and the order status together is a single-document write: atomic, no transaction.
db.orders.updateOne(
  { _id: 'o-1001', 'lines.sku': 'MS-001' },
  { $set: { 'lines.$.qty': 1, status: 'AMENDED' } }
);
const order = db.orders.findOne({ _id: 'o-1001' });
assertEq([order.status, order.lines[1].qty], ['AMENDED', 1], 'embedded line and parent status changed in one write');

// Reference: customers are shared by many orders and change on their own schedule.
db.customers.insertOne({ _id: 'c-1', name: 'Acme', email: 'ops@acme.test' });
db.orders.insertOne({ _id: 'o-1002', customerId: 'c-1', placedAt: ISODate('2026-05-03T12:00:00Z'), status: 'PAID', lines: [] });

const joined = db.customers
  .aggregate([
    { $match: { _id: 'c-1' } },
    { $lookup: { from: 'orders', localField: '_id', foreignField: 'customerId', as: 'orders' } },
    { $project: { name: 1, orderCount: { $size: '$orders' } } }
  ])
  .toArray()[0];
assertEq(joined.orderCount, 2, '$lookup joins the referenced orders');

// Extended reference: copy the few fields you display, keep the id for the rest.
db.orders.updateMany({ customerId: 'c-1' }, { $set: { customer: { _id: 'c-1', name: 'Acme' } } });
assertEq(db.orders.countDocuments({ 'customer.name': 'Acme' }), 2, 'orders carry a copy of the customer name');

// Subset pattern: keep the newest N reviews on the product, the full history elsewhere.
db.products.insertOne({ _id: 'KB-001', title: 'Keyboard', recentReviews: [], reviewCount: 0 });
for (let i = 1; i <= 15; i++) {
  const review = { _id: `r-${i}`, productId: 'KB-001', stars: (i % 5) + 1, at: new Date(Date.UTC(2026, 0, i)) };
  db.reviews.insertOne(review);
  db.products.updateOne(
    { _id: 'KB-001' },
    {
      $push: { recentReviews: { $each: [review], $sort: { at: -1 }, $slice: 10 } },
      $inc: { reviewCount: 1 }
    }
  );
}
const product = db.products.findOne({ _id: 'KB-001' });
assertEq([product.recentReviews.length, product.reviewCount, product.recentReviews[0]._id], [10, 15, 'r-15'], 'subset keeps 10 newest, counts all 15');

// Bucket pattern: one document per sensor per hour instead of one per reading.
for (let minute = 0; minute < 120; minute++) {
  const at = new Date(Date.UTC(2026, 4, 1, 8, minute));
  const hour = new Date(Date.UTC(2026, 4, 1, 8 + Math.floor(minute / 60)));
  db.readings.updateOne(
    { sensorId: 'T-1', hour, count: { $lt: 60 } },
    { $push: { samples: { at, c: 20 + (minute % 7) } }, $inc: { count: 1 }, $max: { maxC: 20 + (minute % 7) } },
    { upsert: true }
  );
}
assertEq(db.readings.countDocuments({ sensorId: 'T-1' }), 2, '120 readings fit in two hourly buckets');

// Schema versioning: old and new shapes live side by side; readers handle both.
db.contacts.insertMany([
  { _id: 1, name: 'Old Shape', phone: '+1-555-0100' },
  { _id: 2, schemaVersion: 2, name: 'New Shape', phones: [{ kind: 'work', number: '+1-555-0200' }] }
]);
const normalized = db.contacts
  .aggregate([
    {
      $project: {
        name: 1,
        phones: {
          $cond: [{ $gte: [{ $ifNull: ['$schemaVersion', 1] }, 2] }, '$phones', [{ kind: 'main', number: '$phone' }]]
        }
      }
    },
    { $sort: { _id: 1 } }
  ])
  .toArray();
assertEq(normalized.map((c) => c.phones.length), [1, 1], 'a read-time adapter normalizes v1 and v2');

print('06-modeling: all assertions passed');
