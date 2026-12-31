const wishes = [
  ['Studies','May all those late nights lead to the results you’ve worked so hard for. 🎓'],
  ['Career','I hope you walk into your first job knowing how much you deserve to be there. 🌷'],
  ['Happiness','I wish you quiet mornings, a happy heart and time for everything you love. 🤍']
] as const;

export function lanterns(root: HTMLElement, manual: boolean, signal: AbortSignal) {
  const sky = document.createElement('div');
  sky.className = 'wish-sky';
  const row = document.createElement('div');
  row.className = 'lanterns';
  const lights = document.createElement('div');
  lights.className = 'lights';
  lights.ariaHidden = 'true';
  for (let i=0; i<54; i++) {
    const dot = document.createElement('i');
    const a = i*Math.PI/27;
    const x = 50+43*Math.sin(a)**3;
    const y = 44-2.8*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));
    dot.style.cssText = '--x:'+x+'%;--y:'+y+'%;left:'+(i*71%155-27)+'%;top:'+(i*47%113)+'%;animation-delay:-'+i*.37+'s';
    lights.append(dot);
  }
  sky.append(lights,row);
  root.querySelector('#message')!.before(sky);
  const desk = document.createElement("div");
  desk.className="desk";
  desk.ariaHidden="true";
  desk.innerHTML="<i></i><i></i><i></i>";
  root.querySelector("#message")!.before(desk);
  signal.addEventListener("abort",()=>desk.remove());
  signal.addEventListener('abort',()=>sky.remove());
  const hint = root.querySelector<HTMLElement>('#hint')!;
  const next = root.querySelector<HTMLButtonElement>('#next')!;
  const released = new Set<string>();
  let lastWish = "";
  function show(id:string) {
    if (id === 'welcome') { released.clear(); lastWish = ''; }
    row.replaceChildren();
    if (id !== 'lanterns') return;
    if (lastWish) hint.textContent = lastWish;
    wishes.forEach(([label,copy])=>{
      const button = document.createElement('button');
      button.className='lantern';
      const silk = document.createElement('i');
      button.append(silk,label);
      button.disabled = released.has(label);
      if (button.disabled) button.classList.add("already-released");
      button.onclick = () => {
        if (button.disabled) return;
        button.disabled = true;
        released.add(label);
        lastWish = copy;
        hint.textContent = copy;
        if (!manual) hint.animate([{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:650});
        if (released.size === wishes.length) {
          next.hidden=false;
          root.dispatchEvent(new Event('wishes-complete'));
          next.focus({preventScroll:true});
        }
      };
      row.append(button);
    });
  }
  return {show, all:()=>released.size === wishes.length};
}
