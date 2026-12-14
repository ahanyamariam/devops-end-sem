const $ = (id) => document.getElementById(id);

function show(data) {
  $("title").textContent = data.title;
  $("cats").textContent = data.cats;
  $("dogs").textContent = data.dogs;
  const total = data.cats + data.dogs;
  const cats = total ? Math.round((data.cats / total) * 100) : 50;
  $("fill").style.width = `${cats}%`;
  $("percent").textContent = `Cats ${cats}% | Dogs ${100 - cats}%`;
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
