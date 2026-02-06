import Component from "../core/Component.js";
import Store from "../core/Store.js";

export default class ListPage extends Component {
  setup() {
    this.$state = {
      sortMode: "desc",
      keyword: "",
    };
    this.store = Store.getInstance();
    this.store.subscribe(this);
    this.store.fetchTop50();
  }

  template() {
    const { type } = this.$props;
    const { loading } = this.store.state;
    const { sortMode, keyword } = this.$state;

    const items = this.store.getFilteredList(type, sortMode, keyword);
    const sortText =
      type === "watched" ? "별점" : type === "unwatched" ? "등급" : "Score";

    // [중요] 로딩 중일 때는 로딩 메시지만 보여주지 않고, 리스트 아래에 로딩을 띄우거나 버튼을 비활성화 처리
    // 여기서는 버튼 텍스트를 바꿈

    return `
      <div class="filter-bar">
        <div class="search-wrapper">
          <input type="text" id="search-input" placeholder="제목 검색..." value="${keyword}">
          <button id="search-btn">🔍</button>
        </div>
        ${type !== "all" ? `<button id="sort-toggle">${sortText} ${sortMode === "desc" ? "높은 순 ▼" : "낮은 순 ▲"}</button>` : ""}
      </div>

      <div class="info-msg">총 ${items.length}개 작품</div>

      <div class="anime-list">
        ${items.length === 0 ? "<p>조건에 맞는 애니메이션이 없습니다.</p>" : ""}
        ${items
          .map((item) => {
            const user = this.store.state.userData[item.mal_id];
            const statusBadge = user
              ? user.status === "watched"
                ? "✅"
                : "📌"
              : "";
            const scoreDisplay =
              type === "watched" && user
                ? `⭐ ${user.myScore}`
                : type === "unwatched" && user
                  ? `Tier: ${user.tier}`
                  : `MAL: ${item.score}`;
            return `
            <div class="anime-card" data-id="${item.mal_id}">
              <div class="poster-wrapper">
                <img src="${item.images.jpg.image_url}" alt="${item.title}" />
                <span class="badge">${statusBadge}</span>
              </div>
              <div class="card-info">
                <h3>${item.title}</h3>
                <p class="score">${scoreDisplay}</p>
              </div>
            </div>`;
          })
          .join("")}
      </div>

      ${
        type === "all" && !keyword
          ? `
        <div class="pagination">
          <button id="next-btn" ${loading ? "disabled" : ""}>
            ${loading ? "로딩 중..." : "Next 50 >"}
          </button>
        </div>
      `
          : ""
      }
    `;
  }

  setEvent() {
    this.addEvent("click", ".anime-card", (e) => {
      const card = e.target.closest(".anime-card");
      this.$props.onNavigate(card.dataset.id);
    });

    this.addEvent("click", "#sort-toggle", () => {
      const newMode = this.$state.sortMode === "desc" ? "asc" : "desc";
      this.setState({ sortMode: newMode });
    });

    this.addEvent("click", "#search-btn", () => {
      const $input = this.$target.querySelector("#search-input");
      this.setState({ keyword: $input.value });
    });

    this.addEvent("keydown", "#search-input", (e) => {
      if (e.key === "Enter") this.setState({ keyword: e.target.value });
    });

    // [추가] Next 버튼 클릭 이벤트
    this.addEvent("click", "#next-btn", () => {
      this.store.fetchNextRank();
    });
  }
}
