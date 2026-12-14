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
  let client;

  // a client whose first connection failed cannot be reused, so drop it and try again next time
  async function db() {
    client ||= connect().connect();
    try {
      return (await client).db(DB_NAME);
    } catch (err) {
      client = undefined;
      throw err;
    }
  }

  const votes = async () => (await db()).collection("votes");
  return {
    add: async (animal) => (await votes()).insertOne({ animal, at: new Date() }),
    count: async (animal) => (await votes()).countDocuments({ animal }),
    ping: async () => (await db()).command({ ping: 1 }),
  };
}

module.exports = {
  connect,
  DB_NAME,
  createStore: () => (DB_HOST ? mongoStore() : memoryStore()),
};
