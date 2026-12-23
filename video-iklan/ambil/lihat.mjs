import { mulai } from "./alat.mjs"; import { penuh } from "./data.mjs";
const a = await mulai(process.argv[2]); const S="../.superpowers/shots/";
await Promise.all(["today","habits","calendar","journal","goals","balance","insights"].map(async (p) => { const g = await a.buka(`/${p}/`, penuh(), { skala: 1.5 }); if (p==="habits") { await g.getByRole("radio",{name:"Pekan"}).check({force:true}); await g.waitForTimeout(400);} await g.addStyleTag({content:"nav{display:none!important}"}); await g.screenshot({ path: `${S}p-${p}.png`, fullPage: true }); }));
await a.tutup();
