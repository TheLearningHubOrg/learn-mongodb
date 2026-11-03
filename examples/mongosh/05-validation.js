// Stage 2: schema validation with $jsonSchema and uniqueness with indexes.
load('lib/assert.js');

db = db.getSiblingDB('learn_05_validation');
db.dropDatabase();

db.createCollection('customers', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'name', 'tier'],
      additionalProperties: true,
      properties: {
        email: { bsonType: 'string', pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$' },
        name: { bsonType: 'string', minLength: 1 },
        tier: { enum: ['free', 'pro', 'enterprise'] },
        seats: { bsonType: 'int', minimum: 1 },
        address: {
          bsonType: 'object',
          required: ['country'],
          properties: { country: { bsonType: 'string', minLength: 2, maxLength: 2 } }
        }
      }
    }
  },
  validationLevel: 'strict',
  validationAction: 'error'
});

db.customers.insertOne({ email: 'ops@acme.test', name: 'Acme', tier: 'pro', seats: 5, address: { country: 'US' } });
assertEq(db.customers.countDocuments(), 1, 'a valid document is accepted');

// Code 121 = DocumentValidationFailed. The error carries the failing rule.
const err = assertThrows(
  () => db.customers.insertOne({ email: 'not-an-email', name: 'Bad', tier: 'gold' }),
  121,
  'an invalid document is rejected with code 121'
);
assertTrue(EJSON.stringify(err.errInfo).includes('tier'), 'errInfo names the failing property');

// seats must be an int: 2.5 is a double.
assertThrows(
  () => db.customers.insertOne({ email: 'a@b.co', name: 'Frac', tier: 'free', seats: 2.5 }),
  121,
  'bsonType: "int" rejects a double'
);

// Updates are validated too.
assertThrows(
  () => db.customers.updateOne({ name: 'Acme' }, { $set: { tier: 'platinum' } }),
  121,
  'an update that breaks the schema is rejected'
);

// Uniqueness is an index, not a schema rule. Duplicate key = code 11000.
db.customers.createIndex({ email: 1 }, { unique: true });
assertThrows(
  () => db.customers.insertOne({ email: 'ops@acme.test', name: 'Acme Again', tier: 'free' }),
  11000,
  'a unique index rejects a duplicate email (E11000)'
);

// Case-insensitive uniqueness: give the index a collation with strength 2.
db.handles.createIndex({ handle: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
db.handles.insertOne({ handle: 'Alex' });
assertThrows(() => db.handles.insertOne({ handle: 'ALEX' }), 11000, 'collated unique index ignores case');

// validationAction "warn" logs violations instead of rejecting them,
// which is how you roll a validator out on a collection with old data.
db.runCommand({ collMod: 'customers', validationAction: 'warn' });
db.customers.insertOne({ email: 'legacy@acme.test', name: 'Legacy', tier: 'gold' });
assertEq(db.customers.countDocuments({ tier: 'gold' }), 1, 'warn mode lets a violating document through');

// Find the documents that would fail the current validator.
const schema = db.getCollectionInfos({ name: 'customers' })[0].options.validator;
assertEq(db.customers.countDocuments({ $nor: [schema] }), 1, '$nor with the validator finds the violators');

print('05-validation: all assertions passed');
