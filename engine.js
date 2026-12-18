// Motor de cálculo IRPF (régimen común). Datos: Manual práctico IRPF 2025 (AEAT), Ley 35/2006, Ley 5/2025, RD-ley 5/2026.
const ESC_EST=[[0,9.5],[12450,12],[20200,15],[35200,18.5],[60000,22.5],[300000,24.5]];
const ESC_AHO=[[0,9.5],[6000,10.5],[50000,11.5],[200000,13.5],[300000,15]]; // estatal y autonómica (mismas)
const CCAA={
 and:{n:'Andalucía',e:[[0,9.5],[13000,12],[21100,15],[35200,18.5],[60000,22.5]],m:[5790,1200,1460,[2510,2820,4170,4700],2920,1200,1460,3130,9390,3130]},
 ara:{n:'Aragón',e:[[0,9.5],[13072.5,12],[21210,15],[36960,18.5],[52500,20.5],[60000,23],[80000,24],[90000,25],[130000,25.5]]},
 ast:{n:'Principado de Asturias',e:[[0,9],[12450,12],[17707.2,14],[33007.2,19.2],[53407.2,21.5],[70000,22.5],[90000,25],[175000,26]],m:[6105,1265,1540,[2640,2970,4400,4950],3080,1265,1540,3300,9900,3300]},
 bal:{n:'Illes Balears',e:[[0,9],[10000,11.25],[18000,14.25],[30000,17.5],[48000,19],[70000,21.75],[90000,22.75],[120000,23.75],[175000,24.75]],m:[5550,1265,1540,[2400,2970,4400,4950],2800,1265,1540,3300,9900,3300]},
 can:{n:'Canarias',e:[[0,9],[13748,11.5],[19422,14],[35924,18.5],[57566,23.5],[93268,25],[123745,26]],m:[5606,1162,1414,[2424,2727,4040,4545],2828,1162,1414,3030,9090,3030]},
 cnt:{n:'Cantabria',e:[[0,8.5],[13000,11],[21000,14.5],[35200,18],[60000,22.5],[90000,24.5]]},
 clm:{n:'Castilla-La Mancha',e:[[0,9.5],[12450,12],[20200,15],[35200,18.5],[60000,22.5]]},
 cyl:{n:'Castilla y León',e:[[0,9],[12450,12],[20200,14],[35200,18.5],[53407.2,21.5]]},
 cat:{n:'Cataluña',e:[[0,9.5],[12500,12.5],[22000,16],[33000,19],[53000,21.5],[90000,23.5],[120000,24.5],[175000,25.5]]},
 ext:{n:'Extremadura',e:[[0,8],[12450,10],[20200,16],[24200,17.5],[35200,21],[60000,23.5],[80200,24],[99200,24.5],[120200,25]]},
 gal:{n:'Galicia',e:[[0,9],[12985.35,11.65],[21068.6,14.9],[35200,18.4],[60000,22.5]],m:[5789,1199,1460,[2503,2816,4172,4694],2920,1199,1460,3129,9387,3129]},
 mad:{n:'Comunidad de Madrid',e:[[0,8.5],[13362.22,10.7],[19004.63,12.8],[35425.68,17.4],[57320.4,20.5]],m:[5956.65,1234.26,1502.58,[2575.85,2897.83,4400,4950],3005.16,1234.26,1502.58,3219.81,9659.44,3219.81]},
 mur:{n:'Región de Murcia',e:[[0,9.5],[12450,11.2],[20200,13.3],[34000,17.9],[60000,22.5]]},
 rio:{n:'La Rioja',e:[[0,8],[12450,10.6],[20200,13.6],[35200,17.8],[40000,18.3],[50000,19],[60000,24.5],[120000,27]]},
 val:{n:'Comunitat Valenciana',e:[[0,9],[12000,12],[22000,15],[32000,17.5],[42000,20],[52000,22.5],[62000,25],[72000,26.5],[100000,27.5],[150000,28.5],[200000,29.5]],m:[6105,1265,1540,[2640,2970,4400,4950],3080,1265,1540,3300,9900,3300]},
};
// mínimo: [contrib, +65, +75, [desc1..4+], <3, asc65, asc75, disc33, disc65, asistencia]
const MIN_EST=[5550,1150,1400,[2400,2700,4000,4500],2800,1150,1400,3000,9000,3000];
const r2=x=>Math.round(x*100)/100;
function escala(t,b){if(b<=0)return 0;let c=0;for(let i=0;i<t.length;i++){const lo=t[i][0],hi=i+1<t.length?t[i+1][0]:Infinity;if(b>lo)c+=(Math.min(b,hi)-lo)*t[i][1]/100;}return c}
function minimo(m,d){let mc=m[0];if(d.edad>=65)mc+=m[1];if(d.edad>=75)mc+=m[2];
 let md=0;for(let i=0;i<d.hijos;i++)md+=m[3][Math.min(i,3)];md+=Math.min(d.menores3,d.hijos)*m[4];if(d.hijosCompartidos)md/=2;
 let ma=d.asc65*m[5]+d.asc75*(m[5]+m[6]);
 let mdis=0;if(d.disc==33)mdis=m[7];if(d.disc==65)mdis=m[8];if(d.disc==65||d.asistencia)mdis+=m[9]*(d.asistencia||d.disc==65?1:0);
 return{total:mc+md+ma+mdis,mc,md,ma,mdis}}
