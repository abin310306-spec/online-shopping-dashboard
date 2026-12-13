# One command rebuilds the whole project (base R only, no packages):
#   Rscript run_all.R
file_arg <- grep("^--file=", commandArgs(FALSE), value = TRUE)
if (length(file_arg)) setwd(dirname(normalizePath(sub("^--file=", "", file_arg[1]))))
source("scripts/01_clean.R", local = new.env())
source("scripts/02_analyze.R", local = new.env())
cat("Done. Open docs/index.html\n")
