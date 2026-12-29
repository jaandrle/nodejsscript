import { strictEqual } from "node:assert";
import { homedir, tmpdir } from "node:os";
import { join, parse } from "node:path";
import { env, platform, cwd } from "node:process";
import test from "node:test";

const home= homedir();
const windows= platform==="win32";

function testXdg(name, overrides, check){
	test(name, async ()=> {
		// xdg reads these variables at import time. Load a fresh module for each case.
		const keys= [ "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_CACHE_HOME", "APPDATA", "LOCALAPPDATA" ];
		const saved= keys.map(key=> [ key, env[key] ]);
		try{
			for(const key of keys) delete env[key];
			Object.assign(env, overrides);
			check(await import(`../src/xdg.js?${name}`));
		} finally{
			for(const [ key, value ] of saved){
				if(value===undefined) delete env[key];
				else env[key]= value;
			}
		}
	});
}

function checkDefaults(xdg){
	if(windows){
		const roaming= env.APPDATA || join(home, "AppData", "Roaming");
		const local= env.LOCALAPPDATA || join(home, "AppData", "Local");
		strictEqual(xdg.config(), join(roaming, "Config"));
		strictEqual(xdg.data(), join(local, "Data"));
		strictEqual(xdg.cache(), join(local, "Cache"));
	} else if(platform==="darwin"){
		strictEqual(xdg.config(), join(home, "Library", "Application Support"));
		strictEqual(xdg.data(), join(home, "Library", "Application Support"));
		strictEqual(xdg.cache(), join(home, "Library", "Caches"));
	} else {
		strictEqual(xdg.config(), join(home, ".config"));
		strictEqual(xdg.data(), join(home, ".local", "share"));
		strictEqual(xdg.cache(), join(home, ".cache"));
	}
}

testXdg("uses the platform defaults without XDG variables", {}, checkDefaults);

const app_data= {
	APPDATA: join(home, "roaming"),
	LOCALAPPDATA: join(home, "local")
};
testXdg("uses system directories for empty XDG variables", {
	...app_data,
	XDG_CONFIG_HOME: "",
	XDG_DATA_HOME: "",
	XDG_CACHE_HOME: ""
}, checkDefaults);

testXdg("keeps custom config, data and cache directories separate", {
	...app_data,
	XDG_CONFIG_HOME: join(home, "my settings"),
	XDG_DATA_HOME: join(home, "my files"),
	XDG_CACHE_HOME: join(home, "my cache")
}, xdg=> {
	strictEqual(xdg.config(), join(home, "my settings", windows ? "Config" : ""));
	strictEqual(xdg.data(), join(home, "my files", windows ? "Data" : ""));
	strictEqual(xdg.cache(), join(home, "my cache", windows ? "Cache" : ""));
});

testXdg("joins strings and tagged templates to the configured directory", {
	XDG_CONFIG_HOME: join(home, "settings")
}, xdg=> {
	const app= "my app";
	const file= "profile.json";
	const expected= join(home, "settings", windows ? "Config" : "", app, file);
	strictEqual(xdg.config("my app/profile.json"), expected);
	strictEqual(xdg.config`${app}/${file}`, expected);
});

testXdg("resolves paths relative to home, temp and the working directory", {}, xdg=> {
	strictEqual(xdg.home("Documents"), join(home, "Documents"));
	strictEqual(xdg.temp("download.zip"), join(tmpdir(), "download.zip"));
	strictEqual(xdg.cwd("package.json"), join(cwd(), "package.json"));
	strictEqual(xdg.root(), parse(cwd()).root);
});
