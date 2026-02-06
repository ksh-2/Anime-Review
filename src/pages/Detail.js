import Component from "../core/Component.js";
import Store from "../core/Store.js";

export default class DetailPage extends Component {
  setup() {
    this.store = Store.getInstance();
    const { id } = this.$props;

    // 현재 저장된 데이터 가져오기
    const saved = this.store.state.userData[id] || {};

    // 초기 상태
    this.$state = {
      status: saved.status || null, // 'watched' | 'unwatched' | null
      myScore: saved.myScore || 5,
      review: saved.review || "",
      tier: saved.tier || "B",
      reason: saved.reason || "",
    };
  }

  template() {
    const { id } = this.$props;
    // Store에 있는 Top 50 데이터에서 현재 애니 정보 찾기
    const anime = this.store.state.top50.find((a) => a.mal_id == id);

    if (!anime)
      return "<div>데이터를 찾을 수 없습니다. 홈으로 돌아가주세요.</div>";

    const { status, myScore, review, tier, reason } = this.$state;

    return `
      <button class="back-btn">⬅ 뒤로가기</button>
      <div class="detail-container">
        <div class="left-col">
           <img src="${anime.images.jpg.large_image_url}" />
           <h2>${anime.title}</h2>
           <p>MAL Score: ${anime.score}</p>
        </div>
        
        <div class="right-col">
          <h3>내 기록 남기기</h3>
          
          <div class="status-selector">
            <label><input type="radio" name="status" value="watched" ${status === "watched" ? "checked" : ""}> 봤어요 (Watched)</label>
            <label><input type="radio" name="status" value="unwatched" ${status === "unwatched" ? "checked" : ""}> 볼래요 (Unwatched)</label>
          </div>

          <div class="form-area">
            ${
              status === "watched"
                ? `
              <div class="input-group">
                <label>내 별점 (1~10)</label>
                <input type="number" id="score-input" min="1" max="10" value="${myScore}">
              </div>
              <div class="input-group">
                <label>후기</label>
                <textarea id="review-input" placeholder="어떤 점이 좋았나요?">${review}</textarea>
              </div>
            `
                : status === "unwatched"
                  ? `
              <div class="input-group">
                <label>기대 등급 (S ~ C)</label>
                <select id="tier-input">
                  <option value="S" ${tier === "S" ? "selected" : ""}>S (무조건 봐야함)</option>
                  <option value="A" ${tier === "A" ? "selected" : ""}>A (기대됨)</option>
                  <option value="B" ${tier === "B" ? "selected" : ""}>B (관심 있음)</option>
                  <option value="C" ${tier === "C" ? "selected" : ""}>C (나중에)</option>
                </select>
              </div>
              <div class="input-group">
                <label>보고 싶은 이유</label>
                <textarea id="reason-input" placeholder="왜 보고 싶나요?">${reason}</textarea>
              </div>
            `
                  : `<p class="guide-text">위에서 상태를 선택해주세요.</p>`
            }
          </div>

          ${status ? `<button id="save-btn">저장하기 💾</button>` : ""}
        </div>
      </div>
    `;
  }

  setEvent() {
    const { id } = this.$props;

    // 뒤로가기
    this.addEvent("click", ".back-btn", () => this.$props.onBack());

    // 상태 라디오 버튼 변경
    this.addEvent("change", "input[name='status']", (e) => {
      this.setState({ status: e.target.value });
    });

    // 저장 버튼
    this.addEvent("click", "#save-btn", () => {
      const { status } = this.$state;
      let dataToSave = { status };

      if (status === "watched") {
        const score = Number(this.$target.querySelector("#score-input").value);
        const review = this.$target.querySelector("#review-input").value;
        if (score < 1 || score > 10)
          return alert("별점은 1~10 사이여야 합니다.");
        dataToSave = { ...dataToSave, myScore: score, review };
      } else {
        const tier = this.$target.querySelector("#tier-input").value;
        const reason = this.$target.querySelector("#reason-input").value;
        dataToSave = { ...dataToSave, tier, reason };
      }

      // Store에 저장 요청
      this.store.saveUserData(id, dataToSave);
      alert("저장되었습니다!");
    });
  }
}
