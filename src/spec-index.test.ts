/// <reference types="node" />
import { readdirSync, readFileSync } from "node:fs";

// docs/SPEC.md is the index of the specification: one table row for each file of docs/spec/,
// in reading order (docs/SPEC.md, "A new section gets a file in docs/spec/ and a row here").
// The check: every file of docs/spec/ has exactly one row in the index. A file with no row is
// not part of the specification a reader or a reviewer is given; a file with two rows is read twice.
const SPEC_DIR = "docs/spec";

// The files the index names, with how many rows name each: the last cell of a table row that
// is a path in backticks under docs/spec/.
const rowsPerFile = (index: string): Map<string, number> => {
  const rows = new Map<string, number>();
  for (const line of index.split("\n")) {
    const file = /^\|.*\|\s*`docs\/spec\/([^`]+)`\s*\|\s*$/.exec(line)?.[1];
    if (file) rows.set(file, (rows.get(file) ?? 0) + 1);
  }
  return rows;
};

// What is wrong with the index, one text for each file that does not have exactly one row.
const problems = (index: string, files: string[]): string[] => {
  const rows = rowsPerFile(index);
  return files
    .filter((file) => (rows.get(file) ?? 0) !== 1)
    .map((file) => `${SPEC_DIR}/${file} has ${rows.get(file) ?? 0} rows in docs/SPEC.md, not 1`);
};

describe("the checker of the specification index", () => {
  const index = [
    "| Section | Heading | File |",
    "|---|---|---|",
    "| 1 | 1. One | `docs/spec/1-one.md` |",
    "| 2 | 2. Two | `docs/spec/2-two.md` |",
  ].join("\n");

  test("accepts one row for each file", () => {
    expect(problems(index, ["1-one.md", "2-two.md"])).toEqual([]);
  });

  test("names a file that has no row", () => {
    expect(problems(index, ["1-one.md", "2-two.md", "3-three.md"])).toEqual([
      "docs/spec/3-three.md has 0 rows in docs/SPEC.md, not 1",
    ]);
  });

  test("names a file that has two rows", () => {
    const twice = `${index}\n| 2 | 2. Two again | \`docs/spec/2-two.md\` |`;
    expect(problems(twice, ["1-one.md", "2-two.md"])).toEqual([
      "docs/spec/2-two.md has 2 rows in docs/SPEC.md, not 1",
    ]);
  });

  test("does not count a path outside a table row", () => {
    const prose = `${index}\nSee \`docs/spec/3-three.md\` for more.`;
    expect(problems(prose, ["3-three.md"])).toEqual([
      "docs/spec/3-three.md has 0 rows in docs/SPEC.md, not 1",
    ]);
  });
});

describe("the specification index of this repository", () => {
  test("has exactly one row for each file of docs/spec/", () => {
    const files = readdirSync(SPEC_DIR).sort();
    expect(files.length).toBeGreaterThan(0);
    expect(problems(readFileSync("docs/SPEC.md", "utf8"), files)).toEqual([]);
  });
});
