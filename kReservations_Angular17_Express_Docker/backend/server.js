const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(bodyParser.json());
const PORT = process.env.PORT || 4000;

const REGIONS = {
  main: { name: "Main Hall", maxPerTable: 12, capacity: 24, childrenAllowed: true, smokingAllowed: false },
  bar: { name: "Bar", maxPerTable: 4, capacity: 8, childrenAllowed: false, smokingAllowed: false },
  riverside: { name: "Riverside", maxPerTable: 8, capacity: 16, childrenAllowed: true, smokingAllowed: false },
  riverside_sm: { name: "Riverside (smoking allowed)", maxPerTable: 6, capacity: 6, childrenAllowed: false, smokingAllowed: true }
};
const ALLOWED_DATES = [];
for (let d = 24; d <= 31; d++) ALLOWED_DATES.push(`2025-07-${String(d).padStart(2,'0')}`);
const TIMES = [];
for (let h = 18; h <= 21; h++) { TIMES.push(`${String(h).padStart(2,'0')}:00`); TIMES.push(`${String(h).padStart(2,'0')}:30`); }
TIMES.sort();

let reservations = [];
reservations.push({ id: 1, name: "Seed A", email: "a@example.com", phone: "555-0001", date: "2025-07-25", time: "18:30", partySize: 4, region: "bar", children: 0, smoking: false, birthday: false, birthdayName: "" });
reservations.push({ id: 2, name: "Seed B", email: "b@example.com", phone: "555-0002", date: "2025-07-25", time: "18:30", partySize: 4, region: "bar", children: 0, smoking: false, birthday: false, birthdayName: "" });
let nextId = 3;

function toMinutes(t){ const [hh,mm]=t.split(':').map(Number); return hh*60+mm; }
function overlaps(a,b){ const a0=toMinutes(a), a1=a0+120; const b0=toMinutes(b), b1=b0+120; return Math.max(a0,b0) < Math.min(a1,b1); }
function isValidDate(d){ return ALLOWED_DATES.includes(d); }
function isValidTime(t){ return TIMES.includes(t); }

function checkAvailability({date, time, partySize, region, children, smoking}){
  const errors = [];
  if (!isValidDate(date)) errors.push("Date not available. Choose between 2025-07-24 and 2025-07-31.");
  if (!isValidTime(time)) errors.push("Time not available. Choose a half-hour slot between 18:00 and 21:30.");
  if (!region || !REGIONS[region]) errors.push("Invalid region.");
  if (partySize < 1 || partySize > 12) errors.push("Party size must be 1-12.");
  if (region && REGIONS[region]){ const r = REGIONS[region]; if (partySize > r.maxPerTable) errors.push(`Party size exceeds max per table for ${r.name} (${r.maxPerTable}).`); if (!r.childrenAllowed && children>0) errors.push(`Children not permitted in ${r.name}.`); if (smoking && !r.smokingAllowed) errors.push(`${r.name} does not allow smoking.`); }
  if (errors.length) return { ok:false, errors };
  const existing = reservations.filter(r=> r.date===date && r.region===region && overlaps(r.time, time));
  const used = existing.reduce((s,e)=>s+e.partySize, 0);
  const capacity = REGIONS[region].capacity;
  if (used + partySize > capacity) {
    const alternatives = [];
    for (const key of Object.keys(REGIONS)){
      const rr = REGIONS[key];
      if (partySize > rr.maxPerTable) continue;
      if (!rr.childrenAllowed && children>0) continue;
      if (smoking && !rr.smokingAllowed) continue;
      const ex2 = reservations.filter(r=> r.date===date && r.region===key && overlaps(r.time, time));
      const used2 = ex2.reduce((s,e)=>s+e.partySize,0);
      if (used2 + partySize <= rr.capacity) alternatives.push({ region:key, name: rr.name });
    }
    return { ok:false, errors:[`Not enough capacity in ${REGIONS[region].name} for that date/time.`], alternatives };
  }
  return { ok:true };
}

app.get('/api/config',(req,res)=> res.json({ regions: REGIONS, dates: ALLOWED_DATES, times: TIMES }));
app.post('/api/check',(req,res)=> { res.json(checkAvailability(req.body)); });
app.post('/api/reservations',(req,res)=>{
  const payload = req.body;
  const required = ['date','time','name','email','phone','partySize','region','children','smoking','birthday'];
  for (const f of required) if (!(f in payload)) return res.status(400).json({ error:`Missing ${f}` });
  const avail = checkAvailability(payload);
  if (!avail.ok) return res.status(409).json({ error:'Selection not available', details: avail });
  const existingOverlap = reservations.find(r=> r.email===payload.email && r.date===payload.date && overlaps(r.time, payload.time));
  if (existingOverlap) return res.status(409).json({ error:'You already have a reservation overlapping that time.' });
  const newR = { id: nextId++, name: payload.name, email: payload.email, phone: payload.phone, date: payload.date, time: payload.time, partySize: payload.partySize, region: payload.region, children: payload.children, smoking: payload.smoking, birthday: payload.birthday, birthdayName: payload.birthdayName || '' };
  reservations.push(newR);
  res.json({ ok:true, reservation: newR });
});
app.get('/api/reservations',(req,res)=> res.json(reservations));
app.listen(PORT, ()=> console.log('Backend listening on', PORT));
