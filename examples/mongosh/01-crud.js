// Stage 1: create, read, update and delete with mongosh.
// Run: mongosh --quiet "$MONGODB_URI" 01-crud.js   (from examples/mongosh)
load('lib/assert.js');

db = db.getSiblingDB('learn_01_crud');
db.dropDatabase();

// --- Create ---------------------------------------------------------------
const created = db.products.insertOne({
  sku: 'KB-001',
  title: 'Mechanical Keyboard',
  price: 129.99,
  stock: 50,
  tags: ['hardware', 'peripherals']
});
assertTrue(created.acknowledged, 'insertOne is acknowledged');
assertTrue(typeof created.insertedId.getTimestamp === 'function', 'the client generated an ObjectId');

// The first 4 bytes of an ObjectId are a Unix timestamp in seconds.
const fixedId = ObjectId('65e8b4e72a88437f191b2c4e');
assertEq(fixedId.getTimestamp().toISOString(), '2024-03-06T18:24:39.000Z', 'ObjectId embeds its creation time');

db.products.insertMany([
  { sku: 'MS-001', title: 'Wireless Mouse', price: 39.5, stock: 0, tags: ['hardware'] },
  { sku: 'MN-001', title: '4K Monitor', price: 399, stock: 12, tags: ['hardware', 'display'] }
]);
assertEq(db.products.countDocuments(), 3, 'three products after insertMany');

// Ordered inserts stop at the first error; unordered inserts keep going.
assertThrows(
  () => db.dupes.insertMany([{ _id: 1 }, { _id: 1 }, { _id: 2 }], { ordered: true }),
  /E11000/,
  'ordered insertMany fails on the duplicate _id'
);
assertEq(db.dupes.countDocuments(), 1, 'ordered: nothing after the failing document was written');

db.dupes.deleteMany({});
assertThrows(
  () => db.dupes.insertMany([{ _id: 1 }, { _id: 1 }, { _id: 2 }], { ordered: false }),
  /E11000/,
  'unordered insertMany still reports the duplicate'
);
assertEq(db.dupes.countDocuments(), 2, 'unordered: the document after the failure was written');

// --- Read -----------------------------------------------------------------
const keyboard = db.products.findOne({ sku: 'KB-001' });
assertEq(keyboard.title, 'Mechanical Keyboard', 'findOne by an equality filter');
assertEq(db.products.find({ stock: { $gt: 0 } }).toArray().length, 2, 'find returns a cursor; toArray drains it');

// --- Update ---------------------------------------------------------------
const upd = db.products.updateOne({ sku: 'KB-001' }, { $set: { price: 119.99 }, $inc: { stock: -1 } });
assertEq([upd.matchedCount, upd.modifiedCount], [1, 1], 'updateOne matched and modified one document');

const noop = db.products.updateOne({ sku: 'KB-001' }, { $set: { price: 119.99 } });
assertEq([noop.matchedCount, noop.modifiedCount], [1, 0], 'setting the same value matches but modifies nothing');

// A plain object as the update is rejected: it would replace the document.
assertThrows(
  () => db.products.updateOne({ sku: 'KB-001' }, { price: 1 }),
  /atomic operators/,
  'updateOne refuses an update document without operators'
);

// replaceOne is the explicit way to swap the whole body (the _id stays).
db.products.replaceOne({ sku: 'MS-001' }, { sku: 'MS-001', title: 'Wireless Mouse v2', price: 45 });
assertEq(db.products.findOne({ sku: 'MS-001' }).stock, undefined, 'replaceOne dropped fields not in the replacement');

// Upsert: insert when nothing matches. $setOnInsert only applies on insert.
const up = db.products.updateOne(
  { sku: 'HS-001' },
  { $set: { title: 'Headset', price: 89 }, $setOnInsert: { stock: 5, createdAt: new Date() } },
  { upsert: true }
);
assertTrue(up.upsertedId !== null, 'upsert inserted a new document');

// findOneAndUpdate returns the document itself; ask for the post-update version.
const after = db.products.findOneAndUpdate(
  { sku: 'HS-001', stock: { $gte: 1 } },
  { $inc: { stock: -1 } },
  { returnDocument: 'after' }
);
assertEq(after.stock, 4, 'findOneAndUpdate returned the updated document');

// --- Delete ---------------------------------------------------------------
assertEq(db.products.deleteOne({ sku: 'HS-001' }).deletedCount, 1, 'deleteOne removed one document');
assertEq(db.products.deleteMany({ price: { $gt: 1000 } }).deletedCount, 0, 'deleteMany with no match deletes nothing');

print('01-crud: all assertions passed');
