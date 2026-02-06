// src/core/Component.js
export default class Component {
  constructor($target, $props) {
    this.$target = $target;
    this.$props = $props;
    this.setup();
    this.setEvent(); // 이벤트 리스너는 한 번만 등록
    this.render();
  }

  setup() {}

  mounted() {} // 추가: 렌더링 직후 실행될 메서드 (API 호출용)

  template() {
    return "";
  }

  render() {
    this.$target.innerHTML = this.template();
    this.mounted(); // 렌더링 후 mounted 실행
  }

  setEvent() {}

  setState(newState) {
    this.$state = { ...this.$state, ...newState };
    this.render();
  }

  addEvent(eventType, selector, callback) {
    // 이벤트 위임 헬퍼 함수
    this.$target.addEventListener(eventType, (event) => {
      if (!event.target.closest(selector)) return;
      callback(event);
    });
  }
}
