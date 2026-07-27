export type NumberTransformation={type:'add-block';from:number;amount:number;result:number}|{type:'combine';values:number[];result:number}|{type:'split';source:number;results:number[]};
export const validateTransformation=(t:NumberTransformation)=>t.type==='add-block'?t.from+t.amount===t.result:t.type==='combine'?t.values.reduce((a,b)=>a+b,0)===t.result:t.results.reduce((a,b)=>a+b,0)===t.source;
