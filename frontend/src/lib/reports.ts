import { statusOf, STATUS_LABEL, toCSV, type StockState } from './stock-logic';
export function reportRows(data: StockState, type: string): (string | number)[][] {
 if(type==='movimentacoes') return [['Produto','Tipo','Quantidade','Data'], ...data.moves.map(m=>[data.products.find(p=>p.id===m.pid)?.nome ?? 'Produto removido',m.tipo==='in'?'Entrada':'Saída',m.qty,m.date])];
 if(type==='categorias') {
 const groups=new Map<string,{qty:number;value:number;products:number}>();
 data.products.forEach(p=>{const g=groups.get(p.cat)??{qty:0,value:0,products:0};g.qty+=p.qty;g.value+=p.qty*p.price;g.products++;groups.set(p.cat,g);});
 return [['Categoria','Produtos','Unidades','Valor (R$)'],...Array.from(groups,([cat,g])=>[cat,g.products,g.qty,g.value.toFixed(2)])];
 }
 const products=type==='critico'?data.products.filter(p=>statusOf(p)!=='normal'):data.products;
 return [['Produto','Categoria','Quantidade','Mínimo','Preço (R$)','Valor (R$)','Status'],...products.map(p=>[p.nome,p.cat,p.qty,p.min,p.price.toFixed(2),(p.qty*p.price).toFixed(2),STATUS_LABEL[statusOf(p)]])];
}
export function downloadReport(rows:(string|number)[][],name:string){ const url=URL.createObjectURL(new Blob(['\ufeff'+toCSV(rows)],{type:'text/csv;charset=utf-8'})); const a=document.createElement('a');a.href=url;a.download=`smartstock-${name}.csv`;a.click();URL.revokeObjectURL(url); }
