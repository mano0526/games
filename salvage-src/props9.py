# 練習場の 小物（props.py の 中で 動く）
crates('K1'); barrels('K2', ['Barrel_01', 'Barrel_02'], 2, 3, .6)
put('portable_generator', 12, 1.4, -5.6, 80); put('industrial_storage_cart', -11.6, 3.4, -16.6, 90); put('hand_truck', 11.9, 1.4, -8.6, 100)
for x, y, z, yaw in ((-12.2, 3.4, -18.8, 20), (-12.2, 3.68, -18.75, 32), (12, 3.4, -18.6, 60), (11.9, 1.4, 3.6, 12), (11.9, 1.68, 3.6, 18), (-11.9, 1.75, 2.4, 88), (-11.9, 1.75, 1, 92)): put('plastic_crate_01', x, y, z, yaw)
for x, y, z, yaw in ((-12.9, 3.0, 11, 90), (12.9, 5.9, -6.6, 90), (-6.6, 4.4, 12.3, 0), (6.6, 4.4, 12.3, 0)): put('lifebuoy', x, y, z, yaw)
for x in (-9, -6, -3, 3, 6, 9): put('old_tyre', x, -.6, 19.1, rng.uniform(-6, 6), 1.15, roll=.01)
put('old_tyre', 12, 1.5, 6.6, 30, 1.1, pitch=90); put('old_tyre', 12.02, 1.68, 6.62, 80, 1.1, pitch=88); put('old_tyre', 11.98, 1.86, 6.6, 10, 1.1, pitch=91)
