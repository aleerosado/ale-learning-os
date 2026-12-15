import {spawnSync} from "node:child_process";
const r=spawnSync(process.platform==="win32"?"npx.cmd":"npx",["prisma","migrate","diff","--from-empty","--to-schema","prisma/schema.prisma","--script"],{stdio:"inherit",shell:process.platform==="win32"});
process.exitCode=r.status??1;
