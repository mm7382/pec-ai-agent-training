const replay = document.querySelector('[data-replay]');
const round = replay?.querySelector('.replay-round');

if (replay && round) {
  const questions = Array.from(replay.querySelectorAll('[data-question]'), (question) => ({
    choices: question.querySelector('.replay-choices'),
    answer: question.querySelector('details'),
    feedback: question.querySelector('[role="status"]'),
  }));
  const hint = round.querySelector('[data-round-hint]');
  const score = round.querySelector('[data-round-score]');
  const reset = round.querySelector('[data-round-reset]');
  const guesses = new Map();
  const share = replay.querySelector('[data-round-share]');
  const shareButton = share?.querySelector('button');
  const shareLabel = shareButton?.textContent;

  function showShareResult(result) {
    if (!shareButton) return;
    share.dataset.shareText = result ? result + (document.documentElement.lang === 'en' ? ' Can you beat my score?' : ' 換你猜，能贏我嗎？') : '';
    share.dataset.shareCampaign = result ? 'eden_replay_result' : 'eden_field_notes';
    shareButton.textContent = result ? share.dataset.shareResultLabel : shareLabel;
    share.querySelector('[role="status"]').textContent = '';
  }

  for (const { choices, answer, feedback } of questions) {
    choices.hidden = false;
    choices.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button || !choices.contains(button) || guesses.has(choices)) return;

      const matches = button.hasAttribute('data-match');
      guesses.set(choices, matches);
      for (const choice of choices.querySelectorAll('button')) {
        choice.setAttribute('aria-pressed', String(choice === button));
        choice.setAttribute('aria-disabled', 'true');
      }
      feedback.textContent = matches ? replay.dataset.correct : replay.dataset.different;
      answer.open = true;
      if (guesses.size === questions.length) {
        const hits = Array.from(guesses.values()).filter(Boolean).length;
        hint.hidden = true;
        score.textContent = round.dataset.result
          .replace('{matches}', String(hits))
          .replace('{total}', String(questions.length));
        reset.hidden = false;
        showShareResult(score.textContent);
      }
    });
  }

  reset.addEventListener('click', () => {
    guesses.clear();
    for (const { choices, answer, feedback } of questions) {
      for (const button of choices.querySelectorAll('button')) {
        button.removeAttribute('aria-pressed');
        button.removeAttribute('aria-disabled');
      }
      feedback.textContent = '';
      answer.open = false;
    }
    score.textContent = '';
    showShareResult('');
    hint.hidden = false;
    reset.hidden = true;
    questions[0].choices.querySelector('button').focus();
  });

  round.hidden = false;
  const card = replay.querySelector('canvas');
  const save = round.querySelector('[data-print]');
  if(card && save && card.getContext('2d')){
    const ctx=card.getContext('2d'), en=document.documentElement.lang==='en';
    function paint(){
      const done=guesses.size===questions.length;
      const n=Array.from(guesses.values()).filter(Boolean).length;
      const sky=ctx.createLinearGradient(0,0,0,700);
      sky.addColorStop(0,'#092938');sky.addColorStop(.65,'#39796e');sky.addColorStop(1,'#122f38');
      ctx.fillStyle=sky;ctx.fillRect(0,0,1000,700);
      ctx.fillStyle='#ffdf93';ctx.beginPath();ctx.arc(782,300,105,0,Math.PI*2);ctx.fill();
      for(let j=0;j<3;j++){
        ctx.fillStyle=['#356263','#204658','#143340'][j];ctx.beginPath();ctx.moveTo(0,500);
        for(let x=0;x<=1000;x+=5)ctx.lineTo(x,360+j*50+45*Math.sin(x/108+j*4)+23*Math.cos(x/58+j)+7*Math.cos(x/6));
        ctx.lineTo(1000,540);ctx.lineTo(0,540);ctx.fill();
      }
      ctx.fillStyle='#0b2c37';ctx.fillRect(0,515,1000,185);
      for(let i=0;i<34;i++){ctx.fillStyle='rgba(255,219,141,'+(.62-i/60)+')';ctx.fillRect(700+65*Math.cos(i*3),518+5*i,55+100*Math.sin(i+1)**2,2)}
      function label(str,x,y,size,color){ctx.fillStyle=color;ctx.font='bold '+size+'px system-ui,sans-serif';ctx.fillText(str,x,y,890)}
      label('FUTURE LAB     /     EDEN   01',55,78,30,'#ffdf93');
      label(done?n+' / '+questions.length:'07:18',50,270,156,'#fff7de');
      label(done?(en?'My predictions. Your turn.':'我的成績，換你挑戰'):(en?'Day 2   ·   Four failed attempts':'第 2 天   ·   四次喝水失敗'),55,342,39,'#fff7de');
      label(en?'Can you predict what the AI did?':'你猜得到 AI 做了什麼嗎？',55,601,39,'#fff7de');
      label('mm7382.github.io/pec-ai-agent-training/eden-decision-replay'+(en?'-en':'')+'.html',55,655,23,'#a0d7c7');
      save.hidden=!done;card.hidden=false;
    }
    replay.addEventListener('click',e=>{if(e.target.closest('.replay-choices, [data-round-reset]'))paint()});
    save.addEventListener('click',()=>{const a=document.createElement('a');a.href=card.toDataURL('image/png');a.download='Eden-Future-Lab.png';a.click()});
    paint();
  }
}
