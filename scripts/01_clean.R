# Run from the project folder: Rscript scripts/01_clean.R
raw <- read.csv("data/raw/online_shoppers_intention.csv", stringsAsFactors = FALSE)
need <- c("ProductRelated", "ProductRelated_Duration", "BounceRates", "ExitRates", "Month",
          "TrafficType", "VisitorType", "Weekend", "Revenue")
stopifnot(all(need %in% names(raw)), !anyNA(raw[need]))

month_in  <- c("Feb", "Mar", "May", "June", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
month_out <- c("Feb", "Mar", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
visitor <- c(Returning_Visitor = "Returning", New_Visitor = "New", Other = "Other")

d <- data.frame(
  month = factor(month_out[match(raw$Month, month_in)], levels = month_out),
  visitor = unname(visitor[raw$VisitorType]),
  weekend = as.logical(raw$Weekend),
  traffic = raw$TrafficType,
  pages = raw$ProductRelated,
  minutes = raw$ProductRelated_Duration / 60,
  bounce = raw$BounceRates,
  exit = raw$ExitRates,
  bought = as.logical(raw$Revenue)
)
stopifnot(!anyNA(d))
dir.create("data/clean", showWarnings = FALSE, recursive = TRUE)
write.csv(d, "data/clean/sessions_clean.csv", row.names = FALSE)
cat("rows:", nrow(d), " bought:", sum(d$bought), " exact duplicate rows in raw:", sum(duplicated(raw)), "\n")
