// one-time task: add some starting votes, a few of them old
const { connect, DB_NAME } = require("../db");

async function main() {
  const client = connect();
  const votes = client.db(DB_NAME).collection("votes");
  const old = new Date(Date.now() - 40 * 24 * 60 * 60 * 1000);
  const docs = [];
  for (let i = 0; i < 12; i++) docs.push({ animal: "cats", at: new Date() });
  for (let i = 0; i < 9; i++) docs.push({ animal: "dogs", at: new Date() });
  for (let i = 0; i < 5; i++) docs.push({ animal: "dogs", at: old });
  await votes.createIndex({ at: 1 });
  const { insertedCount } = await votes.insertMany(docs);
  console.log(`seeded ${insertedCount} votes`);
  await client.close();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
