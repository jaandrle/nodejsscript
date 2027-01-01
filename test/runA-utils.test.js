import test from "node:test";
import assert from "node:assert/strict";
import { parseDuration, ProcessPromise } from "../src/runA-utils.js";

test("parseDuration handles numeric milliseconds", () => {
	assert.equal(parseDuration(0), 0);
	assert.equal(parseDuration(250), 250);
	assert.throws(() => parseDuration(-1), /Invalid duration/);
	assert.throws(() => parseDuration(NaN), /Invalid duration/);
});

test("parseDuration handles second and millisecond strings", () => {
	assert.equal(parseDuration("3s"), 3000);
	assert.equal(parseDuration("150ms"), 150);
	assert.throws(() => parseDuration("5m"), /Unknown duration/);
	assert.throws(() => parseDuration("abc"), /Unknown duration/);
});

test("ProcessPromise executes a command and rejects pipe after resolution", async () => {
	const promise= ProcessPromise.create(
		`"${process.execPath}" -e "process.stdout.write('ok')"`,
		{ silent: true, fatal: true }
	);
	const out= await promise;
	assert.equal(out.exitCode, 0);
	assert.equal(out.stdout, "ok");
	assert.throws(
		() => promise.pipe(() => {}),
		/shouldn't be called after promise is already resolved/
	);
});
