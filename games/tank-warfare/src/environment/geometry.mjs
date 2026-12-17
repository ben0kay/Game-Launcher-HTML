import * as T from 'three';
export function batch(scene,geometry,material,entries,{shadow=true}={}){
 if(!entries.length)return null;const mesh=new T.InstancedMesh(geometry,material,entries.length),o=new T.Object3D();
 for(let i=0;i<entries.length;i++){const e=entries[i];o.position.set(e.x,e.y,e.z);o.rotation.set(e.rx||0,e.yaw||0,e.rz||0);o.scale.set(e.sx??1,e.sy??1,e.sz??1);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);if(e.color)mesh.setColorAt(i,new T.Color(e.color));}
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);return mesh;
}
export function combine(geometries){
 const p=[],n=[],uv=[];
 for(const source of geometries){const g=source.index?source.toNonIndexed():source;for(const [name,dest] of [['position',p],['normal',n],['uv',uv]]){const a=g.getAttribute(name);for(let i=0;i<a.array.length;i++)dest.push(a.array[i]);}if(g!==source)g.dispose();source.dispose();}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();return g;
}
