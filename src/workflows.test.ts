/// <reference types="node" />
import { readdirSync, readFileSync } from "node:fs";

// What the PR flow asks for (the claim, the description, the review, the changelog line) is checked
// at the merge by the product office's tools/pr/merge-pr.sh, so no workflow here reminds anyone of
// it on a pull request. Only the CI reviewer posts there.
const DIR = ".github/workflows";
// A line that asks for the right to comment, at the top of a workflow or in a job; no comment line.
const ASKS =
  /^[^#\n]*(?:\b(?:pull-requests|issues):\s*["']?write\b|\bpermissions:\s*["']?write-all\b)/m;

test("no workflow but the CI reviewer asks for the right to comment on a pull request", () => {
  const files = readdirSync(DIR).filter((file) =>
    ASKS.test(readFileSync(`${DIR}/${file}`, "utf8")),
  );
  expect(files).toEqual(["crog-review.yml"]);
});
