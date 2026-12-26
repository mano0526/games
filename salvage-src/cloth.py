# 服の しわ：Blender の布シミュレーションで 体より少し大きい布を たるませる
from sdf import *
def clothify(name, fn, inner, lo, hi, pin, grow=.16, frames=34, vox=.0095, seed=1):
    """fn=服の形、inner=中の体（布がめりこまない）、pin(v)→0..1 固定の強さ。戻り値：（もとの形, たるんだ形, 面）どちらも同じ番号"""
    fresh(); s = bpy.context.scene; v, f = mesh(fn, lo, hi, .006); o = mkobj(name, v, f); active(o); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox; m.use_smooth_shade = True; bpy.ops.object.modifier_apply(modifier='r'); m = o.modifiers.new('sm', 'SMOOTH'); m.factor = .5; m.iterations = 3; bpy.ops.object.modifier_apply(modifier='sm')
    def pos(ob): a = np.empty(len(ob.data.vertices) * 3, 'f'); ob.data.vertices.foreach_get('co', a); a = a.reshape(-1, 3); return np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1)
    rest = pos(o); vi, fi = mesh(inner, lo, hi, .012); b = mkobj('in', vi, fi); active(b); m = b.modifiers.new('c', 'COLLISION'); b.collision.thickness_outer = .003; b.collision.cloth_friction = 6
    g = o.vertex_groups.new(name='pin'); w = np.clip(pin(rest), 0, 1)
    for k in np.unique(np.round(w, 1)):
        if k > 0: g.add(np.where(np.round(w, 1) == k)[0].tolist(), float(k), 'REPLACE')
    active(o); c = o.modifiers.new('cl', 'CLOTH'); q = c.settings; q.quality = 6; q.mass = .25; q.tension_stiffness = 22; q.compression_stiffness = 22; q.shear_stiffness = 8; q.bending_stiffness = .35; q.air_damping = 2.; q.shrink_min = -grow; q.vertex_group_mass = 'pin'; q.pin_stiffness = 1.; c.collision_settings.use_self_collision = False; c.collision_settings.distance_min = .003; c.point_cache.frame_end = frames; s.frame_end = frames
    for i in range(1, frames + 1): s.frame_set(i)
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); sim = pos(e); assert len(sim) == len(rest); F = [list(p.vertices) for p in o.data.polygons]; print(name, 'cloth', len(rest), 'move', np.abs(sim - rest).max().round(3), np.linalg.norm(sim - rest, axis=1).mean().round(4), round(time.time() - T0, 1))
    # 同じ番号のまま 2回なめらかに分割
    def sub(p):
        z = bpy.data.meshes.new('t'); z.from_pydata(toB(p).tolist(), [], F); u = bpy.data.objects.new('t', z); bpy.context.scene.collection.objects.link(u); active(u); m = u.modifiers.new('s', 'SUBSURF'); m.levels = 2; bpy.ops.object.modifier_apply(modifier='s'); r = pos(u); u.data.calc_loop_triangles(); T = np.empty(len(u.data.loop_triangles) * 3, 'i'); u.data.loop_triangles.foreach_get('vertices', T); return r, T.reshape(-1, 3)
    a, T = sub(rest); d, _ = sub(sim); return a, d, T
T0 = time.time()
