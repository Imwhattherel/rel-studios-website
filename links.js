/* ReL Studios links. Paste a link between the quotes and save. */
const LINKS = {
  steam: "https://store.steampowered.com/app/4012530/Pizzeria_Simulator/",
  discord: "https://discord.gg/NUTAfQXHKM",

  /* Demo: leave empty ("") to keep every demo button hidden.
     Paste the demo's Steam link when it's out and the buttons appear. */
  demo: "",

  /* Trailer: a YouTube link works here too. This one streams from your Steam page. */
  trailer: "https://video.akamai.steamstatic.com/store_trailers/4012530/374987830/c4bdc0347477dad8f38990c8ffcecc9f4623165d/1798586216/hls_264_master.m3u8"
};

/* Puts the links above on the page. No need to edit below this line. */
for (const a of document.querySelectorAll('[data-link]')) {
  const u = (LINKS[a.dataset.link] || '').trim();
  if (u) { a.href = u; a.hidden = false; } else a.hidden = true;
}
