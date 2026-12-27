# 材質の表：番号は うしろに 足す（web/mats.js も ここから 作る）。 名前:(Poly Havenの名前, 1枚の大きさm, 色を付けられるか(平均を そろえる), 彩度, 明るさ)
# 色を付けられる物は 平均の明るさを .5 に そろえて 入れ、描く時に 2倍する
MATS=[
('street','pavement_03',3.0,0,1.,1.1),('sett','cobblestone_square',2.2,0,.8,.95),('mosaic','patterned_paving_02',2.4,0,1.1,1.1),('plaza','rectangular_paving',3.2,0,.75,1.25),
('asphalt','asphalt_pit_lane',2.5,0,.6,1.),('conc','concrete_wall_008',3.,1,.6,1.),('curb','brushed_concrete',2.,1,.5,1.),('plaster','white_plaster_02',3.,1,.5,1.),
('wall','painted_plaster_wall',3.,1,.6,1.),('planks','white_planks_clean',1.6,1,.3,1.),('oldwood','weathered_planks',1.6,1,.7,1.),('oak','oak_wood_planks',1.6,0,1.,1.),
('deck','wood_planks_grey',1.8,1,.8,1.),('paint','green_metal_rust',1.6,1,.0,1.),('rust','rusty_metal_04',1.2,0,1.,1.),('plate','metal_plate',.8,1,.1,1.),
('corr','corrugated_iron',1.6,1,.3,1.),('brick','red_brick_03',1.5,0,1.,1.1),('rock','rock_face_03',3.2,1,.55,1.),('stone','stone_wall_04',2.4,0,.8,1.),
('slate','roof_slates_02',2.4,1,.5,1.),('tile','clay_roof_tiles_02',2.,1,.75,1.),('shingle','grey_roof_tiles_02',2.2,1,.5,1.),('grass','leafy_grass',2.4,0,1.,1.),
('sand','coast_sand_01',2.6,0,1.,1.25),('gravel','gravel_floor_02',1.6,1,.5,1.),('bark','bark_willow',1.1,0,.8,1.2),('terrazzo','terrazzo_tiles',2.,1,.4,1.),
('canvas','waffle_pique_cotton',.35,1,.0,1.),('linen','rough_linen',.5,1,.0,1.),('darkwood','dark_wooden_planks',1.8,0,.9,.9),('wallpaper','decrepit_wallpaper',2.4,1,.6,1.),
('marble','marble_01',2.,1,.35,1.),('leather','leather_white',.9,1,.0,1.),('leaves','forest_leaves_03',2.2,0,1.,1.),('peel','peeling_painted_wall',2.4,1,.15,1.),
('steel','blue_metal_plate',1.4,1,.0,1.),('mud','forrest_ground_01',2.4,0,1.,1.),('rubber','rubber_tiles',1.2,1,.1,1.),('ply','plywood',2.,0,1.,1.),
]
ID={m[0]:i for i,m in enumerate(MATS)}
