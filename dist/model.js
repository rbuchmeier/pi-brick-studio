// Extrude every footprint upward from its placement on the stud grid.
function makeBrick(piece, placement, index){
  const {x:ox,y:oy,z:oz,width}=placement;
  const depth=width===piece.l?piece.w:piece.l;
  const height=piece.height ?? (piece.digit===9||piece.digit===0?1/3:1);
  const elbow=piece.digit===5||piece.digit===7;
  const outline=elbow?[[0,0],[width,0],[width,1],[1,1],[1,depth],[0,depth]]:[[0,0],[width,0],[width,depth],[0,depth]];
  const vertex=(u,v,w)=>[ox+u,oy+v,oz+w];
  const colors={};
  const shade=factor=>{
    if(!colors[factor]){
      const channels=[1,3,5].map(i=>Math.min(255,Math.round(parseInt(piece.hex.slice(i,i+2),16)*factor)));
      colors[factor]='rgb('+channels.join(',')+')';
    }
    return colors[factor];
  };
  const faces=[];
  function face(points,color){
    faces.push({points,fill:shade(color),edge:shade(color*.83)});
  }
  // Wind surfaces outward in world coordinates, including the inside of each elbow.
  face(outline.map(([u,w])=>vertex(u,0,w)),.72);
  face(outline.map(([u,w])=>vertex(u,height,w)).reverse(),1.09);
  outline.forEach(([u,w],i)=>{
    const [uu,ww]=outline[(i+1)%outline.length];
    face([vertex(u,0,w),vertex(u,height,w),vertex(uu,height,ww),vertex(uu,0,ww)],w===ww?.99:.83);
  });
  const studs=[];
  for(let u=0;u<width;u++) for(let w=0;w<depth;w++){
    if(piece.digit===0||(elbow&&u>0&&w>0))continue;
    if(piece.smooth)continue;
    const ring=[];
    for(let i=0;i<12;i++){
      const a=-i*Math.PI/6;
      ring.push([u+.5+.29*Math.cos(a),w+.5+.29*Math.sin(a)]);
    }
    studs.push({base:ring.map(([a,b])=>vertex(a,height,b)),top:ring.map(([a,b])=>vertex(a,height+.14,b))});
  }
  return {index,placement,faces,studs,cap:shade(1.14),rim:shade(.87),center:vertex(width/2,height/2,depth/2)};
}
const sculptureBricks=layout.places.map((place,i)=>makeBrick(pieces[Number(birthdayDigits[i])],place,i));

// Both words sit flush on their decks. The deeper lower deck also carries
// four piers below the corners of the raised rear deck.
function standPart(name,x,y,z,width,depth,height,color){
  return makeBrick({l:width,w:depth,height,hex:color,smooth:true},{x,y,z,width},name);
}
function baseplate(name,x,y,z,width,depth,height){
  const part=standPart(name,x,y,z,width,depth,height,'#758ba4');
  part.faces[1].edge=part.faces[1].fill;
  part.grid={x,y:y+height,z,width,depth};
  return part;
}
const lowerDeck=baseplate('lower-deck',-19,-.6,-8,38,19,.6);
const upperDeck=baseplate('upper-deck',-18,5.5,1,36,10,.5);
const piers=[];
for(const x of [-17,15])for(const z of [2,8]){
  piers.push(standPart('pier-'+x+'-'+z,x,0,z,2,2,5.5,'#61768c'));
}
const stand=[lowerDeck,...piers,upperDeck];
const completeScene=[...stand,...sculptureBricks];