function rep81(d,x){return d.hijosCompartidos?x/2:x}
function smiDed(year){return year==2026?{max:590.89,lim:17094,top:20048.45}:{max:340,lim:16576,top:18276}}
function calcular(d){
 const o={};const yr=+d.year;
 // Trabajo
 const gastosAE=d.ss+Math.min(d.sindicato,500);
 const rntPrevio=Math.max(0,d.trabajo-gastosAE);
 const otrasRentas=d.alqIng-d.alqGas+d.actividad+d.intereses+d.ganancias;
 const noLab=Math.min(d.noLaboral||0,d.trabajo);
 let red=0;
 if(d.trabajo>0&&otrasRentas<=6500){const R=rntPrevio;
  if(R<=14852)red=7302;else if(R<=17673.52)red=7302-1.75*(R-14852);else if(R<19747.5)red=2364.34-1.14*(R-17673.52);}
 const otrosG=d.trabajo>0?2000:0;
 o.rntReducido=Math.max(0,rntPrevio-otrosG-red);o.redTrabajo=Math.min(red,Math.max(0,rntPrevio-otrosG));o.otrosGastos=Math.min(otrosG,rntPrevio);
 // Inmuebles alquilados (vivienda): reducción % sobre rendimiento neto positivo
 let alq=d.alqIng-d.alqGas;if(alq>0)alq*=1-d.alqRed/100;o.alquiler=alq;
 o.big=Math.max(0,o.rntReducido+alq+d.actividad);
 // Ahorro con compensación cruzada del 25 %
 let A=d.intereses,B=d.ganancias;
 if(A<0&&B>0){const c=Math.min(-A,B*0.25);B-=c;A=0}else if(B<0&&A>0){const c=Math.min(-B,A*0.25);A-=c;B=0}
 o.bia=Math.max(0,A)+Math.max(0,B);
 // Reducción planes de pensiones
 const limPP=0.3*(o.rntReducido+Math.max(0,d.actividad));
 const aport=Math.min(d.ppIndiv,1500)+Math.min(d.ppEmpresa,8500);
 o.redPP=Math.min(aport,limPP,o.big);
 o.blg=o.big-o.redPP;o.bla=o.bia;
 const c=CCAA[d.ccaa];
 const me=minimo(MIN_EST,d),ma=minimo(c.m||MIN_EST,d);o.minEst=me;o.minAut=ma;
 function cuota(escG,MPF){let g,a;if(o.blg>=MPF){g=escala(escG,o.blg)-escala(escG,MPF);a=escala(ESC_AHO,o.bla)}
  else{g=0;const resto=MPF-o.blg;a=escala(ESC_AHO,o.bla)-escala(ESC_AHO,Math.min(resto,o.bla))}g=r2(Math.max(0,g));a=r2(Math.max(0,a));return{g,a,t:r2(g+a)}}
 o.ciE=cuota(ESC_EST,me.total);o.ciA=cuota(c.e,ma.total);
 o.cuotaIntegra=o.ciE.t+o.ciA.t;
 // Deducciones
 const viv=Math.min(d.vivienda,9040);o.dedVivE=viv*0.075;o.dedVivA=viv*0.075;
 const blTot=o.blg+o.bla;
 let don=Math.min(d.donativos,250)*0.8+Math.max(0,d.donativos-250)*(d.donRecurrente?0.45:0.40);
 const donLimBase=Math.min(d.donativos,blTot*0.10);// límite 10% base liquidable
 if(d.donativos>donLimBase){don=Math.min(donLimBase,250)*0.8+Math.max(0,donLimBase-250)*(d.donRecurrente?0.45:0.40)}
 o.dedDon=don;
 // Alquiler de vivienda habitual, régimen transitorio (contrato anterior a 2015): 10,05 %
 const biT=o.big+o.bia;let baseAlqT=biT<=17707.2?9040:biT<24107.2?9040-1.4125*(biT-17707.2):0;
 o.dedAlqT=d.alqAnt2015?Math.min(d.alqPagado||0,baseAlqT)*0.1005:0;
 o.clE=Math.max(0,o.ciE.t-o.dedVivE-o.dedDon-o.dedAlqT/2);
 const _dedReg=(typeof dedAutonomicas==='function'?dedAutonomicas:require('./ded.js').dedAutonomicas)(d,o);
 o.dedReg=_dedReg;o.dedRegTot=_dedReg.reduce((a,b)=>a+b.x,0);
 const disponibleA=Math.max(0,o.ciA.t-o.dedVivA-o.dedAlqT/2);o.dedRegApl=Math.min(o.dedRegTot,disponibleA);
 o.clA=disponibleA-o.dedRegApl;
 o.cuotaLiquida=o.clE+o.clA;
 // Deducción para perceptores del SMI (DA 61ª LIRPF)
 const s=smiDed(yr);let smi=0;const otrasNoExentas=otrasRentas+noLab;const lab=d.trabajo-noLab;o.smiBase=lab;
 if(lab>0&&lab<s.top&&otrasNoExentas<=6500){smi=lab<=s.lim?s.max:s.max-0.2*(lab-s.lim);
  const bi=o.big+o.bia;const parte=bi>0?o.cuotaIntegra*Math.min(1,o.rntReducido/bi):0;smi=Math.max(0,Math.min(smi,parte));}
 o.dedSMI=r2(Math.min(smi,o.cuotaLiquida));
 o.cuotaFinal=o.cuotaLiquida-o.dedSMI;
 o.retenciones=d.retTrabajo+d.retCapital+d.retOtras;
 // Deducciones familiares del art. 81 bis (maternidad, familia numerosa, discapacidad a cargo): se cobran aunque no haya cuota
 const mat=d.mujer?Math.min(100*(d.mesesMat||0),1200*Math.max(d.menores3,0)||100*(d.mesesMat||0)):0;
 const guard=d.mujer?Math.min(d.guarderia||0,1000*Math.max(1,d.menores3)):0;
 const fnx=d.fn?(d.fn==2?2400:1200)+600*Math.max(0,d.hijos-(d.fn==2?5:3)):0;
 o.ded81=mat+guard+rep81(d,fnx)+1200*(d.discCargo||0);o.anticipado=d.anticipado||0;
 o.resultado=o.cuotaFinal-o.retenciones-o.ded81+o.anticipado;
 o.tipoMedio=(d.trabajo+d.alqIng+d.actividad+Math.max(0,d.intereses)+Math.max(0,d.ganancias))>0?o.cuotaFinal/(d.trabajo+Math.max(0,d.alqIng-d.alqGas)+Math.max(0,d.actividad)+Math.max(0,d.intereses)+Math.max(0,d.ganancias))*100:0;
 // Obligación de declarar (orientativo)
 const limTrab=d.varios?15876:22000;
 o.obligado=d.actividad!==0||d.reta||d.trabajo>limTrab||(d.intereses+Math.max(0,d.ganancias))>1600||(d.alqIng>0&&(d.trabajo+d.alqIng+d.intereses)>1000&&d.alqIng>1000);
 return o}
if(typeof module!=='undefined')module.exports={calcular,escala,ESC_EST,CCAA};
