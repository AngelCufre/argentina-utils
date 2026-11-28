import { describe, expect, it } from "vitest";
import { isOnlyDigits, stripSeparators, trimEdges, weightedSum } from "../src/utils";

const NON_STRINGS: unknown[] = [undefined, null, 20123456786, 0, true, {}, [], ["1"], Symbol("x")];

describe("trimEdges", () => {
  it.each([
    ["123", "123"],
    ["  123  ", "123"],
    ["123\n", "123"],
    ["\r\n 123 \r\n", "123"],
    ["1 2\n3", "1 2\n3"],
    ["\t123\t", "\t123\t"],
    ["   ", ""],
    ["", ""],
  ])("%j → %j", (input, expected) => {
    expect(trimEdges(input)).toBe(expected);
  });

  it.each(NON_STRINGS)("no string (%s) → null", (input) => {
    expect(trimEdges(input as string)).toBeNull();
  });
});

describe("isOnlyDigits", () => {
  it.each([
    ["0", true],
    ["0123456789", true],
    ["", false],
    ["12a", false],
    ["12 3", false],
    ["12-3", false],
    ["-12", false],
    ["1.5", false],
    ["123\n", false],
    ["١٢٣", false],
    ["１２３", false],
  ])("%j → %s", (input, expected) => {
    expect(isOnlyDigits(input)).toBe(expected);
  });

  it.each(NON_STRINGS)("no string (%s) → false", (input) => {
    expect(isOnlyDigits(input as string)).toBe(false);
  });
});

describe("stripSeparators", () => {
  it.each([
    ["20-12345678-6", "20123456786"],
    ["12.345.678", "12345678"],
    [" 1 2 ", "12"],
    ["12a-3_/", "12a3_/"],
    ["1\t2\n3", "1\t2\n3"],
    ["", ""],
  ])("%j → %j", (input, expected) => {
    expect(stripSeparators(input)).toBe(expected);
  });

  it.each(NON_STRINGS)("no string (%s) → null", (input) => {
    expect(stripSeparators(input as string)).toBeNull();
  });
});

describe("weightedSum", () => {
  it.each<[string, number[], number | null]>([
    ["2012345678", [5, 4, 3, 2, 7, 6, 5, 4, 3, 2], 148],
    ["123", [1, 1, 1], 6],
    ["000", [7, 1, 3], 0],
    ["12", [1, 1, 1], null],
    ["1234", [1, 1, 1], null],
    ["1a3", [1, 1, 1], null],
    ["", [], null],
  ])("%j con %j → %s", (digits, weights, expected) => {
    expect(weightedSum(digits, weights)).toBe(expected);
  });

  it.each(NON_STRINGS)("dígitos no string (%s) → null", (input) => {
    expect(weightedSum(input as string, [1])).toBeNull();
  });

  it.each([undefined, null, "1", 1, {}])("pesos que no son array (%s) → null", (weights) => {
    expect(weightedSum("1", weights as unknown as number[])).toBeNull();
  });
});
