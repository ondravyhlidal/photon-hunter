// Approximate J2000 right ascension and declination in degrees, followed by visual magnitude.
export const constellations = {
  ursa:{
    name:'Big Dipper in Ursa Major',
    stars:{
      Dubhe:[165.932,61.751,1.8], Merak:[165.460,56.382,2.4],
      Phecda:[178.458,53.695,2.4], Megrez:[183.857,57.033,3.3],
      Alioth:[193.507,55.960,1.8], Mizar:[200.981,54.925,2.2],
      Alkaid:[206.885,49.313,1.9]
    },
    lines:[['Dubhe','Merak','Phecda','Megrez','Dubhe'],['Megrez','Alioth','Mizar','Alkaid']]
  },
  orion:{
    name:'Orion with its belt and sword',
    stars:{
      Betelgeuse:[88.793,7.407,0.5], Bellatrix:[81.283,6.350,1.6],
      Mintaka:[83.002,-.299,2.2], Alnilam:[84.053,-1.202,1.7], Alnitak:[85.190,-1.943,1.8],
      Rigel:[78.634,-8.202,0.1], Saiph:[86.939,-9.670,2.1], Meissa:[83.784,9.934,3.4],
      SwordNorth:[83.785,-4.838,4.6], SwordCenter:[83.819,-5.390,4.0], SwordSouth:[83.858,-5.910,2.8]
    },
    lines:[['Meissa','Bellatrix','Mintaka','Rigel','Saiph','Alnitak','Betelgeuse','Meissa'],
      ['Mintaka','Alnilam','Alnitak'],['Alnilam','SwordNorth','SwordCenter','SwordSouth']]
  },
  taurus:{
    name:'Taurus with the Hyades, two horns, and the Pleiades',
    stars:{
      Aldebaran:[68.980,16.509,.9], Gamma:[64.948,15.627,3.7], Delta:[65.734,17.543,3.8],
      Epsilon:[67.154,19.180,3.5], Theta:[67.166,15.871,3.4],
      Elnath:[81.573,28.608,1.7], Zeta:[84.411,21.143,3.0],
      Alcyone:[56.871,24.105,2.9], Atlas:[57.291,24.053,3.6],
      Electra:[56.219,24.113,3.7], Maia:[56.457,24.368,3.9], Merope:[56.581,23.949,4.2]
    },
    lines:[['Elnath','Epsilon','Delta','Gamma','Theta','Aldebaran','Zeta']]
  },
  cygnus:{
    name:'Cygnus and the Northern Cross',
    stars:{Deneb:[310.358,45.280,1.25],Sadr:[305.557,40.257,2.23],Gienah:[311.553,33.970,2.48],
      Delta:[296.243,45.131,2.87],Albireo:[292.680,27.960,3.05],Zeta:[318.234,30.227,3.21],Iota:[292.427,51.729,3.79]},
    lines:[['Deneb','Sadr','Albireo'],['Iota','Delta','Sadr','Gienah','Zeta']]
  },
  cassiopeia:{
    name:'Cassiopeia’s five-star W',
    stars:{Caph:[2.295,59.150,2.28],Schedar:[10.127,56.537,2.24],Gamma:[14.177,60.717,2.47],
      Ruchbah:[21.454,60.235,2.68],Segin:[28.599,63.670,3.37]},
    lines:[['Caph','Schedar','Gamma','Ruchbah','Segin']]
  },
  scorpius:{
    name:'Scorpius with Antares and its hooked tail',
    stars:{Dschubba:[240.083,-22.622,2.32],Acrab:[241.359,-19.806,2.56],Pi:[239.713,-26.114,2.89],
      Antares:[247.352,-26.432,1.06],Tau:[248.971,-28.216,2.82],Epsilon:[252.541,-34.293,2.29],
      Mu:[252.967,-38.047,3.00],Zeta:[253.646,-42.362,3.63],Eta:[258.039,-43.239,3.33],
      Sargas:[264.330,-42.998,1.86],Iota:[266.897,-40.127,3.03],Kappa:[265.622,-39.030,2.41],
      Shaula:[263.402,-37.103,1.62],Lesath:[262.691,-37.296,2.69]},
    lines:[['Acrab','Dschubba','Pi'],['Dschubba','Antares','Tau','Epsilon','Mu','Zeta','Eta','Sargas','Iota','Kappa','Shaula','Lesath']]
  }
};

export function projectStars(constellation,width,height,padding=18) {
  const values=Object.values(constellation.stars);
  const average=column=>values.reduce((sum,star)=>sum+star[column],0)/values.length;
  const radians=Math.PI/180;
  const centerRA=average(0)*radians, centerDec=average(1)*radians;
  const projected=Object.entries(constellation.stars).map(([name,[ra,dec,magnitude]])=>{
    const delta=ra*radians-centerRA, latitude=dec*radians;
    const denominator=Math.sin(centerDec)*Math.sin(latitude)+Math.cos(centerDec)*Math.cos(latitude)*Math.cos(delta);
    const east=Math.cos(latitude)*Math.sin(delta)/denominator;
    const north=(Math.cos(centerDec)*Math.sin(latitude)-Math.sin(centerDec)*Math.cos(latitude)*Math.cos(delta))/denominator;
    return {name,x:-east,y:-north,magnitude};
  });
  const xs=projected.map(star=>star.x), ys=projected.map(star=>star.y);
  const left=Math.min(...xs), right=Math.max(...xs), top=Math.min(...ys), bottom=Math.max(...ys);
  const scale=Math.min((width-2*padding)/(right-left),(height-2*padding)/(bottom-top));
  return Object.fromEntries(projected.map(({name,x,y,magnitude})=>[name,{
    x:width/2+(x-(left+right)/2)*scale,
    y:height/2+(y-(top+bottom)/2)*scale,
    magnitude
  }]));
}
