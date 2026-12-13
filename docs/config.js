// Words only. Every figure here is copied from outputs/summary.md.
window.CONFIG = {
  title: "Returning visitors are 85.6% of sessions but buy far less often: 13.9% against 24.9% for new ones.",
  lede: "Where one online store loses shoppers, and which sessions to work on first.",
  findings: [
    { n: "39.8%", h: "November carries the year's purchases.",
      p: "It has 24.3% of sessions and 39.8% of purchases, at a 25.4% purchase rate. A seasonal campaign is a likely cause, but the data does not record campaigns." },
    { n: "13.9%", h: "Returning visitors are the biggest gap.",
      p: "They buy in 13.9% of sessions, new visitors in 24.9%. This may be normal browsing before a purchase. Without user IDs we can't tell." },
    { n: "1.3%", h: "High-bounce sessions almost never buy.",
      p: "Sessions with a bounce rate over 5% buy 1.3% of the time, against 21.9% at 0-1%. Those landing pages are a reasonable first thing to test." }
  ],
  openQuestion: "Do returning visitors come back to buy later, or leave for good? Visitor IDs and cart events would settle it.",
  methodNotes: [
    "A session is one visit. Purchase rate is the share of sessions that ended in a purchase.",
    "Page counts, bounce rate and purchase move together. That does not show that one causes the other.",
    "The data has no January or April. February has only 184 sessions, so read its rate with care.",
    "125 rows are exact copies of another row. They are kept, since two visits can look identical.",
    "PageValues is left out because it is calculated from transactions.",
    "Traffic sources are anonymous codes in the dataset.",
    "Rebuild everything: Rscript run_all.R"
  ]
};
