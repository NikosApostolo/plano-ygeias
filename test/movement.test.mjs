import {test} from 'node:test';
import assert from 'node:assert/strict';
import {movementWeek, preferences} from '../dist/movement.mjs';
import {demo,estimate} from '../dist/engine.mjs';
import {emptyState,restoreState} from '../dist/storage.mjs';
const p={...demo,place:'home',level:'regular',gear:'bands',duration:'25'};
const week=(profile)=>movementWeek(profile,estimate(profile),true);
test('activity is optional and cannot change estimated food energy',()=>{
 assert.deepEqual(week(demo),[]);
 assert.deepEqual(estimate(demo),estimate(p));
 assert.equal(preferences({place:'bad'}).place,'off');
});
test('sessions respect setting, time, equipment and recovery',()=>{
 assert.match(week(p)[0],/band rows.*2 sets/);
 assert.match(week({...p,duration:'15'})[0],/1 set of/);
 assert.match(week({...p,place:'gym'})[1],/bike/);
 assert.equal(week(p).filter(x=>x==='Rest').length,3);
 assert.match(movementWeek(p,estimate(p),false)[0],/λάστιχο/);
});
test('do not offer routines when eligibility or movement is restricted',()=>{
 for(const patch of [{limited:true},{medical:true},{age:16},{weeks:1}])assert.deepEqual(week({...p,...patch}),[]);
});
test('saved choices survive a reload while old profiles stay opted out',()=>{
 const reload = profile=>restoreState(JSON.stringify({...emptyState(),profile})).profile;
 assert.deepEqual(preferences(reload(p)),preferences(p));
 assert.equal(reload(demo).place,'off');
});
