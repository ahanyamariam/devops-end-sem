const { MongoClient } = require("mongodb");

const { DB_HOST, DB_USER, DB_PASSWORD, DB_NAME = "catsdogs" } = process.env;

// without DB_HOST the app keeps votes in memory, used for the tests
function memoryStore() {
  const votes = [];
  return {
    add: async (animal) => votes.push({ animal, at: new Date() }),
    count: async (animal) => votes.filter((v) => v.animal === animal).length,
    ping: async () => true,
  };
}

function connect() {
  const auth = DB_USER ? `${encodeURIComponent(DB_USER)}:${encodeURIComponent(DB_PASSWORD)}@` : "";
  return new MongoClient(`mongodb://${auth}${DB_HOST}:27017/?authSource=admin`, {
    serverSelectionTimeoutMS: 2000,
  });
}

function mongoStore() {
  const client = connect();
  const votes = client.db(DB_NAME).collection("votes");
  return {
    add: (animal) => votes.insertOne({ animal, at: new Date() }),
    count: (animal) => votes.countDocuments({ animal }),
    ping: () => client.db("admin").command({ ping: 1 }),
  };
}

module.exports = {
  connect,
  DB_NAME,
  createStore: () => (DB_HOST ? mongoStore() : memoryStore()),
};
