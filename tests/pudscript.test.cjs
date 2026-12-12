/* Run with: node tests/pudscript.test.cjs */
const assert = require("node:assert/strict");
require("../language/pudc.js");
const fs = require("node:fs");
const source = fs.readFileSync("examples/star-collector.pud","utf8");
const p = global.PUDScript.compile(source);
assert.equal(p.format,"PUDScript");
assert.equal(p.version,"2.0");
assert.equal(p.scene.title,"Star Collector: PUDScript Edition");
assert.equal(p.scene.collectibles.length,3);
let state=global.PUDScript.fire(p,"collect","star_one");
assert.equal(state.variables.score,1);
assert.equal(state.messages[0],"Star collected!");
state=global.PUDScript.fire(p,"win","*",state);
assert.equal(state.messages[1],"Amazing! You collected every star.");
assert.throws(()=>global.PUDScript.compile('game "Broken"\nplayer hero {\n at 0 0'),/missing a closing/);
console.log("PUDScript 2.0 tests passed.");
