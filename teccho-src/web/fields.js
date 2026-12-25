// 戦場の 一覧（名前・説明・空の 呼び名）。戦場を 足したら ここに 1つ 足す。2 は 訓練場の 番号なので、「場所」の えらぶ値では 2＝「こうたいで」
export const FLD={   // ar：人数（1組）ごとに 使う 広さ [x0,x1,z0,z1]。ない人数は ぜんぶ
 0:{n:'港',sky:['夕暮れ','月夜'],full:['夕暮れの港','月夜の港'],tag:'中くらい・はしごと 屋上',ds:'倉庫と コンテナの間を ぬける。船の甲板・屋上・クレーンに 登れる。',ld:['夕暮れの港で 撃ち合う。近道は、だれかが 見ている。','月夜の港で 撃ち合う。灯りの外は、だれの目にも 遠い。'],max:3,ar:{1:[-28.5,29,-17,14.9]}},
 1:{n:'潮門ドック',sky:['朝','月夜'],full:['朝の 潮門ドック','月夜の 潮門ドック'],tag:'上下に 深い・潮が 満ちる',ds:'水をぬいた 造船ドック。底・船の中・岸・甲板が 重なる。ときどき 底に 水が入る。',ld:['水をぬいた造船ドック。底は近道、ときどき 水が来る。'],max:3},
 3:{n:'三ツ木操車場',sn:'操車場',sky:['昼','月夜'],full:['昼の 三ツ木操車場','月夜の 三ツ木操車場'],tag:'広い・遠くまで 見える',ds:'貨車の間・跨線橋・機関庫・駅、それぞれ 戦う距離が ちがう。5対5まで。',ld:['昼の 操車場。貨車の かげから、だれかが 見ている。'],max:5,ar:{1:[-32.5,32.5,-13,26.4],2:[-33.5,33.5,-27,26.4],3:[-37,37,-27,26.4]}},
};
export const FL=[0,1,3];                                   // えらべる 戦場の 番号（ならぶ順）
export const fname=i=>FLD[i]?FLD[i].n:'場所は こうたい';
export const fnext=i=>FL[(FL.indexOf(i)+1)%FL.length];
// 遊び方の しるし（24×24）
const P={
 kill:'<circle cx="12" cy="12" r="7"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/>',
 zone:'<path d="M6 22V3M6 4h12l-3 4 3 4H6"/><path d="M2 22h12"/>',
 ffa:'<circle cx="12" cy="12" r="2.4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.8 2.8M16.2 16.2L19 19M19 5l-2.8 2.8M7.8 16.2L5 19"/>',
 flag:'<path d="M5 22V3M5 4c4-2 6 2 13 0v9c-7 2-9-2-13 0"/><path d="M14 18h7M18 15l3 3-3 3"/>',
 hill:'<circle cx="7" cy="16" r="4"/><circle cx="18" cy="7" r="3" stroke-dasharray="2 2"/><path d="M10 12l5-4M15 11V8h-3"/>',
 bomb:'<rect x="4" y="9" width="16" height="11"/><path d="M8 9V5h8v4M8 14h4M15 13v3"/>',
 duel:'<path d="M3 3l13 13M21 3L8 16M13 19l6-6M5 13l6 6M17 17l4 4M7 17l-4 4"/>',
 tag:'<path d="M8 3c-4 4 0 6 4 8M16 3c4 4 0 6-4 8"/><rect x="8" y="11" width="8" height="10" rx="3"/><path d="M11 15h2"/>',
 arms:'<path d="M3 20h5v-5h5v-5h5V4h3"/><path d="M4 9l4-4M8 9V5H4"/>',
 wave:'<path d="M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z"/><path d="M7 11c2-2 3 2 5 0s3 2 5 0"/>',
};
export const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${P[k]||''}</svg>`;
