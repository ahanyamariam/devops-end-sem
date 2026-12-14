const $ = (id) => document.getElementById(id);

function show(data) {
  $("title").textContent = data.title;
  $("cats").textContent = data.cats;
  $("dogs").textContent = data.dogs;
  $("info").textContent = `version ${data.version} | ${data.env} | served by ${data.host}`;
}

async function call(url, method = "GET") {
  const res = await fetch(url, { method });
  if (res.ok) show(await res.json());
  else $("info").textContent = "app is not available right now";
}

document.querySelectorAll("button").forEach((b) => {
  b.onclick = () => call(`/api/votes/${b.dataset.animal}`, "POST");
});

call("/api/votes");
