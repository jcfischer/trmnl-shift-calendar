const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const text = fs.readFileSync(require.resolve('../src/shared.liquid'),'utf8')
const schedule = vm.runInNewContext(text.slice(text.indexOf('function schedule'), text.indexOf('  const bar'))+'\nschedule')
const defaults = {zone:'Europe/Zurich', nameA:'Alex', nameB:'Sam', patternA:'DDNN OOOO', patternB:'DDDDD OO', startA:'2026-01-05', startB:'2026-01-05'}
function run(opts={},iso='2026-01-05T12:00Z') {
  return schedule({...defaults,...opts}, Date.parse(iso))
}
const date = d => d.toISOString().slice(0,10)
test('two independent rotations show nights, days off and the next full weekend',()=>{
  const result = run()
  assert.equal(result.days.map(d=>d.shifts[0]).join(''),'DDNNOOOODDNNOO')
  assert.equal(result.days.map(d=>d.shifts[1]).join(''),'DDDDDOODDDDDOO')
  assert.equal(date(result.free),'2026-01-10')
  assert.equal(date(result.weekend),'2026-01-10')
})
test('future anchors wrap backwards and comma separated lower case works',()=>{
  const result = run({startB:'2026-01-06',patternB:'e, l, n'})
  assert.equal(result.days[0].shifts.join(''),'DN')
  assert.equal(result.days[1].shifts.join(''),'DE')
})
test('a shared day today does not imply a free weekend',()=>{
  const result = run({patternA:'OD',patternB:'O'})
  assert.equal(date(result.free),'2026-01-05')
  assert.equal(result.weekend,null)
})
test('opposite rotations never overlap',()=>{
  const result=run({patternA:'DO',patternB:'OD'})
  assert.equal(result.free,null)
  assert.equal(result.weekend,null)
})
test('solo ignores an incomplete second schedule',()=>{
  const result=run({mode:'solo',patternB:'',startB:''})
  assert.equal(result.people.length,1)
  assert.equal(date(result.free),'2026-01-09')
})
test('local dates survive DST, leap day and the year boundary',()=>{
  for (const [instant,expected] of [['2026-03-29T22:01Z','2026-03-30'],['2026-10-25T22:30Z','2026-10-25'],['2028-02-28T23:10Z','2028-02-29'],['2026-12-31T23:01Z','2027-01-01']]) {
    assert.equal(date(run({},instant).days[0].date),expected)
  }
})
test('Sunday skips a partially elapsed weekend',()=>{
  const result = run({patternA:'O',patternB:'O'},'2026-01-11T12:00Z')
  assert.equal(date(result.weekend),'2026-01-17')
})
test('invalid dates, codes and absent names give actionable errors',()=>{
  assert.throws(()=>run({startB:'2026-02-30'}),/second start/)
  assert.throws(()=>run({patternA:'DDNX'}),/first pattern/)
  assert.throws(()=>run({nameA:' '}),/first name/)
})

test('weekend ranges collapse repeated months and preserve month and year rollovers',()=>{
  const range = vm.runInNewContext(text.slice(text.indexOf('function weekendRange'), text.indexOf('  const bar'))+'\nweekendRange')
  const short = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})
  assert.equal(range(new Date('2026-12-19'),short),'19–20 Dec')
  assert.equal(range(new Date('2026-01-31'),short),'31 Jan–1 Feb')
  assert.equal(range(new Date('2022-12-31'),short),'31 Dec–1 Jan')
  assert.equal(range(null,short),'None in 366 days')
})

test('portrait extends both rotations through four weeks',()=>{
  const {days} = schedule(defaults, Date.parse('2026-01-05T12:00Z'), 4)
  assert.equal(days.length,28)
  assert.equal(date(days[27].date),'2026-02-01')
  assert.equal(days.map(d=>d.shifts[0]).join(''),'DDNNOOOO'.repeat(3)+'DDNN')
  assert.equal(days.map(d=>d.shifts[1]).join(''),'DDDDDOO'.repeat(4))
})
