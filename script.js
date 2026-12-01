/* 全站交互：导航、首页轮播、筛选收藏、文化切换与旅行清单 */
document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".main-nav");
  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "关闭导航" : "打开导航");
    });
  }

  const slides = [...document.querySelectorAll(".hero-slide")];
  if (slides.length) {
    const carousel = document.querySelector(".hero-carousel");
    const dotsContainer = document.querySelector(".carousel-dots");
    const count = document.querySelector(".carousel-count");
    let activeIndex = 0;
    let timer;
    const dots = slides.map((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", `显示第 ${index + 1} 张图片`);
      dot.addEventListener("click", () => showSlide(index));
      dotsContainer.append(dot);
      return dot;
    });
    const showSlide = (index) => {
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach((slide, position) => slide.classList.toggle("is-active", position === activeIndex));
      dots.forEach((dot, position) => {
        dot.classList.toggle("active", position === activeIndex);
        dot.setAttribute("aria-current", position === activeIndex ? "true" : "false");
      });
      if (count) count.innerHTML = `${String(activeIndex + 1).padStart(2, "0")} <i>/</i> ${String(slides.length).padStart(2, "0")}`;
    };
    const restartTimer = () => {
      window.clearInterval(timer);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden) return;
      timer = window.setInterval(() => showSlide(activeIndex + 1), 5500);
    };
    document.querySelector(".carousel-arrow.next")?.addEventListener("click", () => { showSlide(activeIndex + 1); restartTimer(); });
    document.querySelector(".carousel-arrow.prev")?.addEventListener("click", () => { showSlide(activeIndex - 1); restartTimer(); });
    carousel?.addEventListener("pointerenter", () => window.clearInterval(timer));
    carousel?.addEventListener("pointerleave", restartTimer);
    carousel?.addEventListener("focusin", () => window.clearInterval(timer));
    carousel?.addEventListener("focusout", (event) => {
      if (!carousel.contains(event.relatedTarget)) restartTimer();
    });
    document.addEventListener("visibilitychange", restartTimer);
    showSlide(0);
    restartTimer();
  }

  // 栏目筛选可组合使用分类按钮与关键词搜索。
  const filterButtons = [...document.querySelectorAll(".filter-chip")];
  const filterCards = [...document.querySelectorAll(".food-card, .place-card")];
  const searchInput = document.querySelector(".search-box input");
  if (filterButtons.length && filterCards.length) {
    let activeFilter = "all";
    const updateCards = () => {
      const query = searchInput?.value.trim().toLocaleLowerCase() || "";
      let visibleCount = 0;
      filterCards.forEach((card) => {
        const categoryMatches = activeFilter === "all" || card.dataset.category === activeFilter;
        const searchMatches = !query || (card.dataset.search || card.textContent).toLocaleLowerCase().includes(query);
        const visible = categoryMatches && searchMatches;
        card.hidden = !visible;
        if (visible) visibleCount += 1;
      });
      const emptyState = document.querySelector(".empty-state");
      if (emptyState) emptyState.hidden = visibleCount > 0;
    };
    filterButtons.forEach((button) => button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filterButtons.forEach((item) => item.classList.toggle("active", item === button));
      updateCards();
    }));
    searchInput?.addEventListener("input", updateCards);
  }

  // 收藏状态保存在浏览器本地，跨栏目页面保持一致。
  let savedItems = [];
  try {
    const storedItems = JSON.parse(localStorage.getItem("chengdu-saved-items") || "[]");
    if (Array.isArray(storedItems) && storedItems.every((item) => typeof item === "string")) savedItems = storedItems;
  } catch (error) {
    console.warn("无法读取本地收藏记录。", error);
  }
  document.querySelectorAll(".save-button").forEach((button) => {
    const name = button.dataset.save;
    const render = (saved) => {
      button.setAttribute("aria-pressed", String(saved));
      button.firstChild.textContent = saved ? "♥ " : "♡ ";
      button.querySelector("span").textContent = saved ? "已收藏" : "收藏";
    };
    render(savedItems.includes(name));
    button.addEventListener("click", () => {
      savedItems = savedItems.includes(name) ? savedItems.filter((item) => item !== name) : [...savedItems, name];
      try {
        localStorage.setItem("chengdu-saved-items", JSON.stringify(savedItems));
      } catch (error) {
        console.error("保存收藏失败，请检查浏览器存储设置。", error);
      }
      render(savedItems.includes(name));
    });
  });

  // 文化主题标签更新对应的标题、正文与印章文字。
  const cultureNotes = {
    sichuan: { mark: "川", kicker: "STAGE · 川蜀戏韵", title: "川剧变脸：一瞬之间，百态人生", text: "锣鼓声起，脸谱在指尖倏然变换。川剧融合唱、念、做、打等多种表现形式，变脸绝技更以神奇的舞台魅力，成为成都文化的一张名片。走进剧场，让一场好戏带你感受巴蜀艺术的热烈与灵动。" },
    tea: { mark: "茶", kicker: "TEA HOUSE · 市井闲情", title: "盖碗茶：一盏茶里的成都日常", text: "竹椅、茶碗、掺茶师傅的长嘴壶，组成成都茶馆里熟悉的风景。喝茶不只是解渴，更是一种安顿身心的生活方式。找一间老茶馆坐下，在茶香与闲谈之间，感受这座城市不慌不忙的温柔。" },
    shu: { mark: "蜀", kicker: "ANCIENT SHU · 古蜀文明", title: "古蜀文明：从金沙遗址读懂天府", text: "三星堆与金沙遗址的出土文物，为古蜀文明打开了神秘而瑰丽的一页。太阳神鸟金饰、青铜面具等珍贵遗存，展现出古蜀先民非凡的创造力与想象力，也让成都与更悠远的历史时空相连。" }
  };
  const cultureTabs = [...document.querySelectorAll(".culture-tab")];
  cultureTabs.forEach((tab) => tab.addEventListener("click", () => {
    const note = cultureNotes[tab.dataset.culture];
    if (!note) return;
    cultureTabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    document.querySelector(".culture-panel-mark").textContent = note.mark;
    document.querySelector(".culture-panel .card-kicker").textContent = note.kicker;
    document.querySelector(".culture-panel h3").textContent = note.title;
    document.querySelector(".culture-panel p").textContent = note.text;
  }));
  cultureTabs.forEach((tab) => tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const next = cultureTabs[(cultureTabs.indexOf(tab) + direction + cultureTabs.length) % cultureTabs.length];
    next.focus();
    next.click();
  }));
  if (cultureTabs.length) cultureTabs.filter((tab) => !tab.classList.contains("active")).forEach((tab) => { tab.tabIndex = -1; });

  // 行程清单支持增删并自动持久化到本地。
  const planInputs = [...document.querySelectorAll(".plan-option input")];
  const itineraryList = document.querySelector(".itinerary-list");
  if (itineraryList) {
    let itinerary = [];
    try {
      const storedPlan = JSON.parse(localStorage.getItem("chengdu-itinerary") || "[]");
      if (Array.isArray(storedPlan) && storedPlan.every((item) => typeof item === "string")) itinerary = storedPlan;
    } catch (error) {
      console.warn("无法读取本地行程记录。", error);
    }
    const renderItinerary = () => {
      itineraryList.replaceChildren();
      if (!itinerary.length) {
        const empty = document.createElement("li");
        empty.className = "itinerary-empty";
        empty.textContent = "你的清单还空着，先挑一项喜欢的体验吧。";
        itineraryList.append(empty);
      }
      itinerary.forEach((item) => {
        const listItem = document.createElement("li");
        listItem.append(document.createTextNode(item));
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-plan";
        removeButton.textContent = "移除";
        removeButton.setAttribute("aria-label", `移除${item}`);
        removeButton.addEventListener("click", () => {
          itinerary = itinerary.filter((entry) => entry !== item);
          persistItinerary();
        });
        listItem.append(removeButton);
        itineraryList.append(listItem);
      });
      planInputs.forEach((input) => { input.checked = itinerary.includes(input.value); });
    };
    const persistItinerary = () => {
      try {
        localStorage.setItem("chengdu-itinerary", JSON.stringify(itinerary));
      } catch (error) {
        console.error("保存行程失败，请检查浏览器存储设置。", error);
      }
      renderItinerary();
    };
    planInputs.forEach((input) => input.addEventListener("change", () => {
      itinerary = input.checked ? [...itinerary, input.value] : itinerary.filter((item) => item !== input.value);
      persistItinerary();
    }));
    document.querySelector(".clear-plan")?.addEventListener("click", () => {
      itinerary = [];
      persistItinerary();
    });
    renderItinerary();
  }

  // 我的页面读取本地收藏与行程，并允许直接移除。
  const savedList = document.querySelector("#saved-list");
  const planList = document.querySelector("#plan-list");
  if (savedList && planList) {
    let profileSaved = [];
    let profilePlan = [];
    try {
      const storedSaved = JSON.parse(localStorage.getItem("chengdu-saved-items") || "[]");
      if (Array.isArray(storedSaved)) profileSaved = storedSaved.filter((item) => typeof item === "string");
      const storedPlan = JSON.parse(localStorage.getItem("chengdu-itinerary") || "[]");
      if (Array.isArray(storedPlan)) profilePlan = storedPlan.filter((item) => typeof item === "string");
    } catch (error) {
      console.warn("无法读取我的蓉城数据。", error);
    }

    const renderProfileList = (list, items, emptyText, key) => {
      list.replaceChildren();
      document.querySelector(key === "chengdu-saved-items" ? "#saved-count" : "#plan-count").textContent = String(items.length);
      if (!items.length) {
        const empty = document.createElement("li");
        empty.className = "profile-empty";
        empty.textContent = emptyText;
        list.append(empty);
        return;
      }
      items.forEach((item) => {
        const row = document.createElement("li");
        const text = document.createElement("span");
        text.textContent = item;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "profile-remove";
        remove.textContent = "移除";
        remove.setAttribute("aria-label", `移除${item}`);
        remove.addEventListener("click", () => {
          const next = items.filter((entry) => entry !== item);
          try {
            localStorage.setItem(key, JSON.stringify(next));
          } catch (error) {
            console.error("更新我的蓉城数据失败。", error);
          }
          if (key === "chengdu-saved-items") {
            profileSaved = next;
            renderProfileList(savedList, profileSaved, "还没有收藏，去美食或景点看看吧。", "chengdu-saved-items");
          } else {
            profilePlan = next;
            renderProfileList(planList, profilePlan, "行程还空着，先挑几项旅行灵感吧。", "chengdu-itinerary");
          }
        });
        row.append(text, remove);
        list.append(row);
      });
    };

    renderProfileList(savedList, profileSaved, "还没有收藏，去美食或景点看看吧。", "chengdu-saved-items");
    renderProfileList(planList, profilePlan, "行程还空着，先挑几项旅行灵感吧。", "chengdu-itinerary");
  }
});
