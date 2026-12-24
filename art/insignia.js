// 상대 진영의 직업에 붙이는 11×10 붉은 군기. 점은 투명.
window.Insignia=(()=>{
  const colors={k:'#3d122b',r:'#e32e41',w:'#fff1ac',s:'#9e1633'}
  const rows=[
    '..kkkkkkk..',
    'kkwwwwwwwkk',
    'krrrrrrrrrk',
    'krrrrwrrrrk',
    'krrrwwwrrsk',
    'krrrrwrrssk',
    '.krrrrrssk.',
    '..krrrssk..',
    '...krssk...',
    '....kkk....'
  ]
  return (c,x,y)=>rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++)if(colors[row[i]]){
      c.fillStyle=colors[row[i]];c.fillRect(x+i,y+j,1,1)
    }
  })
})()
