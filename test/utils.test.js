import test from "node:test";
import assert from "node:assert/strict";
import { pipe } from "../src/utils.js";

test("pipe returns input unchanged when given no functions", () => {
	assert.equal(pipe()("value"), "value");
	assert.equal(pipe()(42), 42);
});

test("pipe applies a single function", () => {
	const double= x=> x * 2;
	assert.equal(pipe(double)(5), 10);
});

test("pipe applies multiple functions from left to right", () => {
	const trim= s=> s.trim();
	const upper= s=> s.toUpperCase();
	const exclaim= s=> s + "!";
	assert.equal(pipe(trim, upper, exclaim)("  hello  "), "HELLO!");
});

test("pipe passes objects and arrays between functions", () => {
	const result= pipe(
		list=> list.filter(n=> n > 1),
		list=> list.map(n=> n * 10),
		list=> ({ count: list.length, items: list })
	)([ 1, 2, 3 ]);
	assert.deepEqual(result, { count: 2, items: [ 20, 30 ] });
});
