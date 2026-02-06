import Component from "./core/Component.js";
import ListPage from "./pages/ListPage.js"; // 통합된 리스트 페이지
import DetailPage from "./pages/Detail.js";

export default class App extends Component {
  setup() {
    this.$state = {
      path: window.location.pathname, // 현재 경로
      animeId: null,
    };

    window.addEventListener("popstate", this.handlePopState.bind(this));
  }

  handlePopState() {
    const path = window.location.pathname;
    const id = path.split("/detail/")[1];
    this.setState({ path, animeId: id || null });
  }

  template() {
    return `
      <header>
        <h1>🏆 애니 랭킹 1~50</h1>
        <nav class="nav-tabs">
          <button class="nav-btn" data-path="/">홈 (Top 50)</button>
          <button class="nav-btn" data-path="/watched">본 작품</button>
          <button class="nav-btn" data-path="/unwatched">안 본 작품</button>
        </nav>
      </header>
      <main id="content"></main>
    `;
  }

  mounted() {
    const $content = this.$target.querySelector("#content");
    const { path, animeId } = this.$state;

    // 현재 탭 활성화 스타일 (CSS 필요)
    this.$target.querySelectorAll(".nav-btn").forEach((btn) => {
      if (btn.dataset.path === path) btn.classList.add("active");
      else btn.classList.remove("active");
    });

    if (path.startsWith("/detail") && animeId) {
      // 상세 페이지
      new DetailPage($content, {
        id: animeId,
        onBack: () => window.history.back(),
      });
    } else if (path === "/watched") {
      // 본 작품 리스트
      new ListPage($content, {
        type: "watched",
        onNavigate: this.navigate.bind(this),
      });
    } else if (path === "/unwatched") {
      // 안 본 작품 리스트
      new ListPage($content, {
        type: "unwatched",
        onNavigate: this.navigate.bind(this),
      });
    } else {
      // 홈 (기본)
      new ListPage($content, {
        type: "all",
        onNavigate: this.navigate.bind(this),
      });
    }
  }

  setEvent() {
    // 탭 이동
    this.addEvent("click", ".nav-btn", (e) => {
      const path = e.target.dataset.path;
      window.history.pushState(null, "", path);
      this.setState({ path, animeId: null });
    });
  }

  navigate(id) {
    window.history.pushState(null, "", `/detail/${id}`);
    this.setState({ path: `/detail/${id}`, animeId: id });
  }
}
