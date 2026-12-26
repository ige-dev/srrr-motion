"use client";

import { useState, type ReactNode } from "react";
import {
  Archive,
  ArrowUpRight,
  Bike,
  BookOpen,
  Camera,
  Check,
  CircleDot,
  Coffee,
  Ellipsis,
  Footprints,
  GripHorizontal,
  Landmark,
  MapPin,
  Mountain,
  Music2,
  RotateCcw,
  ShoppingBag,
  TreePine,
  Utensils,
  X,
} from "lucide-react";
import {
  BottomSheet,
  Drawer,
  FrameClose,
  Modal,
  MotionFrame,
  PullToRefresh,
  ReorderList,
  ScrollArea,
  SegmentedControl,
  SwipeActions,
  type Scrollbar,
} from "srrr-motion";
import { translate, type Language } from "./language";

type DemoProps = { lang: Language };

function Demo({
  children,
  title,
  instructions,
  tools,
}: {
  children: ReactNode;
  title: string;
  instructions: string;
  tools?: ReactNode;
}) {
  return (
    <div className="widget-demo">
      <div className="widget-stage">{children}</div>
      <div className="widget-notes">
        <h2>{title}</h2>
        <p>{instructions}</p>
        {tools}
      </div>
    </div>
  );
}

const places = [
  { id: "coffee", en: "Field Coffee", ko: "필드 커피", Icon: Coffee, color: "gold" },
  { id: "museum", en: "Design Museum", ko: "디자인 뮤지엄", Icon: Landmark, color: "blue" },
  { id: "park", en: "Riverside Park", ko: "한강 공원", Icon: TreePine, color: "green" },
  { id: "lunch", en: "Garden Bistro", ko: "가든 비스트로", Icon: Utensils, color: "rose" },
  { id: "books", en: "Corner Books", ko: "모퉁이 책방", Icon: BookOpen, color: "blue" },
  { id: "hill", en: "Hilltop Lookout", ko: "언덕 전망대", Icon: Mountain, color: "green" },
  { id: "bicycle", en: "Bike Rental", ko: "자전거 대여소", Icon: Bike, color: "gold" },
  { id: "market", en: "Evening Market", ko: "저녁 시장", Icon: ShoppingBag, color: "rose" },
  { id: "camera", en: "Photo Studio", ko: "사진관", Icon: Camera, color: "blue" },
  { id: "music", en: "Jazz Lounge", ko: "재즈 라운지", Icon: Music2, color: "green" },
];

function Place({ place, index }: { place: (typeof places)[number]; index: number }) {
  const { Icon, color } = place;
  return (
    <span className={"place-icon " + color}>
      <Icon size={19} aria-hidden="true" />
      <span>{index + 1}</span>
    </span>
  );
}

export function ReorderDemo({ lang }: DemoProps) {
  const t = translate(lang);
  const [items, setItems] = useState(places);
  const [notice, setNotice] = useState("");
  const title = t("Saturday in Seoul", "토요일 서울 여행");
  const list = (
    <ReorderList
      label={t("Itinerary", "여행 일정")}
      className="itinerary"
      locale={lang}
      items={items}
      getKey={(place) => place.id}
      getLabel={(place) => place[lang]}
      handle={<GripHorizontal size={21} aria-hidden />}
      onReorder={(next, { to, item }) => {
        setItems(next);
        setNotice(
          t(
            item.en + " moved to stop " + (to + 1) + ".",
            item.ko + " 항목을 " + (to + 1) + "번째로 옮겼어요.",
          ),
        );
      }}
    >
      {(place, index) => (
        <div className="place">
          <Place place={place} index={index} />
          {place[lang]}
        </div>
      )}
    </ReorderList>
  );
  return (
    <Demo
      title={t("Plan a day out", "하루 일정 바꿔 보기")}
      instructions={t(
        "Drag a grip to move a stop. Hold it near the bottom to scroll. You can also tap one grip and then another.",
        "손잡이를 끌어 순서를 바꿔 보세요. 아래쪽에 잠시 머물면 목록이 스크롤됩니다. 옮길 항목과 목적지의 손잡이를 차례로 눌러도 됩니다.",
      )}
      tools={
        <>
          <div className="widget-actions">
            <BottomSheet
              label={title}
              trigger={t("Edit in a sheet", "시트에서 편집")}
              header={
                <div className="widget-heading">
                  <strong>{title}</strong>
                  <FrameClose className="icon" aria-label={t("Close itinerary", "일정 닫기")}>
                    <X size={18} />
                  </FrameClose>
                </div>
              }
              triggerProps={{ className: "primary" }}
              snapPoints={[0.54, 0.9]}
              handleLabel={t("Sheet height", "시트 높이")}
              scrollbar="always"
              theme={{ width: 460, bodyPadding: "4px 18px 20px" }}
            >
              {list}
            </BottomSheet>
            <button
              className="secondary"
              onClick={() => {
                setItems(places);
                setNotice(t("Original route restored.", "처음 순서로 되돌렸어요."));
              }}
            >
              <RotateCcw size={15} />
              {t("Reset", "초기화")}
            </button>
          </div>
          <span className="widget-feedback" role="status">
            {notice ||
              t(
                "10 stops · Changes stay on this page.",
                "경유지 10곳 · 변경 사항은 이 페이지에서만 유지됩니다.",
              )}
          </span>
        </>
      }
    >
      <div className="widget-card plan-card">
        <div className="widget-heading">
          <strong>{title}</strong>
          <MapPin size={18} aria-hidden />
        </div>
        <ScrollArea
          label={t("Route preview", "경로 미리보기")}
          style={{ height: 282 }}
          scrollbar="always"
        >
          {list}
        </ScrollArea>
      </div>
    </Demo>
  );
}

