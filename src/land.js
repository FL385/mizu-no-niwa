// Every reachable square is shallow water. The stones form one continuous
// bottom, including the two passages outside the doors of the original pond.
export const WIDTH=51,DEPTH=51;
export const inBounds=(x,z)=>Math.abs(x)<=WIDTH&&Math.abs(z)<=DEPTH;
export const ground=(x,z)=>-.557;
export const floorType=()=> 'water';
export const home={x:1.273,z:9.791,tx:1.379,ty:.72,tz:0};
// A second shared entry under the tree, facing the opening between the eaves.
export const skyView={x:2.36,z:-.426,tx:.434,ty:2.34,tz:-3.22};
export const places=[
  ['niwa','水の庭',1.273,9.791,1.379,.72,0],
  ['soda','ラムネ',.24,6.56,0,.32,0],
  ['cat','三毛猫',2.495,-.075,.92,1.311,-1.834],
  ['ice','氷',.31,-8.371,0,.913,-12.382],
  ['mill','水車',-24.9,-29.54,-30.5,1.457,-34.12],
  ['garden','石庭',1,-33.6,.57,1.13,-42.4],
  ['bath','ゆ',26.3,-30.5,26,1.65,-40],
  ['books','古本',-13,3.74,-17.3,1.26,-.63],
  ['forest','竹影',-38.91,-7.838,-39.512,1.164,-10.986],
  ['lotus','睡蓮',-31.1,12.47,-30,.55,4.86],
  ['lily','縁側',-42.13,4.7,-33.6,.61,6.8],
  ['tea','茶房',-30.3,28.7,-31.2,1.14,35.9],
  ['rain','雨宿り',-10.81,10.06,-16.5,.8,10.21],
  ['fish','金魚',26.99,-8.92,32.51,.845,-10.36],
  ['light','光',14.67,7.86,14.38,1.074,-7.16],
  ['sun','ひまわり',30.92,13.817,32.09,1.11,20.44],
  ['market','夕涼み',2.961,28.868,1.602,1.074,39.079],
  ['shade','涼風',1.022,12.81,-.57,.68,19.21],
  ['stream','夏雲',39.5,33.8,30.5,1.16,37.8],
  ['west','水音',-46.57,-37.99,-41.6,1.11,-43.2],
  ['east','朝顔',45.776,-29.12,41.314,1.18,-34.4],
  ['south','月見',6.14,46.87,0,1.12,42.17],
].map(([id,kanji,x,z,tx,ty,tz])=>({id,kanji,x,z,tx,ty,tz}));
export const byId=Object.fromEntries(places.map(p=>[p.id,p]));
