# Run from the project folder: Rscript scripts/02_analyze.R
# Writes outputs/summary.md (every number the page text may quote) and docs/data.js.
d <- read.csv("data/clean/sessions_clean.csv", stringsAsFactors = FALSE)
months <- c("Feb", "Mar", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")

stat <- function(x, label) list(label = label, n = nrow(x), bought = sum(x$bought),
                               rate = if (nrow(x)) 100 * mean(x$bought) else 0)
by_group <- function(x, g) unname(lapply(levels(g), function(l) stat(x[g == l, ], l)))

pages_g  <- function(x) cut(x$pages, c(-1, 0, 5, 15, 30, 60, Inf), c("0", "1-5", "6-15", "16-30", "31-60", "61+"))
bounce_g <- function(x) cut(x$bounce, c(-1, 0, .01, .02, .05, Inf), c("0%", "0-1%", "1-2%", "2-5%", "over 5%"))
top_traffic <- names(sort(table(d$traffic), decreasing = TRUE))[1:6]

view <- function(x) {
  b <- x[x$bought, ]; nb <- x[!x$bought, ]
  list(
    total = stat(x, "All"),
    months = by_group(x, factor(x$month, levels = months)),
    pages = by_group(x, pages_g(x)),
    bounce = by_group(x, bounce_g(x)),
    day = by_group(x, factor(ifelse(x$weekend, "Weekend", "Weekday"), c("Weekday", "Weekend"))),
    traffic = unname(lapply(top_traffic, function(t) stat(x[x$traffic == t, ], paste("Source", t)))),
    compare = list(
      list(label = "Product pages per session", yes = mean(b$pages), no = mean(nb$pages), unit = ""),
      list(label = "Minutes on product pages", yes = mean(b$minutes), no = mean(nb$minutes), unit = " min"),
      list(label = "Bounce rate", yes = 100 * mean(b$bounce), no = 100 * mean(nb$bounce), unit = "%"),
      list(label = "Exit rate", yes = 100 * mean(b$exit), no = 100 * mean(nb$exit), unit = "%"))
  )
}

views <- list(All = view(d), Returning = view(d[d$visitor == "Returning", ]), New = view(d[d$visitor == "New", ]))

seg <- expand.grid(visitor = c("Returning", "New"), bounce = levels(bounce_g(d)), stringsAsFactors = FALSE)
segments <- lapply(seq_len(nrow(seg)), function(i) {
  x <- d[d$visitor == seg$visitor[i] & bounce_g(d) == seg$bounce[i], ]
  c(stat(x, seg$bounce[i]), list(visitor = seg$visitor[i], lost = nrow(x) - sum(x$bought)))
})
segments <- segments[order(-sapply(segments, `[[`, "lost"))]

json <- function(x) {
  if (is.list(x)) {
    if (is.null(names(x))) paste0("[", paste(sapply(x, json), collapse = ","), "]")
    else paste0("{", paste(sprintf('"%s":%s', names(x), sapply(x, json)), collapse = ","), "}")
  } else if (is.character(x)) paste0('"', x, '"')
  else if (is.finite(x)) format(round(x, 4), scientific = FALSE, trim = TRUE)
  else "null"
}
dir.create("docs", showWarnings = FALSE); dir.create("outputs", showWarnings = FALSE)
writeLines(paste0("window.DATA=", json(list(views = views, segments = segments)), ";"), "docs/data.js")

fmt <- function(s) sprintf("- %s: %d sessions, %d bought, %.1f%%", s$label, s$n, s$bought, s$rate)
out <- c("# Summary", sprintf("Purchases: %d of %d sessions", sum(d$bought), nrow(d)))
for (v in names(views)) {
  w <- views[[v]]
  out <- c(out, "", paste("##", v, "visitors"), fmt(w$total))
  for (k in c("months", "pages", "bounce", "day", "traffic")) out <- c(out, paste("###", k), sapply(w[[k]], fmt))
  out <- c(out, "### bought vs not", sapply(w$compare, function(c) sprintf("- %s: %.1f vs %.1f", c$label, c$yes, c$no)))
}
nov <- d[d$month == "Nov", ]; ret <- d[d$visitor == "Returning", ]
out <- c(out, "", "## Story numbers",
  sprintf("- Returning share of sessions: %.1f%%", 100 * nrow(ret) / nrow(d)),
  sprintf("- November share of sessions: %.1f%%", 100 * nrow(nov) / nrow(d)),
  sprintf("- November share of purchases: %.1f%%", 100 * sum(nov$bought) / sum(d$bought)),
  "", "## Segments by sessions without purchase",
  sapply(segments, function(s) sprintf("- %s, bounce %s: %d lost, %.1f%% bought", s$visitor, s$label, s$lost, s$rate)))
writeLines(out, "outputs/summary.md")
cat("ok\n")
