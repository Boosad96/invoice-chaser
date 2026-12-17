// This closure is also serialized into the standalone tools. Integer cents
// and decimal ratios keep rounding independent of the browser's binary floats.
export function finance() {
  function decimal(v) {
    if(!Number.isFinite(v) || v<0 || v>1e12) throw RangeError('Check the amount');
    const [base,exponent='0']=String(v).split('e');
    const [whole,fraction='']=base.split('.');
    return [BigInt(whole+fraction),10n**BigInt(fraction.length-Number(exponent))];
  }
  function ratio(n,d) {
    const rounded=(2n*n+d)/(2n*d);
    if(rounded>9007199254740991n) throw RangeError('Amount too large');
    return Number(rounded);
  }
  function cents(n) {
    const [a,b]=decimal(n);
    return ratio(100n*a,b);
  }
  function portion(base,percent,multiplier=1,divisor=1) {
    const [a,b]=decimal(percent);
    return ratio(BigInt(base)*a*BigInt(multiplier),100n*b*BigInt(divisor));
  }
  function line(q,r) {
    const [units,scale]=decimal(q);
    return ratio(units*BigInt(cents(r)),scale);
  }
  function late(balance,days,rate,flat,grace) {
    const chargeable=Math.max(0,Math.floor(days)-Math.max(0,Math.floor(grace)));
    const monthsStarted=Math.ceil(chargeable/30),principal=cents(balance);
    return {chargeable,monthsStarted,fee:chargeable?cents(flat)/100:0,
      intDaily:portion(principal,rate,chargeable,30)/100,intMonthly:portion(principal,rate,monthsStarted)/100};
  }
  function budget(values,rate) {
    if(!values.length || rate>100) throw RangeError('Check income and rate');
    const amounts=values.map(cents), min=Math.min(...amounts);
    const tax=portion(min,rate),left=min-tax,needs=portion(left,50),wants=portion(left,30);
    const avg=ratio(amounts.reduce((n,v)=>n+BigInt(v),0n),BigInt(values.length));
    return {lowest:min/100,avg:avg/100,tax:tax/100,needs:needs/100,wants:wants/100,
      savings:(left-needs-wants)/100,buffer:(avg-min)/100};
  }
  function week(date,today) {
    const start=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
    const index=Math.floor((Date.parse(date+'T00:00:00Z')-start)/604800000);
    return index>12?-1:Math.max(0,index);
  }
  function forecast(today,income,costs,invs,outs) {
    const weeks=Array.from({length:13},()=>({inn:cents(income),out:costs.reduce((n,x)=>n+cents(x),0)}));
    let ignored=0;
    for(const [list,key] of [[invs,'inn'],[outs,'out']]) for(const row of list){
      const i=week(row.date,today);
      if(i<0) ignored++;
      else weeks[i][key]+=cents(row.amt);
    }
    return {weeks:weeks.map(w=>({inn:w.inn/100,out:w.out/100})),ignored};
  }
  function expense(amount,pct) {return portion(cents(amount),100*pct)/100;}
  function field(s) {
    return '"'+String(s).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
  }
  return {cents,line,portion,late,budget,forecast,expense,field,week};
}
export const math=finance();
