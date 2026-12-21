/* A layered, schematic spectrum. All geometry is drawn locally. */
(() => {
  const canvas = document.getElementById('spectrum');
  if (!canvas) return;
  const g = canvas.getContext('2d');
  const W = 840, H = 620;
  const pi = Math.PI;
  const exp = Math.exp, sin = Math.sin, cos = Math.cos, pow = Math.pow;
  const gauss = z => exp(-z*z);
  const clamp = a => Math.min(1,Math.max(0,a));
  const colors = [
    [0, [255,176,94]], [.21, [255,113,137]],
    [.43, [146,85,244]], [.63, [54,86,244]],
    [.85,[34,166,242]],[1,[23,195,193]]
  ];
  function rgb(t) {
    t=clamp(t);
    let i=0; while(colors[i+1][0]<t)i++;
    let [l,a]=colors[i],[r,b]=colors[i+1];
    return a.map((v,j)=>Math.round(v+(b[j]-v)*(t-l)/(r-l))).join(',');
  }
  const color = (t,a=1) => 'rgba('+rgb(t)+','+a+')';
  function draw(){
    const res=Math.min(3.25, Math.max(1.5, (canvas.clientWidth/W)*window.devicePixelRatio*1.45));
    canvas.width=Math.round(W*res);
    canvas.height=Math.round(H*res);
    g.scale(canvas.width/W,canvas.height/H);
    let seed=1135;
    const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
    function path(points,ink,width=.9,dash=[]){
      g.strokeStyle=ink;g.lineWidth=width;g.setLineDash(dash);
      g.beginPath(); for (const p of points)g.lineTo(...p);g.stroke();g.setLineDash([]);
    }
    function dot([x,y],r,ink){
      g.fillStyle=ink;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();
    }
    function plane(x,z,h=0){
      return [200+634*x-198*z,292+87*x+173*z-h];
    }
    function hill(x,z){
      const peak = (a,c,w) => a*gauss((x-c)/w);
      const amp = (c,w)=>gauss((z-c)/w);
      const back = peak(203*amp(.095,.138),.705+.2*z,.107+.03*z);
      const upper = peak(158*amp(.226,.103),.39-.03*z,.124);
      const main = peak(304*amp(.405,.204),.59+.05*cos(9*z),.127+.018*sin(z*13));
      const front = peak(200*amp(.663,.193),.295+.054*sin(8*z),.134);
      const near = peak(141*amp(.78,.142),.659+.102*cos(z*6),.123);
      const tail = peak(56*amp(.90,.14),.445+.04*sin(z*7),.145);
      return (back+upper+main+front+near+tail+26+16*sin(18*x+7*z)+12*sin(11*x-9*z)+5*cos(37*x+12*z))*pow(Math.abs(sin(x*pi)),.68);
    }
    function point(x,z) {return plane(x,z,hill(x,z))}
    function spectrum(z,a) {
      const grad=g.createLinearGradient(162-135*z,0,860-175*z,0);
      for (let k=0;k<=30;k++){
        let f=k/30, t=z*.83+.085+.42*(.5-f);
        grad.addColorStop(f,color(t,a*clamp(f*6)*clamp((1-f)*7)));
      }
      return grad;
    }
    g.lineJoin='round';g.lineCap='round';
    for(let j=0;j<=20;j++){
      let z=j/20;
      path([plane(0,z),plane(1,z)],'rgba(73,92,164,.19)',.75,j%5?[1,5]:[]);
      if (j%2===0) path([plane(z,0),plane(z,1)],'rgba(73,92,164,.19)',.75,j%5?[1,5]:[]);
    }
    for(let j=0;j<1600;j++){
      let x=rnd(),z=rnd();
      let h=hill(x,z)*(.95+.32*rnd())+Math.abs(58*(rnd()+rnd()-1));
      dot(plane(x,z,h),.25+.95*rnd(),color(z,.15+rnd()*.28));
    }
    const n=124, m=260;
    for(let i=0;i<=n;i++){
      let z=i/n;
      let pts=Array.from({length:m+1},(_,k)=>point(k/m,z));
      g.beginPath(); for(const p of pts)g.lineTo(...p);g.lineTo(...plane(1,z,0));g.lineTo(...plane(0,z,0));g.closePath();
      g.fillStyle='rgba(251,252,255,.27)';g.fill();
      g.fillStyle=spectrum(z,.066);g.fill();
      path(pts,spectrum(z,.87),i%4===0?1.25:.86);
    }
    for(let i=0;i<=38;i++) {
      for(let k=0;k<4;k++){
        let x=(i+.25*k)/38;
        if (x>1) continue;
        path([plane(x,1),plane(x,k?1.016:1.033)],'rgba(73,92,164,.28)',k?.65:.99);
      }
    }
  }
  draw();
  let frame;
  new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}).observe(canvas);
})();
