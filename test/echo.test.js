import test from "node:test";
import assert from "node:assert/strict";
import { ShellString } from "shelljs";
import { $ } from "../src/$.js";
import { echo } from "../src/echo.js";

test("echo.format and echo.formatWithOptions return ShellString without newline", () => {
	const prev_colors= $.is_colors;
	const prev_verbose= $.is_verbose;
	try {
		$.is_colors= false;
		$.is_verbose= false;
		const plain= echo.format("hello", 42);
		assert.equal(plain instanceof String, true);
		assert.equal(plain.toString(), "hello 42");

		const with_err= echo.format(new Error("boom"));
		assert.equal(with_err.toString(), "Error: boom");

		const with_shell= echo.format(ShellString("line\n"));
		assert.equal(with_shell.toString(), "line");

		const with_nl= echo.formatWithOptions("", "a");
		assert.equal(with_nl.toString(), "a\n");

		const no_nl= echo.formatWithOptions("n", "a");
		assert.equal(no_nl.toString(), "a");
	} finally {
		$.is_colors= prev_colors;
		$.is_verbose= prev_verbose;
	}
});

test("echo.use with -S skips stdout and respects -r for empty messages", () => {
	const prev_colors= $.is_colors;
	try {
		$.is_colors= false;
		assert.equal(echo.use("-r").toString(), "");
		assert.equal(echo.use("-Sn", "%cred", "color:red").toString(), "red");
	} finally {
		$.is_colors= prev_colors;
	}
});

test("echo.css returns parsed style map", () => {
	const styles= echo.css("title { color: red; }");
	assert.equal(typeof styles.title, "string");
	assert.match(styles.title, /color:\s*red/i);
});

test("echo respects FORCE_COLORS when $.is_colors is -1", () => {
	const prev_colors= $.is_colors;
	const had_force= Object.prototype.hasOwnProperty.call($.env, "FORCE_COLORS");
	const prev_force= $.env.FORCE_COLORS;
	try {
		$.is_colors= -1;
		$.env.FORCE_COLORS= "0";
		const off= echo.format("%cplain", "color:red").toString();
		assert.equal(off, "plain");

		$.env.FORCE_COLORS= "1";
		const on= echo.format("%cstyled", "color:red").toString();
		assert.equal(on.includes("styled"), true);
		assert.equal(on !== "styled", true);

		const stripped= echo.formatWithOptions("nc", "%cplain", "color:red").toString();
		assert.equal(stripped, "plain");
	} finally {
		$.is_colors= prev_colors;
		if(had_force) $.env.FORCE_COLORS= prev_force;
		else delete $.env.FORCE_COLORS;
	}
});
