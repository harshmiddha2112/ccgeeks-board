const $ = (s) => document.querySelector(s),
  escapeText = (s) =>
    String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(
      ">",
      "&gt;",
    );
const pic = (h) => `<img alt="" src="assets/profiles/${h.toLowerCase()}.jpg">`;
const isPick = (r) => r.action === "forwarded";
const mobile = matchMedia("(max-width:735px)"),
  reduce = matchMedia("(prefers-reduced-motion: reduce)");
let creator = "",
  picked = true,
  rows = [],
  archive = [],
  older = false,
  creators = [],
  period = "",
  featured = null;
const scenes = [
  [
    "You follow everyone.",
    "Still missing deals?",
    "A new offer. Five people sharing it. Then a dozen conversations. Somewhere in that timeline is a deal you’d actually use.",
    "2.5%",
    "43%",
    "A reader overwhelmed by repeated offers on X",
  ],
  [
    "A deal goes by.",
    "Did you see it?",
    "By the time you open X, a limited offer can be buried under newer posts.",
    "50%",
    "55%",
    "A reader realizing they missed a time-sensitive alert",
  ],
  [
    "We scan the feed.",
    "You get the picks.",
    "CC Super30 filters out replies, repeats and chatter. Get the picks on Telegram with a link to the creator behind each one.",
    "97.6%",
    "30%",
    "A reader relaxing with coffee beside a curated Telegram feed",
  ],
];
const tabs = [...document.querySelectorAll(".storytabs button")],
  paper = $(".paper");
let step = 0, timer;
function scene(i) {
  step = i;
  $(".hero").dataset.scene = i;
  const [title, sub, line, x, y, alt] = scenes[i];
  $("h1").innerHTML = escapeText(title) + "<br><span>" + escapeText(sub) +
    "</span>";
  $("#storycopy").textContent = line;
  paper.style.setProperty("--pos", x);
  paper.style.setProperty("--vert", y);
  paper.setAttribute("aria-label", alt);
  tabs.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  if (!reduce.matches) {
    paper.animate([
      { opacity: .2, transform: "translateX(28px) rotate(7deg)" },
      { opacity: 1, transform: "rotate(2deg)" },
    ], { duration: 500, easing: "ease-out" });
    $("h1").animate([{ opacity: 0, transform: "translateY(8px)" }, {
      opacity: 1,
      transform: "none",
    }], { duration: 380 });
  }
}
function play(on) {
  $(".hero").classList.toggle("paused", !on);
  clearInterval(timer);
  timer = on ? setInterval(() => scene((step + 1) % 3), 7500) : null;
  $("#pause").textContent = on ? "Ⅱ" : "▶";
  $("#pause").setAttribute("aria-label", on ? "Pause story" : "Play story");
}
tabs.forEach((b, i) =>
  b.onclick = () => {
    play(false);
    scene(i);
  }
);
scene(0);
play(!reduce.matches);
$("#pause").onclick = () => play(!timer);
function render() {
  const q = $("input").value.trim().toLowerCase().replace(/^@/, "");
  const result = (older ? archive : rows).filter((r) =>
    (!creator || r.handle === creator) &&
    [r.handle, r.headline, r.tweet_text, r.drop_reason].join(" ").toLowerCase()
      .includes(q)
  );
  const count = result.filter(isPick).length;
  $("#archive").hidden = !hasDaily || (!older && !archive.length);
  $("#archive").textContent = older
    ? "Back to the last 24 hours"
    : "Browse 30 days of picks";
  $("#skips").hidden = older || !hasDaily;
  $("#picks span").textContent = count;
  $("#skips span").textContent = result.length - count;
  $("#picks").setAttribute("aria-pressed", picked);
  $("#skips").setAttribute("aria-pressed", !picked);
  $("#context").innerHTML =
    (creator ? "<button id=clear>@" + creator + " ×</button> · " : "") +
    (picked ? "Selected deals" : "Filtered posts · Reasons from the bot") +
    " · " + (older || !hasDaily ? "Last 30 days" : period);
  if (creator) $("#clear").onclick = () => select("");
  const empty = q || creator
    ? "No matches. Clear the filter or try another search."
    : older || !hasDaily
    ? "No recent deals to show."
    : picked
    ? "No picks in the last 24 hours. Browse earlier deals below."
    : "No posts were filtered in the last 24 hours.";
  $("#feed").innerHTML =
    result.filter((r) => isPick(r) === picked).map(card).join("") ||
    "<p>" + empty + "</p>";
  if (!reduce.matches) {
    document.querySelectorAll("article").forEach((el, i) => {
      if (i < 6) {
        el.animate([{
          opacity: .2,
          transform: "rotateX(" + (picked ? -40 : 40) + "deg) translateY(12px)",
        }, { opacity: 1, transform: "none" }], {
          duration: 410,
          delay: i * 45,
          fill: "backwards",
          easing: "ease-out",
        });
      }
    });
  }
  $("#reset").textContent = mobile.matches
    ? ($("aside").classList.contains("expanded") ? "Close ↑" : "Explore ↓")
    : (creator ? "Clear ×" : "All creators");
  document.querySelectorAll(".person").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.handle === creator))
  );
}
function select(h) {
  older = false;
  creator = h;
  $("input").value = "";
  if (h && !rows.some((r) => r.handle === h && isPick(r) === picked)) {
    picked = !picked;
  }
  $("aside").classList.remove("expanded");
  render();
}
function showCreators() {
  $("#people").replaceChildren();
  for (const { h, n, g } of creators) {
    const b = document.createElement("button");
    b.className = "person";
    b.dataset.handle = h;
    b.setAttribute(
      "aria-label",
      h + ", " + n + " posts, " + g + " picked, " + (n - g) + " filtered",
    );
    b.innerHTML = pic(h) + "<div>@" + h + '<span><i style="width:' +
      100 * g / n + '%"></i></span></div><b>' + n + "</b><b class=green>" + g +
      "</b><b class=red>" + (n - g) + "</b>";
    b.onclick = () => {
      select(creator === h ? "" : h);
      if (mobile.matches) $(".board").scrollIntoView();
    };
    $("#people").append(b);
  }
}
$("#reset").onclick = () => {
  if (mobile.matches) {
    $("aside").classList.toggle("expanded");
    render();
  } else select("");
};
mobile.onchange = render;
$("input").oninput = render;
$("#picks").onclick = () => {
  picked = true;
  render();
};
$("#skips").onclick = () => {
  picked = false;
  render();
};
function jump(g, target = ".rail") {
  picked = g;
  select("");
  if (!$(target)) return;
  $(target).scrollIntoView({
    behavior: reduce.matches ? "instant" : "smooth",
    block: target === ".rail" ? "start" : "center",
  });
  if (target !== ".rail") $(target).style.outline = "3px solid #16ac78";
}
$("#jump").onclick = $("#good").onclick = () => jump(true);
$("#bad").onclick = () => jump(false);

