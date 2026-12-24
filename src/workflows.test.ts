/// <reference types="node" />
import { readdirSync, readFileSync } from "node:fs";
import { parse } from "yaml";

// What the PR flow asks for (the claim, the description, the review, the changelog line) is checked
// at the merge by the product office's tools/pr/merge-pr.sh, so no workflow here reminds anyone of
// it on a pull request. Only the CI reviewer posts there.
type Permissions = string | Record<string, string> | null | undefined;
type Workflow = { permissions?: Permissions; jobs: Record<string, { permissions?: Permissions }> };

const DIR = ".github/workflows";
const mayComment = (permissions: Permissions): boolean =>
  typeof permissions === "string"
    ? permissions === "write-all"
    : permissions?.["pull-requests"] === "write" || permissions?.issues === "write";

test("no workflow but the CI reviewer asks for the right to comment on a pull request", () => {
  const files = readdirSync(DIR).filter((file) => {
    const { permissions, jobs } = parse(readFileSync(`${DIR}/${file}`, "utf8")) as Workflow;
    return [permissions, ...Object.values(jobs).map((job) => job.permissions)].some(mayComment);
  });
  expect(files).toEqual(["crog-review.yml"]);
});
