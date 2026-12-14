// stands in for the ops team's chat or email, prints every notification
require("http").createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    try {
      for (const a of JSON.parse(body).alerts) {
        console.log(`${new Date().toISOString()} [${a.status.toUpperCase()}] ${a.labels.alertname} (${a.labels.severity}): ${a.annotations.summary}`);
      }
    } catch {
      res.statusCode = 400;
    }
    res.end();
  });
}).listen(8080, () => console.log("waiting for alerts"));
