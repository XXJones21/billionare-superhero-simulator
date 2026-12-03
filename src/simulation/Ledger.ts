export interface Transaction {id:string;time:number;reason:string;personal:number;company:number}
export class Ledger {
 personal=20_000_000; company=250_000_000; budget=2_000_000;
 stake=7_900_000_000; assets=100_000_000; liabilities=20_000_000;
 entries:Transaction[]=[];
 get netWorth(){return this.personal+this.stake+this.assets-this.liabilities;}
 spend(id:string,time:number,amount:number,reason:string,budgeted=true) {
  if(!Number.isFinite(amount)||amount<0||this.entries.some(e=>e.id===id)||amount>this.company||(budgeted&&amount>this.budget))return false;
  this.company-=amount;if(budgeted)this.budget-=amount;this.entries.push({id,time,reason,personal:0,company:-amount});return true;
 }
 contribute(id:string,time:number,amount:number) {
  if(!Number.isFinite(amount)||amount<=0||amount>this.personal||this.entries.some(e=>e.id===id))return false;
  this.personal-=amount;this.company+=amount;
  // Fixed ownership valuation is deliberately unchanged until an authored review.
  this.entries.push({id,time,reason:'Founder contribution',personal:-amount,company:amount});return true;
 }
}