function Directory({ lang }: DemoProps) {
  return (
    <div className="directory">
      {places.map((place, index) => (
        <div className="place" key={place.id}>
          <Place place={place} index={index} />
          <span>{place[lang]}</span>
          <small>{(index * 0.3 + 0.4).toFixed(1)} km</small>
        </div>
      ))}
    </div>
  );
}

export function ScrollDemo({ lang }: DemoProps) {
  const t = translate(lang);
  const [scrollbar, setScrollbar] = useState<Scrollbar>("auto");
  const label = t("Nearby places", "주변 장소");
  const done = <FrameClose className="secondary">{t("Done", "완료")}</FrameClose>;
  const rows = <Directory lang={lang} />;
  const panel = {
    label,
    scrollbar,
    footer: done,
    header: <strong>{label}</strong>,
    triggerProps: { className: "secondary" },
    styles: { panel: { maxHeight: "min(64dvh, 430px)" }, body: { padding: "0 18px" } },
  };
  return (
    <Demo
      title={t("Scroll inside a panel", "패널 안에서 스크롤하기")}
      instructions={t(
        "Scroll the list. Switch the display mode, then try the same content in any frame.",
        "목록을 스크롤하세요. 표시 방식을 바꾼 뒤 다른 패널에서도 같은 목록을 확인해 보세요.",
      )}
      tools={
        <div className="widget-actions">
          <Modal {...panel} trigger={t("Modal", "모달")}>
            {rows}
          </Modal>
          <BottomSheet {...panel} trigger={t("Sheet", "바텀시트")}>
            {rows}
          </BottomSheet>
          <Drawer {...panel} trigger={t("Drawer", "드로어")}>
            {rows}
          </Drawer>
          <MotionFrame
            label={label}
            scrollbar={scrollbar}
            trigger="MotionFrame"
            from={{ y: 48, scale: 0.92 }}
            className="directory-card"
            style={panel.styles.panel}
            triggerProps={{ className: "secondary" }}
          >
            <div className="widget-heading">
              <strong>{label}</strong>
              {done}
            </div>
            {rows}
          </MotionFrame>
        </div>
      }
    >
      <div className="widget-card">
        <div className="scroll-choices">
          <SegmentedControl<Scrollbar>
            label={t("Scrollbar mode", "스크롤바 표시")}
            value={scrollbar}
            onValueChange={setScrollbar}
            items={[
              { value: "auto", label: t("Auto", "자동") },
              { value: "always", label: t("Always", "항상") },
              { value: "native", label: t("Native", "기본") },
            ]}
          />
        </div>
        <ScrollArea label={label} scrollbar={scrollbar} style={{ height: 260 }}>
          {rows}
        </ScrollArea>
      </div>
    </Demo>
  );
}

