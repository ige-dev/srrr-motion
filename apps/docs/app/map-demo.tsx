"use client";

import { useState } from "react";
import { Coffee, MapPin, Trees, X } from "lucide-react";
import { BottomSheet, FrameClose } from "srrr-motion";
import { translate, type Language } from "./language";

// A local, fictional map keeps the example independent of any map SDK.
function StreetMap() {
  return (
    <svg viewBox="0 0 760 420" className="street-map" aria-hidden preserveAspectRatio="none">
      <defs>
        <pattern
          id="city-block"
          width="112"
          height="78"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-17)"
        >
          <rect width="112" height="78" fill="#eeece6" />
          <rect
            x="4"
            y="4"
            width="104"
            height="70"
            rx="5"
            fill="#e4e2dc"
            stroke="#fff"
            strokeWidth="7"
          />
          <path d="M17 16h29v16H17z M59 13h35v38H59z M20 43h22v13H20z" fill="#d8d6d2" />
        </pattern>
      </defs>
      <rect width="760" height="420" fill="url(#city-block)" />
      <path d="M45 -12 311 -12 334 77 235 137 63 168 18 75Z" fill="#b9e2ba" />
      <path d="M695 210Q598 164 535 270L403 420H760V227Z" fill="#b9e2ba" />
      <path
        d="M-20 357C225 394 219 172 372 198S561 3 776 53"
        fill="none"
        stroke="#a6d6ed"
        strokeWidth="67"
      />
      <g fill="none" strokeLinecap="round">
        <path
          d="M-12 251L330 140Q431 100 544 162L770 124M387 -10 432 101 611 440"
          stroke="#fff"
          strokeWidth="21"
        />
        <path
          d="M-12 251L330 140Q431 100 544 162L770 124M387 -10 432 101 611 440"
          stroke="#ffdf9b"
          strokeWidth="11"
        />
        <path
          d="M18 -20L104 233 219 443M-31 126 274 40 347 2M301 -20 356 130 327 266M598 -10 622 149 723 430"
          stroke="#fff"
          strokeWidth="10"
        />
        <path
          d="M55 162Q238 125 195 79T294 -6"
          stroke="#f7f4de"
          strokeWidth="4"
          strokeDasharray="4 6"
        />
      </g>
    </svg>
  );
}

export function MapDemo({ lang }: { lang: Language }) {
  const t = translate(lang);
  const places = [
    {
      name: t("Willow Park", "버드나무 공원"),
      tag: t("Riverside trail · 8 min walk", "강변 산책로 · 도보 8분"),
      text: t(
        "Follow the river past the footbridge. A shaded path leads to a small picnic lawn near the north gate.",
        "보행교를 지나 강을 따라 걸어 보세요. 북문 근처 작은 잔디밭까지 나무 그늘이 이어집니다.",
      ),
      icon: Trees,
      x: "26%",
      y: "21%",
    },
    {
      name: t("Cedar Café", "시더 카페"),
      tag: t("Coffee and pastries · 4 min walk", "커피와 베이커리 · 도보 4분"),
      text: t(
        "Look for the terrace at the end of the bridge. The window seats face the river and the park across the water.",
        "다리 끝에서 테라스를 찾아보세요. 창가에 앉으면 강과 맞은편 공원이 보입니다.",
      ),
      icon: Coffee,
      x: "71%",
      y: "33%",
    },
  ];
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(true);
  const [floating, setFloating] = useState(true);
  const current = places[index];
  return (
    <div className="map-example">
      <div className="map-toolbar">
        <span>
          <MapPin size={16} />
          {t("Explore nearby", "주변 탐색")}
        </span>
        <button
          role="switch"
          className="toggle"
          aria-checked={floating}
          onClick={() => {
            setFloating(!floating);
            setOpen(true);
          }}
        >
          {t("Floating", "플로팅")}
          <span />
        </button>
      </div>
      <div className="map-area">
        <StreetMap />
        {places.map(({ name, icon: Icon, x, y }, i) => (
          <button
            key={name}
            className="map-pin"
            aria-pressed={index === i && open}
            style={{ left: x, top: y }}
            onClick={() => {
              setIndex(i);
              setOpen(true);
            }}
          >
            <Icon size={21} />
            <span>{name}</span>
          </button>
        ))}
        <BottomSheet
          scope="container"
          backdrop={false}
          variant={floating ? "floating" : "attached"}
          inset={floating ? 14 : 0}
          label={t("Place details", "장소 정보")}
          open={open}
          onOpenChange={setOpen}
          snapPoints={[0.4, 0.67, 0.92]}
          handle={{ size: 32 }}
          handleLabel={t("Place sheet height", "장소 시트 높이")}
          theme={{
            handleColor: "#181d24",
            surface: "#fff",
            color: "#1c2330",
            radius: 20,
            width: 560,
            shadow: "0 3px 28px #182c4930",
            handleLength: 52,
            headerPadding: "0 20px 10px",
            bodyPadding: "12px 20px",
          }}
          styles={{ header: { borderBottom: "1px solid #e8e9ee" } }}
          header={
            <div className="place-heading">
              <strong>{current.name}</strong>
              <FrameClose aria-label={t("Close details", "장소 정보 닫기")}>
                <X size={17} />
              </FrameClose>
            </div>
          }
        >
          <div className="place-info">
            <strong>{current.tag}</strong>
            <p>{current.text}</p>
            <p>
              {t(
                "This is an illustrated demo. Collapse the sheet to choose the other pin without closing it.",
                "예시로 그린 지도입니다. 시트를 낮추면 창을 닫지 않고 다른 장소를 선택할 수 있습니다.",
              )}
            </p>
          </div>
        </BottomSheet>
      </div>
    </div>
  );
}
