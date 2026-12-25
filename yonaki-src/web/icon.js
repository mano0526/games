// blender/icons.py が 作る。手で 直さない
const L=['b_miso', 'b_shio', 'b_shoyu', 'b_tonkotsu', 'beni', 'boil', 'bone', 'butter', 'bw2', 'chashu', 'corn', 'd_barrel', 'd_boom', 'd_buoy', 'd_cat', 'd_clock', 'd_dart', 'd_drf', 'd_duck', 'd_eleph', 'd_horse', 'd_katana', 'd_lamp', 'd_moni', 'd_pachira', 'd_phone', 'd_plant', 'd_shelf', 'd_vase', 'egg', 'fridge', 'jar', 'kiku', 'knife', 'lamp', 'menma', 'moyashi', 'naruto', 'negi', 'noodle', 'nori', 'pay', 'pot2', 's_beer', 's_don', 's_gyoza', 'seat', 'wash', 'win', 'zaru2'],C=8,R=7;
export const ic=(k,c='')=>{const i=L.indexOf(k);return i<0?`<i class="ic no ${c}"></i>`:`<i class="ic ${c}" style="background-position:${i%C/(C-1)*100}% ${(i/C|0)/Math.max(1,R-1)*100}%"></i>`};
export const ICR=[C,R];
