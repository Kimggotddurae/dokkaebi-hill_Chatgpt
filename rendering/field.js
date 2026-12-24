window.Field=(()=>{
  const scene=Art.make(400,228),c=document.getElementById('world').getContext('2d')
  c.imageSmoothingEnabled=false
  let last=0
  // 마지막으로 그린 아군의 위치를 쓴다. 전투 판정과 분리하고 겹친 경우 앞줄부터 확인한다.
  const allies=[]
  function heroAt(clientX,clientY){
    const area=c.canvas.getBoundingClientRect()
    const x=(clientX-area.left)*c.canvas.width/area.width,y=(clientY-area.top)*c.canvas.height/area.height
    for(let j=allies.length-1;j>=0;j--){
      const a=allies[j]
      if(Math.abs(x-a.x)<=a.h/2&&y>=a.y-a.h&&y<=a.y+2)return a.i
    }
    return -1
  }
  function paint(b,time){
    if(Journey.chapter(b.s.stage)!==last){
      last=Journey.chapter(b.s.stage)
      const g=scene.getContext('2d');g.save();paintLandscape(g,last);g.restore()
    }
    c.save()
    allies.length=0
    const shake=Effects.shake
    const shiftX=Math.round(shake*Math.cos(shake*12)),shiftY=Math.round(shake*Math.sin(shake*9))
    if(shake){
      c.drawImage(scene,0,0)
      c.translate(shiftX,shiftY)
    }
    c.drawImage(scene,0,0)
    Impact.distort(c,scene)
    const particles=Impact.enabled('particles')
    if(particles)for(let i=0;i<32;i++){
      const x=Math.round((i*117+time*(7+i%8)+6*Math.sin(time+i))%414)
      const y=Math.round((i*127+time*(10+i%5))%208)
      c.fillStyle=last>=8?'#ffe190':i%3?'#ffe3ec':'#ff98ba'
      c.fillRect(x,y,2,1)
      if(i%2===0)c.fillRect(x+1,y-1,1,1)
    }
    Effects.draw(c,true)
    const units=[...b.units].sort((u,v)=>u.y-v.y)
    for(const u of units){
      if(u.hp<=0)continue
      let x=Math.round(u.x),y=Math.round(u.y),w=Math.round(14*u.scale)
      c.fillStyle='#53342950';c.fillRect(x-w,y-3,2*w,5);c.fillRect(x-w+4,y-4,2*w-8,7)
    }
    for(const u of units){
      const dead=u.hp<=0?b.time-u.death:0
      if(dead>.38)continue
      const step=time*(u.mode==='walk'?15:3.3)+u.i*1.3
      let x=u.x,y=u.y-Math.max(0,Math.sin(step))*(u.mode==='walk'?3:1.5)
      if(u.id==='ghost')y-=3+Math.sin(step)*2
      const f=u.face,pose=u.punch>0?'attack':u.hurt>0?'hurt':u.mode==='walk'&&Math.sin(step)>0?'walk':'idle'
      if(u.punch>0)x+=f*Math.sin(u.punch*15)*7
      if(u.wind>0)x-=f*3
      const reaction=Impact.pose(u)
      if(reaction){x+=reaction.x;y+=reaction.y}
      const scale=u.scale,ht=Math.round(32*scale)
      const xx=Math.round(x),yy=Math.round(y)
      if(!u.enemy&&u.hp>0)allies.push({i:u.i,x:xx+shiftX,y:yy+shiftY,h:ht})
      if(particles&&u.mode==='walk'&&u.sprint&&!dead){
        c.save();c.globalAlpha=.27
        c.translate(xx-11*f,yy)
        c.scale(f*scale,scale);c.translate(-16,-32)
        drawActor(c,u.id,'walk',u.level>=3)
        c.restore()
      }
      c.save();c.translate(xx,yy)
      if(dead)c.globalAlpha=Math.max(0,1-dead*2.65)
      if(particles&&u.wind>0&&u.special){
        c.fillStyle='#fff1a5aa'
        for(let i=0;i<10;i++)c.fillRect(Math.round(17*Math.cos(i*2)),-Math.round((time*68+17*i)%40),2,3)
      }
      if(u.shield>0){
        c.strokeStyle='#6ffcfc';c.lineWidth=1;c.beginPath();c.arc(0,-16,21,0,6.29);c.stroke()
      }
      c.scale(f*scale*(u.wind>0?1.06:1),scale*(u.wind>0?.87:1)*(1-dead*.95))
      c.translate(-16,-32)
      if(reaction?.flash)c.filter='brightness(0) invert(1)'
      drawActor(c,u.id,pose,u.level>=3)
      c.restore()
      if(!dead&&!u.boss){
        const w=23
        const bx=Math.round(u.x-w/2),by=Math.round(u.y-ht-6)-(u.id==='ghost'?5:0)
        const coversFace=units.some(other=>other!==u&&other.hp>0&&Math.abs(other.x-u.x)<22&&Math.abs(by+2-(other.y-other.scale*20))<11*other.scale)
        if(u.rival)Insignia(c,bx+w-2,by-3)
        if(coversFace)continue
        c.fillStyle='#292132';c.fillRect(bx,by,w,5)
        c.fillStyle='#622e40';c.fillRect(bx+1,by+1,w-2,3)
        c.fillStyle=u.enemy?'#e54b4d':'#23b96d';c.fillRect(bx+1,by+1,Math.ceil((w-2)*u.hp/u.max),3)
        c.fillStyle=u.enemy?'#ff9e83':'#98ff9a';c.fillRect(bx+1,by+1,Math.ceil((w-2)*u.hp/u.max),1)
        if(u.shield>0){c.fillStyle='#a4fbff';c.fillRect(bx+1,by+4,Math.min(w-2,Math.ceil((w-2)*u.shield/u.max)),1)}
      }
    }
    Effects.draw(c,false);c.restore()
  }
  return {paint,heroAt}
})()
