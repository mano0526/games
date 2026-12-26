await T.run(1.5);await T.shot('1title');
await T.click('[data-a=quick]');
await T.p.waitForFunction(()=>__y.mode==='play',null,{timeout:60000});console.log('番まで',await T.run(40,()=>__y.ui.key));await T.run(.6);await T.shot('2turn');
await T.click('#act [data-a=call]');console.log('つぎ',await T.run(60,()=>__y.ui.key));if(await T.ev(()=>__y.lv.ph==='draw')){await T.key('Digit2');await T.run(.4)}await T.shot('3next');