const API =
  "https://xkswokfeuvhgnricksdg.supabase.co/functions/v1/ccgeeks-board";
const fallbackScene = scenes[1].slice();
let hasDaily = false, loading = false, lastLoaded = 0;
const stamp = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const time = (iso) =>
  Number.isFinite(Date.parse(iso)) ? stamp.format(new Date(iso)) + " IST" : "";
function card(r) {
  const tag = isPick(r) ? (r.category || "Deal").replaceAll("_", " ") : ({
    merged: "Merged",
    dedup: "Duplicate",
    pre_filter: "Early filter",
    ai_filter: "AI filter",
  }[r.action] || "Filtered");
  const text = escapeText(r.tweet_text || "");
  const summary = r.headline || r.bullets?.length;
  const reason = {
    "image-only-blocked": "Image without usable text",
    reply: "Reply",
  }[r.drop_reason] || r.drop_reason || "No reason recorded";
  const description = isPick(r)
    ? (r.headline
      ? "<h3>" +
        escapeText(r.headline.replace(/^Grab up/, "Up").replace(/^Grab /, "")) +
        "</h3>"
      : "") +
      (r.value ? "<b class=green>" + escapeText(r.value) + "</b>" : "") +
      (r.bullets?.length
        ? "<ul>" +
          r.bullets.map((b) => "<li>" + escapeText(b) + "</li>").join("") +
          "</ul>"
        : "") +
      (r.expiry ? "<small>Expires " + escapeText(r.expiry) + "</small>" : "") +
      (text && summary
        ? "<details><summary>Original post</summary><p>" + text +
          "</p></details>"
        : "<p>" + (text || "See the original post on X.") + "</p>")
    : "<p>" + (text || "Text unavailable. Open the original on X.") +
      "</p><p class=red><b>Why filtered</b> · " + escapeText(reason) + "</p>";
  const telegram = /^https:\/\/t\.me\/cc_super30\/\d+$/.test(r.channel_url)
    ? '<a target=_blank rel=noopener href="' + r.channel_url +
      '">Telegram ↗</a>'
    : "";
  return "<article " + (r === featured ? 'id="featured"' : "") + ' class="' +
    (isPick(r) ? "" : "filtered") + '"><div class=meta><span class=pill>' +
    escapeText(tag) + "</span>" + time(r.seen_at) + "</div>" + description +
    "<footer class=meta><div class=flex>" + pic(r.handle) + "@" + r.handle +
    "</div>" + telegram + '<a href="' + r.tweet_url +
    '" target=_blank rel=noopener>View on X ↗</a></footer></article>';
}
function valid(r) {
  return /^\w{1,30}$/.test(r.handle || "") &&
    /^https:\/\/(x\.com|twitter\.com)\/\w+\/status\/\d+$/.test(r.tweet_url);
}
function story() {
  const n = rows.filter(isPick).length;
  $("#scanned").textContent = rows.length;
  $("#good strong").textContent = n;
  $("#bad strong").textContent = rows.length - n;
  $(".stats").hidden = !hasDaily;
  $(".strip").innerHTML = rows.map((r, i) =>
    '<i class="' + (isPick(r) ? "good" : "") + '" style="animation-delay:' +
    i * 600 / rows.length + 'ms"></i>'
  ).join("");
  $(".strip").style.gap = Math.min(3, 100 / rows.length) + "px";
  $("#jump").textContent = hasDaily && n
    ? "See " + n + (n === 1 ? " pick" : " picks") + " ↓"
    : "Explore the feed ↓";
  $("#proof").replaceChildren();
  scenes[1] = fallbackScene.slice();
  featured = null;
  if (hasDaily) {
    $("#proof").textContent = period + " · " + rows.length +
      (rows.length === 1 ? " post from " : " posts from ") +
      creators.length + (creators.length === 1 ? " creator. " : " creators. ");
    const index = rows.findLastIndex((r) =>
      isPick(r) && r.value && r.value.length <= 21 && r.headline
    );
    if (index > 0) {
      featured = rows[index];
      const title = featured.value.replace(/[.]+$/, "");
      scenes[1].splice(
        0,
        3,
        title + ".",
        index + (index === 1 ? " tweet ago." : " tweets ago."),
        featured.headline,
      );
      const link = document.createElement("button");
      link.textContent = title;
      link.onclick = () => jump(true, "#featured");
      $("#proof").append(
        "We spotted ",
        link,
        " from @" + featured.handle + " under " + index + " newer " +
          (index === 1 ? "post." : "posts."),
      );
    }
  } else {
    $("#proof").textContent =
      "Daily activity is unavailable. Showing recent picks.";
  }
  if (step === 1) scene(1);
}
function update(payload) {
  $(".board").hidden = false;
  $("#jump").disabled = false;
  const daily = payload.daily;
  const deals = new Map(
    payload.posted.filter(valid).map((r) => [r.tweet_url, r]),
  );
  archive = Array.from(deals.values(), (r) => ({ ...r, action: "forwarded" }));
  hasDaily = Array.isArray(daily?.tweets);
  period = daily?.limited ? "Latest posts within 24 hours" : "Last 24 hours";
  rows = hasDaily
    ? daily.tweets.filter(valid).map((r) => ({
      ...isPick(r) ? deals.get(r.tweet_url) : {},
      ...r,
    }))
    : archive;
  if (!hasDaily) {
    older = false;
    picked = true;
  }
  const totals = new Map();
  for (const r of rows) {
    const item = totals.get(r.handle) || { h: r.handle, n: 0, g: 0 };
    item.n++;
    if (isPick(r)) item.g++;
    totals.set(r.handle, item);
  }
  creators = [...totals.values()].sort((a, b) => b.g - a.g || b.n - a.n);
  if (!totals.has(creator)) creator = "";
  $("#stamp").textContent = "Updated " +
    time(daily?.until || new Date().toISOString());
  $("aside").hidden = !hasDaily || !rows.length;
  story();
  showCreators();
  render();
}
async function getFeed(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw Error("Feed unavailable");
  return response.json();
}
let previous;
async function refresh() {
  if (loading || document.hidden) return;
  loading = true;
  try {
    const payload = await getFeed(API + "?view=public");
    if (!Array.isArray(payload.posted)) throw Error("Missing feed");
    // Local previews can use the current operations feed before the updated function ships.
    if (
      !("daily" in payload) &&
      ["", "localhost", "127.0.0.1"].includes(location.hostname)
    ) {
      const activity = await getFeed(API).catch(() => null);
      if (activity && !activity.error) {
        payload.daily = {
          tweets: activity.tweets,
          limited: activity.tweets.length === 400,
        };
      }
    }
    // Keep expanded posts and scroll position when the feed has not changed.
    const signature = JSON.stringify([
      payload.posted,
      payload.daily?.tweets,
      payload.daily?.limited,
    ]);
    if (signature !== previous || $("#retry")) {
      update(payload);
      previous = signature;
    } else {
      $("#stamp").textContent = "Updated " +
        time(payload.daily?.until || new Date().toISOString());
    }
    lastLoaded = Date.now();
  } catch {
    $("#proof").innerHTML = (lastLoaded
      ? "Refresh failed. Showing the last available posts."
      : "Couldn’t load the feed.") + " <button id=retry>Retry</button>";
    $("#retry").onclick = refresh;
  } finally {
    loading = false;
  }
}
$("#archive").onclick = () => {
  const next = !older;
  creator = "";
  $("input").value = "";
  older = next;
  picked = true;
  render();
  $(".rail").scrollIntoView();
};
document.addEventListener("error", (e) => {
  if (
    e.target instanceof HTMLImageElement &&
    !e.target.src.endsWith("channel-avatar.png")
  ) e.target.src = "assets/channel-avatar.png";
}, true);
reduce.onchange = () => play(!reduce.matches);
refresh();
setInterval(refresh, 300000);
document.addEventListener("visibilitychange", () => {
  if (Date.now() - lastLoaded > 300000) refresh();
});
