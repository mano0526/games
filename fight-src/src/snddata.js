// 曲と 効果音の 中身（sound/ で 作る）
import mA from'../assets/m_alley.mp3';import mAh from'../assets/m_alley_h.mp3';import mS from'../assets/m_shrine.mp3';import mSh from'../assets/m_shrine_h.mp3';import mD from'../assets/m_dojo.mp3';import mDh from'../assets/m_dojo_h.mp3';import mT from'../assets/m_title.mp3';import fxD from'../assets/fx.mp3';import voD from'../assets/vo.mp3';import{sndData}from'./audio.js';
sndData({song:{alley:[mA,mAh,24*240/138],shrine:[mS,mSh,24*240/146],dojo:[mD,mDh,24*240/132],menu:[mT,null,16*240/84]},fx:fxD,vo:voD});
