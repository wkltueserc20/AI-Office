
const start = Date.UTC(2026, 11, 15)
const dayMs = 86400000
const shapes = [
 ['拾光小夜燈',2],['月兔盆栽',2],['窗邊雪山畫',3],['檸檬汽水瓶',2],
 ['微型火車',3],['午後小茶壺',2],['夜空望遠鏡',3],['旋轉唱片機',3]
]
const editions = [
 ['暖光','#f9bc59','#fff0a9'],['薄荷','#5bab86','#bce6ad'],['莓果','#d67382','#ffd3d3'],
 ['海藍','#5893b9','#c6eff6'],['紫藤','#9a81bb','#f1d7ff'],['琥珀','#d87748','#ffd096']
]
export function taipeiDay(time = Date.now()) {
 return new Date(time).toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'})
}
export function shopDay(date) {
 return Math.floor((Date.parse(taipeiDay(date)+'T00:00:00Z')-start)/dayMs)
}
export function dailyItem(id) {
 if(!Number.isSafeInteger(id)||id<0)return null
 const kind=id%shapes.length, [title,cost]=shapes[kind]
 const batch=Math.floor(id/shapes.length), [edition,color,light]=editions[batch%editions.length]
 return {id,kind,cost,color,light,date:new Date(start+id*dayMs).toISOString().slice(0,10),
  name:batch===0?title:title+'・'+edition+(batch>=editions.length?' '+(1+Math.floor(batch/editions.length)):'')}
}
