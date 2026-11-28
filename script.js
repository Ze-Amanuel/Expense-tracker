const form=document.querySelector("#transactionForm");
const description=document.querySelector("#description"),amount=document.querySelector("#amount");
const type=document.querySelector("#type"),category=document.querySelector("#category");
const container=document.querySelector("#transactions");
const icons={Food:"🍎",Transport:"↗",Shopping:"◇",Bills:"⌂",Education:"▤",Salary:"＋",Other:"•"};
let transactions=JSON.parse(localStorage.getItem("ledger-transactions")||"[]");
const money=value=>new Intl.NumberFormat("en-ET",{style:"currency",currency:"ETB"}).format(value);
function save(){localStorage.setItem("ledger-transactions",JSON.stringify(transactions));}
function render(){
  const income=transactions.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const expenses=transactions.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
  document.querySelector("#balance").textContent=money(income-expenses);
  document.querySelector("#income").textContent=money(income);
  document.querySelector("#expenses").textContent=money(expenses);
  container.innerHTML="";
  transactions.forEach(t=>{
    const row=document.createElement("article");row.className="transaction";
    const icon=document.createElement("span");icon.className="category-icon";icon.textContent=icons[t.category]||"•";
    const info=document.createElement("div");info.className="transaction-info";
    const name=document.createElement("div");name.className="transaction-name";name.textContent=t.description;
    const meta=document.createElement("div");meta.className="transaction-meta";meta.textContent=`${t.category} · ${new Date(t.date).toLocaleDateString()}`;
    info.append(name,meta);
    const value=document.createElement("strong");value.className=`transaction-amount ${t.type}`;value.textContent=`${t.type==="income"?"+":"−"} ${money(t.amount)}`;
    const remove=document.createElement("button");remove.className="remove";remove.type="button";remove.textContent="×";remove.setAttribute("aria-label","Delete transaction");
    remove.addEventListener("click",()=>{transactions=transactions.filter(item=>item.id!==t.id);save();render();});
    row.append(icon,info,value,remove);container.append(row);
  });
  document.querySelector("#empty").hidden=transactions.length>0;
}
form.addEventListener("submit",event=>{
  event.preventDefault();
  const value=Number(amount.value),msg=document.querySelector("#formMessage");
  if(!description.value.trim()||!Number.isFinite(value)||value<=0){msg.textContent="Enter a description and an amount greater than zero.";return;}
  transactions.unshift({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),description:description.value.trim(),amount:value,type:type.value,category:category.value,date:new Date().toISOString()});
  form.reset();msg.textContent="";save();render();
});
document.querySelector("#clearAll").addEventListener("click",()=>{
  if(transactions.length&&confirm("Delete all transactions? This cannot be undone.")){transactions=[];save();render();}
});
render();
