import test from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { config } from "shelljs";
import { $ } from "../src/$.js";

test("$.configAssign updates silent, verbose, fatal, and colors flags", () => {
	const prev= {
		silent: config.silent,
		verbose: config.verbose,
		fatal: config.fatal,
		colors: $.is_colors
	};
	try {
		$.configAssign({ silent: true, verbose: false }, { fatal: true, colors: false });
		assert.equal($.is_silent, true);
		assert.equal(config.silent, true);
		assert.equal($.is_verbose, false);
		assert.equal(config.verbose, false);
		assert.equal($.is_fatal, true);
		assert.equal(config.fatal, true);
		assert.equal($.is_colors, false);
	} finally {
		$.is_silent= prev.silent;
		$.is_verbose= prev.verbose;
		$.is_fatal= prev.fatal;
		$.is_colors= prev.colors;
	}
});

test("$.glob_options reflects shelljs config", () => {
	const prev_noglob= config.noglob;
	try {
		$.glob_options.is_off= true;
		assert.equal(config.noglob, true);
		$.glob_options.is_off= false;
		assert.equal(config.noglob, false);
	} finally {
		config.noglob= prev_noglob;
	}
});

test("$.hasArgs matches present arguments", () => {
	const args= [ "--alpha", "-b" ];
	assert.equal($.hasArgs.call(args, "--alpha"), true);
	assert.equal($.hasArgs.call(args, "--missing", "-b"), true);
	assert.equal($.hasArgs.call(args, "--missing"), false);
});

test("$.pathFromURL resolves strings, tagged templates, and empty paths", () => {
	const base_file= fileURLToPath(import.meta.url);
	const base_dir= dirname(base_file);
	const base_url= pathToFileURL(base_file).href;
	const rel= $.pathFromURL(base_url);

	assert.equal(rel(""), base_file);
	assert.equal(rel("./utils.test.js"), join(base_dir, "utils.test.js"));
	const name= "error";
	assert.equal(rel`./${name}.test.js`, join(base_dir, "error.test.js"));
});

test("$.stdin returns defaults before stdin is initialized", () => {
	assert.equal(String($.stdin), "");
	assert.equal(Number($.stdin), 0);
	assert.equal($.stdin.text("fallback").toString(), "fallback");
	assert.equal($.stdin.lines("fallback").toString(), "fallback");
	assert.deepEqual($.stdin.json({ ok: true }), { ok: true });
});

test("$.error throws an instance of $.Error", () => {
	assert.throws(
		() => $.error("bad input"),
		err=> err instanceof $.Error && err.message === "bad input"
	);
});
