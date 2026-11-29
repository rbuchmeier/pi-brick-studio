const pieces = [
  [1,1,'Chalk','#e2dfd3'], [1,1,'Cherry','#e54c39'],
  [1,2,'Ocean blue','#428ad1'], [1,3,'Leaf green','#58a367'],
  [1,4,'Tangerine','#f18c38'], [2,3,'Lilac','#a68ac9'],
  [2,3,'Sunflower','#f7c442'], [2,4,'Teal','#439f9c'],
  [2,4,'Coral','#e97667'], [3,3,'Cobalt','#476ec2']
].map(([w,l,color,hex],digit)=>({w,l,color,hex,digit,name:w+' × '+l+(digit?' brick':' tile')}));
pieces[9].name='3 × 3 pad';
function shapeOptions(piece){
  return [
    {...piece, w:piece.l, lowerRowLength:1, name:piece.digit+'‑stud elbow'},
    {...piece, lowerRowLength:piece.l-1, name:piece.l+' + '+(piece.l-1)+' step brick'},
    {...piece, w:1, l:piece.digit, name:'1 × '+piece.digit+' straight brick'}
  ];
}
const options = new Map([5,7].map(digit=>[digit,shapeOptions(pieces[digit])]));
for(const [digit,variants] of options) pieces[digit]=variants[0];
