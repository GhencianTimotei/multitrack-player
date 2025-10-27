import { setClickPan, setClickGain } from '../click';
import { setTrackGain, tracksStereoPannerNode } from '../tracks';
import { set, get } from '../database';

const store = {
  state: {
    trackPanning: 0,
    clickPanning: 0,
    clickGainValue: 1,
    trackGainValue: 1,
    /**
     * { [actionName]: { type: 'note' | 'controlChange' | 'key', value: any } }
     */
    controlEditMap: {}
  },
  getters: {
    getControlMapping(state) {
      return controlName => state.controlEditMap[controlName];
    }
  },
  mutations: {
    setTrackPanning(state, value) {
      state.trackPanning = value;
    },
    setClickPanning(state, value) {
      state.clickPanning = value;
    },
    setControlEdit(state, { key, value }) {
      state.controlEditMap[key] = value;
    },
    setMasterTrackGainValue(state, value) {
      state.trackGainValue = value;
    },
    setClickGainValue(state, value) {
      state.clickGainValue = value;
    }
  },
  actions: {
    setMasterTrackGainValue({ commit, rootState, state }, value) {
      commit('setMasterTrackGainValue', value);
      rootState.tracks.forEach(track => setTrackGain(track, state, rootState));
      saveSettings();
    },
    setTrackPanning({ commit }, value) {
      commit('setTrackPanning', value);
      tracksStereoPannerNode.pan.value = value;
      saveSettings();
    },
    setClickPanning({ commit }, value) {
      commit('setClickPanning', value);
      setClickPan(value);
      saveSettings();
    },
    setControlEdit({ commit, rootState }, { type, value }) {
      commit('setControlEdit', {
        key: rootState.controlEditSelected,
        value: { type, value }
      });
      saveSettings();
    },
    setClickGainValue({ commit }, value) {
      commit('setClickGainValue', value);
      setClickGain(value);
      saveSettings();
    },
    triggerControlAction({ state, dispatch }, eventValue) {
      Object.entries(state.controlEditMap).find(([action, mapValue]) => {
        if (
          mapValue.type === eventValue.type &&
          mapValue.value === eventValue.value
        ) {
          dispatch(action);
        }
      });
    },
    async initSettings({ state, dispatch, rootState }) {
      const settings = await get('settings');
      Object.assign(state, settings);
    }
  }
};

function saveSettings() {
  set('settings', store.state);
}

export default store;
