document.addEventListener("DOMContentLoaded", () => {
  // 1. Sticky header shadow & floating CTA visibility
  const header = document.getElementById("siteHeader");
  const floatingCta = document.querySelector(".floating-cta");
  const ctaSection = document.getElementById("dat-tu-van");
  let ctaInView = false;

  const updateFloatingCta = () => {
    if (!floatingCta) return;
    const shouldShow = window.scrollY > 520 && !ctaInView;
    floatingCta.classList.toggle("visible", shouldShow);
  };

  if ("IntersectionObserver" in window && ctaSection && floatingCta) {
    const ctaObserver = new IntersectionObserver(
      (entries) => {
        ctaInView = entries[0].isIntersecting;
        updateFloatingCta();
      },
      { threshold: 0.1 }
    );
    ctaObserver.observe(ctaSection);
  }

  const onScroll = () => {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 12);
    }
    updateFloatingCta();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Mobile drawer menu
  const menuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      menuBtn.setAttribute("aria-expanded", String(!isOpen));
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Animate clinical performance bars when visible
  const perfRows = document.querySelectorAll(".perf-row");
  if ("IntersectionObserver" in window && perfRows.length) {
    const perfObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animated");
            perfObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    perfRows.forEach((row) => perfObserver.observe(row));
  } else {
    perfRows.forEach((row) => row.classList.add("animated"));
  }

  // 4. Official manufacturer diagram toggle
  const toggleDiagramBtn = document.getElementById("toggleDiagramBtn");
  const closeDiagramBtn = document.getElementById("closeDiagramBtn");
  const diagramDrawer = document.getElementById("officialDiagramDrawer");
  if (toggleDiagramBtn && diagramDrawer) {
    toggleDiagramBtn.addEventListener("click", () => {
      const nextHidden = !diagramDrawer.hidden;
      diagramDrawer.hidden = nextHidden;
      toggleDiagramBtn.textContent = nextHidden
        ? "Xem sơ đồ minh họa gốc từ hãng"
        : "Ẩn sơ đồ minh họa gốc";
    });
  }
  if (closeDiagramBtn && diagramDrawer && toggleDiagramBtn) {
    closeDiagramBtn.addEventListener("click", () => {
      diagramDrawer.hidden = true;
      toggleDiagramBtn.textContent = "Xem sơ đồ minh họa gốc từ hãng";
    });
  }

  // 5. Interactive Result Interpreter
  const MODES = {
    single: {
      targetLabel: "COVID-19 Ag / RSV / ADV",
      lines: ["C", "T"],
      states: [
        {
          id: "pos",
          label: "Dương tính (C + T)",
          pillText: "DƯƠNG TÍNH",
          pillClass: "pos",
          activeLines: ["C", "T"],
          title: "Kết quả DƯƠNG TÍNH",
          desc: "Xuất hiện 2 vạch màu: một vạch ở vùng chứng (C) và một vạch ở vùng thử (T) — bất kể đậm hay mờ. Điều này cho thấy mẫu bệnh phẩm có chứa kháng nguyên của virus tương ứng (COVID-19, RSV hoặc ADV). Nên liên hệ nhân viên y tế để được tư vấn theo dõi."
        },
        {
          id: "neg",
          label: "Âm tính (Chỉ C)",
          pillText: "ÂM TÍNH",
          pillClass: "neg",
          activeLines: ["C"],
          title: "Kết quả ÂM TÍNH",
          desc: "Chỉ xuất hiện 1 vạch màu tại vùng chứng (C), không có vạch tại vùng thử (T). Không phát hiện kháng nguyên virus tại thời điểm xét nghiệm. Nếu triệu chứng vẫn tiếp diễn, nên kiểm tra lại hoặc thăm khám bác sĩ."
        },
        {
          id: "inv",
          label: "Không hợp lệ (Mất C)",
          pillText: "KHÔNG HỢP LỆ",
          pillClass: "inv",
          activeLines: ["T"],
          title: "Kết quả KHÔNG HỢP LỆ",
          desc: "Không xuất hiện vạch chứng (C) dù có hay không có vạch (T). Nguyên nhân thường do lượng dịch nhỏ chưa đủ hoặc thao tác chưa đúng. Cần lặp lại xét nghiệm bằng một bộ kit mới."
        }
      ]
    },
    flu: {
      targetLabel: "FLU A&B (Cúm A & Cúm B)",
      lines: ["C", "B", "A"],
      states: [
        {
          id: "flua",
          label: "Dương tính Cúm A (C + A)",
          pillText: "DƯƠNG TÍNH CÚM A",
          pillClass: "pos",
          activeLines: ["C", "A"],
          title: "Dương tính với Cúm A (Influenza A)",
          desc: "Xuất hiện 2 vạch đỏ tại vùng chứng (C) và vùng thử A. Cho thấy sự hiện diện của kháng nguyên virus Cúm A trong mẫu dịch mũi."
        },
        {
          id: "flub",
          label: "Dương tính Cúm B (C + B)",
          pillText: "DƯƠNG TÍNH CÚM B",
          pillClass: "pos",
          activeLines: ["C", "B"],
          title: "Dương tính với Cúm B (Influenza B)",
          desc: "Xuất hiện 2 vạch đỏ tại vùng chứng (C) và vùng thử B. Cho thấy sự hiện diện của kháng nguyên virus Cúm B trong mẫu dịch mũi."
        },
        {
          id: "fluab",
          label: "Đồng nhiễm Cúm A & B (C + A + B)",
          pillText: "DƯƠNG TÍNH CÚM A & B",
          pillClass: "pos",
          activeLines: ["C", "B", "A"],
          title: "Dương tính đồng thời Cúm A và Cúm B",
          desc: "Xuất hiện đủ 3 vạch đỏ tại vùng chứng (C), vùng B và vùng A. Cho thấy có cả kháng nguyên của virus Cúm A và Cúm B."
        },
        {
          id: "neg",
          label: "Âm tính (Chỉ C)",
          pillText: "ÂM TÍNH",
          pillClass: "neg",
          activeLines: ["C"],
          title: "Âm tính với Cúm A & B",
          desc: "Chỉ có 1 vạch đỏ xuất hiện tại vùng chứng (C), không có vạch tại vùng A và B."
        },
        {
          id: "inv",
          label: "Không hợp lệ (Mất C)",
          pillText: "KHÔNG HỢP LỆ",
          pillClass: "inv",
          activeLines: ["A"],
          title: "Kết quả KHÔNG HỢP LỆ",
          desc: "Vạch chứng (C) không xuất hiện. Không sử dụng kết quả này và cần xét nghiệm lại bằng khay thử mới."
        }
      ]
    }
  };

  let currentMode = "single";
  let currentStateIndex = 0;

  const modeTabs = document.querySelectorAll(".mode-tab");
  const stateButtonsEl = document.getElementById("stateButtons");
  const explanationEl = document.getElementById("interpreterExplanation");
  const simTargetLabel = document.getElementById("simTargetLabel");
  const simWindow = document.getElementById("simWindow");
  const simStatusPill = document.getElementById("simStatusPill");

  function renderInterpreter() {
    const modeData = MODES[currentMode];
    if (!modeData || !stateButtonsEl || !explanationEl || !simWindow) return;

    const activeState = modeData.states[currentStateIndex] || modeData.states[0];

    // Render state buttons
    stateButtonsEl.innerHTML = modeData.states
      .map(
        (st, idx) =>
          `<button type="button" class="state-btn ${idx === currentStateIndex ? "active" : ""}" data-idx="${idx}">${st.label}</button>`
      )
      .join("");

    stateButtonsEl.querySelectorAll(".state-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentStateIndex = Number(btn.dataset.idx);
        renderInterpreter();
      });
    });

    // Render explanation
    explanationEl.innerHTML = `
      <h4>${activeState.title}</h4>
      <p>${activeState.desc}</p>
    `;

    // Render cassette window
    simTargetLabel.textContent = modeData.targetLabel;
    simWindow.innerHTML = modeData.lines
      .map((lineCode) => {
        const isOn = activeState.activeLines.includes(lineCode);
        return `
          <div class="sim-line-row">
            <span class="sim-line-label">${lineCode}</span>
            <span class="sim-bar ${isOn ? "on" : ""}"></span>
          </div>
        `;
      })
      .join("");

    simStatusPill.textContent = activeState.pillText;
    simStatusPill.className = `sim-status-pill ${activeState.pillClass}`;
  }

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      modeTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      currentMode = tab.dataset.mode;
      currentStateIndex = 0;
      renderInterpreter();
    });
  });

  renderInterpreter();

  // 6. FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-question");
    const ans = item.querySelector(".faq-answer");
    const icon = item.querySelector(".faq-icon");
    if (!btn || !ans || !icon) return;

    btn.addEventListener("click", () => {
      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      ans.hidden = isExpanded;
      icon.textContent = isExpanded ? "+" : "−";
    });
  });

  // 7. Inquiry Form Submission
  const inquiryForm = document.getElementById("inquiryForm");
  const formFeedback = document.getElementById("formFeedback");
  if (inquiryForm && formFeedback) {
    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fullName = inquiryForm.fullName.value.trim();
      const phone = inquiryForm.phone.value.trim();
      const pack = inquiryForm.packChoice.value;

      if (!fullName || phone.length < 8) {
        formFeedback.className = "form-feedback err";
        formFeedback.textContent =
          "Vui lòng nhập đầy đủ Họ tên và Số điện thoại hợp lệ để nhận tư vấn.";
        return;
      }

      formFeedback.className = "form-feedback ok";
      formFeedback.textContent = `Cảm ơn ${fullName}! Yêu cầu tư vấn quy cách ${pack} qua SĐT ${phone} đã được ghi nhận.`;
      inquiryForm.reset();
    });
  }
});