function renderBuild(rotation,count=sculptureBricks.length,tilt){
  const angle=(90-rotation)*Math.PI/180, sin=Math.sin(angle),cos=Math.cos(angle);
  const elevation=tilt===undefined?.015+.22*sin:tilt*Math.PI/180;
  const up=Math.sin(elevation),level=Math.cos(elevation);
  function camera([x,y,z]){
    const near=x*sin-(z-1)*cos;
    return [x*cos+(z-1)*sin,near*up-(y-6)*level,near*level+(y-6)*up];
  }
  // Frame the entire sculpture even while it is only partly assembled.
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const brick of completeScene)for(const face of brick.faces)for(const v of face.points){
    const [x,y]=camera(v);
    left=Math.min(left,x);right=Math.max(right,x);
    top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  const scale=Math.min(444/(right-left),226/(bottom-top));
  function project(v){
    const [x,y,z]=camera(v);
    return [240+scale*(x-(left+right)/2),135+scale*(y-(top+bottom)/2),z];
  }
  function facing(p){
    return (p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0])>0.001;
  }
  function polygon(points,fill,edge){
    const path=points.map(p=>p[0].toFixed(2)+','+p[1].toFixed(2)).join(' ');
    return '<polygon points="'+path+'" fill="'+fill+'" stroke="'+edge+'" stroke-width=".32" stroke-linejoin="round"/>';
  }
  // Batch studs by row. Neighbouring caps in a row are separated in screen
  // space; painting rows from back to front also works at grazing angles.
  function baseplateStuds(part){
    const grid=part.grid;
    const rowsAlongZ=Math.abs(sin)<Math.abs(cos);
    const rows=rowsAlongZ?grid.depth:grid.width;
    const cols=rowsAlongZ?grid.width:grid.depth;
    const backwards=rowsAlongZ?cos>0:sin<0;
    const radius=scale*.29;
    const rx=radius.toFixed(2),diameter=(2*radius).toFixed(2);
    const ry=Math.max(.01,radius*up).toFixed(2);
    const rise=(.14*scale*level).toFixed(2);
    const topArc='a'+rx+','+ry+' 0 1 1 '+diameter+',0a'+rx+','+ry+' 0 1 1 -'+diameter+',0z';
    const wall='h'+diameter+'v'+rise+'a'+rx+','+ry+' 0 0 1 -'+diameter+',0z';
    let html='';
    for(let r=0;r<rows;r++){
      const row=backwards?rows-1-r:r;
      let caps='',walls='';
      for(let c=0;c<cols;c++){
        const x=grid.x+.5+(rowsAlongZ?c:row);
        const z=grid.z+.5+(rowsAlongZ?row:c);
        const [px,py]=project([x,grid.y+.14,z]);
        const start='M'+(px-radius).toFixed(2)+','+py.toFixed(2);
        caps+=start+topArc;walls+=start+wall;
      }
      html+='<path d="'+walls+'" fill="'+part.rim+'"/><path d="'+caps+'" fill="'+part.cap+'" stroke="'+part.rim+'" stroke-width=".25"/>';
    }
    return html;
  }
  function byDepth(a,b){return a.depth-b.depth}
  const placed=sculptureBricks.slice(0,count);
  function depthOrder(bricks){
    return bricks.map(brick=>({brick,depth:camera(brick.center)[2]})).sort(byDepth).map(item=>item.brick);
  }
  // Letters occupy separate horizontal spans. Draw the farther letters first,
  // then work up each stack so a covered stud stays behind the next course.
  // Within a course, pieces set back from the letter's face are drawn first.
  function letterOrder(a,b){
    const p=a.placement,q=b.placement;
    return (p.letterX-q.letterX)*sin || p.y-q.y || (p.x-q.x)*sin || (q.z-p.z)*cos;
  }
  const lower=placed.filter(brick=>brick.placement.y<6).sort(letterOrder);
  const upper=placed.filter(brick=>brick.placement.y>=6).sort(letterOrder);
  // All piers sit behind the lower word when viewed from the front.
  const supports=depthOrder(piers);
  const ground=cos>=0?[...supports,...lower]:[...lower,...supports];
  const ordered=[lowerDeck,...ground,upperDeck,...upper];
  return ordered.map(brick=>{
    const surfaces=[];
    for(const {points,fill,edge} of brick.faces){
      const p=points.map(project);
      if(facing(p))surfaces.push({depth:p.reduce((n,v)=>n+v[2],0)/p.length,html:polygon(p,fill,edge)});
    }
    // Every stud is above the body. Even the back row is visible over its top face.
    const studSurfaces=[];
    for(const stud of brick.studs){
      const top=stud.top.map(project), base=stud.base.map(project);
      // At a level camera angle the cap is edge-on but the wall is visible.
      const rim=[];
      for(let i=0;i<top.length;i++){
        const j=(i+1)%top.length;
        const side=[base[i],base[j],top[j],top[i]];
        if(facing(side))rim.push(side);
      }
      const html=rim.map(p=>polygon(p,brick.rim,brick.rim)).join('')+(facing(top)?polygon(top,brick.cap,brick.rim):'');
      studSurfaces.push({depth:top.reduce((n,v)=>n+v[2],0)/top.length,html});
    }
    const attribute=typeof brick.index==='number'?'data-brick':'data-support';
    const body=surfaces.sort(byDepth).map(s=>s.html).join('');
    const studs=brick.grid?baseplateStuds(brick):studSurfaces.sort(byDepth).map(s=>s.html).join('');
    return '<g '+attribute+'="'+brick.index+'">'+body+studs+'</g>';
  }).join('');
}
