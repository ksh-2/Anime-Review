export default class Store {
  constructor() {
    this.state = {
      top50: [], // 전체 애니메이션 리스트 (계속 추가됨)
      userData: {}, // LocalStorage 데이터 (리뷰, 평점 등)
      loading: false, // 로딩 상태
      page: 0, // 현재까지 로드된 API 페이지 번호 (초기값 0)
    };
    this.observers = [];
    this.loadUserData();
  }

  // 싱글톤 패턴 (앱 전체에서 하나의 Store 인스턴스만 공유)
  static getInstance() {
    if (!Store.instance) Store.instance = new Store();
    return Store.instance;
  }

  // 구독 (데이터 변경 감지)
  subscribe(observer) {
    this.observers.push(observer);
  }

  // 알림 (구독자들에게 렌더링 요청)
  notify() {
    this.observers.forEach((observer) => observer.render());
  }

  // LocalStorage에서 사용자 데이터 불러오기
  loadUserData() {
    const data = localStorage.getItem("my_anime_data");
    this.state.userData = data ? JSON.parse(data) : {};
  }

  // 사용자 데이터 저장 (리뷰, 상태 등)
  saveUserData(id, data) {
    this.state.userData[id] = data;
    localStorage.setItem("my_anime_data", JSON.stringify(this.state.userData));
    this.notify(); // 변경 사항 즉시 반영
  }

  // 초기 데이터 로딩 (1~50위)
  async fetchTop50() {
    // 이미 데이터가 있다면 다시 부르지 않음
    if (this.state.top50.length > 0) return;

    this.state.loading = true;
    this.notify();

    try {
      // 1, 2페이지 동시에 호출 (총 50개)
      const [res1, res2] = await Promise.all([
        fetch("https://api.jikan.moe/v4/top/anime?page=1"),
        fetch("https://api.jikan.moe/v4/top/anime?page=2"),
      ]);
      const json1 = await res1.json();
      const json2 = await res2.json();

      this.state.top50 = [...json1.data, ...json2.data];
      this.state.page = 2; // 2페이지까지 로드됨을 기록
    } catch (e) {
      console.error(e);
    } finally {
      this.state.loading = false;
      this.notify();
    }
  }

  // [추가됨] 다음 50개 데이터 더 불러오기 (Next 버튼용)
  async fetchNextRank() {
    if (this.state.loading) return; // 로딩 중 중복 클릭 방지

    this.state.loading = true;
    this.notify();

    try {
      // 다음 페이지 번호 계산
      const nextPage1 = this.state.page + 1;
      const nextPage2 = this.state.page + 2;

      const [res1, res2] = await Promise.all([
        fetch(`https://api.jikan.moe/v4/top/anime?page=${nextPage1}`),
        fetch(`https://api.jikan.moe/v4/top/anime?page=${nextPage2}`),
      ]);

      const json1 = await res1.json();
      const json2 = await res2.json();

      // 기존 리스트 뒤에 새로운 데이터 이어 붙이기
      this.state.top50 = [...this.state.top50, ...json1.data, ...json2.data];

      // 페이지 카운트 업데이트
      this.state.page += 2;
    } catch (e) {
      console.error(e);
      alert("추가 데이터를 불러오는데 실패했습니다.");
    } finally {
      this.state.loading = false;
      this.notify();
    }
  }

  // 필터링, 정렬, 검색 로직 (가장 핵심적인 메서드)
  getFilteredList(type, sortMode, keyword) {
    let list = [];
    const { top50, userData } = this.state;

    // 1. 탭(Type)에 따른 분류
    if (type === "all") {
      list = [...top50];
    } else if (type === "watched") {
      list = top50.filter(
        (item) => userData[item.mal_id]?.status === "watched",
      );
    } else if (type === "unwatched") {
      list = top50.filter(
        (item) => userData[item.mal_id]?.status === "unwatched",
      );
    }

    // 2. 검색어 필터링
    if (keyword) {
      const lowerKey = keyword.toLowerCase();
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(lowerKey) ||
          (item.title_english &&
            item.title_english.toLowerCase().includes(lowerKey)),
      );
    }

    // 3. 정렬 로직
    list.sort((a, b) => {
      const userA = userData[a.mal_id];
      const userB = userData[b.mal_id];

      // 동점 발생 시 제목 내림차순 (Z -> A) 비교 함수
      const titleDesc = () => b.title.localeCompare(a.title);

      // 전체 탭: 기본 Score 순
      if (type === "all") {
        return b.score - a.score || titleDesc();
      }

      // 본 작품 탭: 별점 순
      if (type === "watched") {
        const scoreA = userA?.myScore || 0;
        const scoreB = userB?.myScore || 0;

        if (sortMode === "asc") return scoreA - scoreB || titleDesc(); // 낮은순
        return scoreB - scoreA || titleDesc(); // 높은순 (기본)
      }

      // 안 본 작품 탭: 티어 순 (S > A > B > C)
      if (type === "unwatched") {
        // 문자를 숫자로 변환해서 비교
        const tierMap = { S: 4, A: 3, B: 2, C: 1, "": 0 };
        const tierA = tierMap[userA?.tier] || 0;
        const tierB = tierMap[userB?.tier] || 0;

        if (sortMode === "asc") return tierA - tierB || titleDesc(); // 낮은순
        return tierB - tierA || titleDesc(); // 높은순 (기본)
      }
    });

    return list;
  }
}