export function SwipeDemo({ lang }: DemoProps) {
  const t = translate(lang);
  const messages = [
    {
      en: "Studio visit",
      ko: "스튜디오 방문",
      initials: "Y",
      time: "09:42",
      color: "green",
      detail: t("See you on Saturday.", "토요일에 만나요."),
    },
    {
      en: "Weekend plans",
      ko: "주말 계획",
      initials: "M",
      time: "09:15",
      color: "gold",
      detail: t("I added a café to our list.", "목록에 카페를 추가했어요."),
    },
    {
      en: "Reading list",
      ko: "독서 모임",
      initials: "L",
      time: "08:28",
      color: "blue",
      detail: t("Here are this month’s picks.", "이달의 추천 도서입니다."),
    },
  ];
  const [open, setOpen] = useState<string | null>(null);
  const [archived, setArchived] = useState<string[]>([]);
  const undo = () => setArchived((previous) => previous.slice(0, -1));
  return (
    <Demo
      title={t("Clear the inbox", "받은 편지함 정리하기")}
      instructions={t(
        "Swipe left or press the three dots. Archive a message, then use Undo to restore it. Only one row opens at a time.",
        "왼쪽으로 밀거나 점 세 개를 누르세요. 메시지를 보관한 다음 실행 취소로 복원해 보세요. 한 번에 한 행만 열립니다.",
      )}
      tools={
        <div className="widget-actions">
          <button className="secondary" disabled={!archived.length} onClick={undo}>
            <RotateCcw size={15} />
            {t("Undo", "실행 취소")}
          </button>
          <span role="status" className="widget-feedback">
            {t(archived.length + " archived", archived.length + "개 보관됨")}
          </span>
        </div>
      }
    >
      <div className="widget-card inbox-card">
        <div className="widget-heading">
          <strong>{t("Inbox", "받은 편지함")}</strong>
          <small>{messages.length - archived.length}</small>
        </div>
        {messages
          .filter((m) => !archived.includes(m.en))
          .map((m) => (
            <SwipeActions
              key={m.en}
              label={t(m.en + " actions", m.ko + " 작업")}
              width={78}
              trigger={<Ellipsis size={19} aria-hidden />}
              open={open === m.en}
              onOpenChange={(next) => setOpen(next ? m.en : null)}
              actions={
                <button
                  className="archive-action"
                  onClick={() => setArchived((prev) => [...prev, m.en])}
                >
                  <Archive size={18} />
                  {t("Archive", "보관")}
                </button>
              }
            >
              <div className="inbox-row">
                <span className={"place-icon " + m.color}>{m.initials}</span>
                <div>
                  <strong>{m[lang]}</strong>
                  <span>{m.detail}</span>
                </div>
                <small>{m.time}</small>
              </div>
            </SwipeActions>
          ))}
        {archived.length === 3 && (
          <div className="inbox-clear">
            <Check size={24} />
            {t("All caught up", "모두 확인했어요")}
          </div>
        )}
      </div>
    </Demo>
  );
}

export function RefreshDemo({ lang }: DemoProps) {
  const t = translate(lang);
  const [revision, setRevision] = useState(0);
  const [fail, setFail] = useState(false);
  async function request(signal: AbortSignal) {
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, 900);
      signal.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          resolve();
        },
        { once: true },
      );
    });
    if (signal.aborted) return;
    if (fail) {
      setFail(false);
      throw new Error("Demo failure");
    }
    setRevision((n) => n + 1);
  }

  return (
    <Demo
      title={t("Refresh a feed", "피드 새로고침")}
      instructions={t(
        "At the top, pull down on a touch screen or press Refresh. The demo waits 900 ms and adds a sample check-in locally.",
        "맨 위에서 손가락으로 당기거나 새로고침을 누르세요. 예제는 900ms 후에 새 방문 기록을 화면에 추가합니다.",
      )}
      tools={
        <label className="demo-switch">
          <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} />
          {t("Fail the next request", "다음 요청 실패시키기")}
        </label>
      }
    >
      <div className="widget-card feed-card">
        <PullToRefresh
          label={t("Check-ins", "방문 기록")}
          locale={lang}
          onRefresh={request}
          style={{ height: 296 }}
          scrollbar="always"
        >
          {Array.from({ length: 8 }, (_, i) => {
            const item = places[(places.length - 1 + revision - i) % places.length];
            return (
              <div key={revision - i} className="feed-event">
                <CircleDot size={17} />
                <span>{item[lang]}</span>
                <small>#{108 + revision - i}</small>
              </div>
            );
          })}
        </PullToRefresh>
      </div>
    </Demo>
  );
}

export function SegmentDemo({ lang }: DemoProps) {
  const t = translate(lang);
  const [period, setPeriod] = useState<"day" | "week" | "month">("week");
  const data = {
    day: { count: "6,420", points: [12, 32, 42, 19, 67, 92, 74, 78, 51, 66, 33, 44] },
    week: { count: "48,210", points: [48, 65, 43, 78, 64, 94, 83] },
    month: {
      count: "212,360",
      points: [73, 56, 72, 85, 53, 61, 88, 97, 57, 44, 70, 84, 99, 70, 78],
    },
  }[period];

  return (
    <Demo
      title={t("Change the period", "조회 기간 바꾸기")}
      instructions={t(
        "Pick a period or tab to the control and press an arrow key. The selected value also changes this sample chart.",
        "기간을 선택하거나 Tab으로 포커스를 옮긴 다음 방향키를 누르세요. 선택값에 맞춰 예시 그래프도 바뀝니다.",
      )}
    >
      <div className="widget-card stats-card">
        <SegmentedControl
          label={t("Activity period", "활동 기간")}
          value={period}
          onValueChange={setPeriod}
          items={[
            { value: "day", label: t("Day", "일간") },
            { value: "week", label: t("Week", "주간") },
            { value: "month", label: t("Month", "월간") },
          ]}
        />
        <span className="stats-title">
          <Footprints size={16} /> {t("Total steps", "총 걸음 수")}
        </span>
        <div className="stats-count" role="status">
          {data.count} <ArrowUpRight size={24} />
        </div>
        <div aria-hidden="true" className="stats-chart">
          {data.points.map((n, i) => (
            <i key={i} style={{ height: n + "%" }} />
          ))}
        </div>
      </div>
    </Demo>
  );
}
