import test from "node:test";
import assert from "node:assert/strict";
import { ProcessOutput } from "../src/Error.js";

test("ProcessOutput sets name, exitCode, read-only fields, and toString", () => {
	const async_out= new ProcessOutput({
		message: "failed",
		code: 2,
		stdout: "out",
		stderr: "err"
	});
	assert.equal(async_out instanceof Error, true);
	assert.equal(async_out.name, "s.runA [Process Output]");
	assert.equal(async_out.message, "failed");
	assert.equal(async_out.exitCode, 2);
	assert.equal(async_out.stdout, "out");
	assert.equal(async_out.stderr, "err");
	assert.equal(async_out.toString(), "out\nerr");
	assert.equal(Object.getOwnPropertyDescriptor(async_out, "exitCode").writable, false);
	assert.equal(Object.getOwnPropertyDescriptor(async_out, "stdout").writable, false);

	const sync_out= new ProcessOutput({
		name: "Custom",
		is_async: false,
		message: "",
		code: 0,
		stdout: "ok",
		stderr: ""
	});
	assert.equal(sync_out.name, "s.run [Custom]");
	assert.equal(sync_out.toString(), "ok");
});

test("ProcessOutput.bind attaches the bind-site stack to created errors", () => {
	const make= ProcessOutput.bind();
	function invokeLater(){
		return make({ message: "boom", code: 1, stdout: "", stderr: "boom" });
	}
	const out= invokeLater();
	assert.equal(out instanceof ProcessOutput, true);
	assert.equal(out.exitCode, 1);
	assert.equal(out.stack.includes("invokeLater"), false);
	assert.match(out.stack, /\n\s+at\s+/);
});

test("Error.exitCodeInfo describes known exit codes and returns undefined for unknown", () => {
	assert.equal(Error.exitCodeInfo(2), "Misuse of shell builtins");
	assert.equal(Error.exitCodeInfo(127), "Command not found");
	assert.equal(Error.exitCodeInfo(130), "Interrupt");
	assert.equal(Error.exitCodeInfo(0), undefined);
	assert.equal(Error.exitCodeInfo(1), undefined);
	assert.equal(Error.exitCodeInfo(undefined), undefined);
});

test("Error.stackToList and listToStack round-trip stack frames", () => {
	const stack= "Error: boom\n    at one (a.js:1:1)\n    at two (b.js:2:2)";
	const [ header, ...frames ]= Error.stackToList(stack);
	assert.equal(header, "Error: boom\n");
	assert.equal(frames.length, 2);
	assert.equal(header + Error.listToStack(frames), stack);
});
