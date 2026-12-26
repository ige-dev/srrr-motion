import { connection } from "next/server";
import { Modal, FrameClose } from "srrr-motion";
import { Code } from "./code";
import { Intro, Pager } from "./intro";
import { getSamples } from "./samples";
import { translate, type Language } from "./language";

async function ServerDetails({ lang }: { lang: Language }) {
  const title = await Promise.resolve("Violet Horizon");
  return (
    <p>
      {translate(lang)(
        "Track from the server · " + title,
        "서버에서 읽은 곡 이름은 " + title + "입니다.",
      )}
    </p>
  );
}

export default async function ServerPage({ lang }: { lang: Language }) {
  const exported = process.env.SRRR_STATIC_DOCS === "1";
  if (!exported) await connection();
  const time = new Date().toISOString();
  const t = translate(lang);
  const samples = getSamples(lang);
  return (
    <article>
      <Intro
        lang={lang}
        slug="nextjs"
        description={t(
          "Keep your page and data on the server. srrr handles the browser interactions inside the component.",
          "페이지와 본문은 서버에서 만들고, 열기와 드래그는 컴포넌트 내부에서 처리합니다.",
        )}
      />
      <section className="prose">
        <h2>{t("Start in a Server Component", "서버 컴포넌트에서 시작하기")}</h2>
        <p>
          {exported
            ? t(
                "This guide runs its Server Components at build time. Its first HTML contains the timestamp and the trigger. Open the dialog to see an async server-rendered child. Run npm run dev locally to try the same page with a fresh render for each request.",
                "공개 문서는 빌드할 때 서버 컴포넌트를 실행합니다. 첫 HTML에 표시 시각과 버튼이 포함됩니다. 모달에서 비동기 서버 컴포넌트로 만든 본문을 확인하세요. 로컬에서 npm run dev를 실행하면 요청마다 새로 렌더링하는 예제를 볼 수 있습니다.",
              )
            : t(
                "This page renders for each request. Its timestamp and trigger are in the initial HTML. Open the dialog to see a child rendered by an async Server Component.",
                "이 페이지는 요청마다 서버에서 렌더링합니다. 아래 시간과 버튼은 첫 HTML에 포함됩니다. 버튼을 눌러 비동기 서버 컴포넌트에서 만든 본문을 확인하세요.",
              )}
        </p>
        <p>
          {exported
            ? t("Build time", "빌드 시각")
            : t("Server render time", "서버 렌더링 시각")}{" "}
          · <time dateTime={time}>{time}</time>
        </p>
        <div className="demo-row">
          <Modal
            label={t("Track details", "곡 상세")}
            trigger={t("Show server data", "서버 데이터 보기")}
            triggerProps={{ className: "primary" }}
          >
            <div className="example-stack">
              <ServerDetails lang={lang} />
              <FrameClose>{t("Close", "닫기")}</FrameClose>
            </div>
          </Modal>
        </div>
        <Code name="app/page.tsx" source={samples.server} />
        <h2>{t("Where does the client start?", "클라이언트 경계는 어디인가요?")}</h2>
        <p>
          {t(
            "The main entry works in a Server Component. It resolves the theme and layout, then passes serializable options and rendered content to an internal Client Component. The browser manages events, focus, scroll and animation.",
            "기본 진입점은 서버 컴포넌트에서 테마와 배치를 계산합니다. 직렬화 가능한 설정과 렌더링한 내용을 내부 클라이언트 컴포넌트에 전달합니다. 이벤트, 포커스, 스크롤과 애니메이션은 브라우저가 처리합니다.",
          )}
        </p>
        <p>
          {t(
            "Pass server-rendered content through children, header and footer. To use React state, callbacks or motion hooks, put only that part in a file starting with ",
            "서버에서 만든 화면을 children, header, footer에 전달할 수 있습니다. 상태나 콜백, 모션 훅이 필요하면 해당 부분만 별도 파일로 나누고 첫 줄에 ",
          )}
          <code>"use client"</code>
          {t(".", "를 작성하세요.")}
        </p>
        <p>
          {t(
            "ScrollArea and SegmentedControl can receive plain data from a server page. Keep onRefresh, onReorder, getKey and item render functions together in a Client Component. You can call srrr-motion/core on the server. Pass sampled numbers or the compiled path across the boundary, keeping sample() on the side where you use it.",
            "ScrollArea와 SegmentedControl에는 서버 페이지에서 일반 데이터를 넘길 수 있습니다. onRefresh, onReorder, getKey, 항목을 그리는 함수는 클라이언트 컴포넌트에 함께 두세요. srrr-motion/core는 서버에서도 호출할 수 있습니다. 경계를 넘길 때는 계산된 숫자나 경로 배열을 전달하고 sample()은 사용하는 쪽에서 만드세요.",
          )}
        </p>
        <Code name="Filter.tsx" source={samples.controlled} />
        <h2>{t("Show a sheet on first load", "처음부터 열린 상태")}</h2>
        <p>
          <code>defaultOpen</code>
          {t(
            " includes panel markup and styles in the server response. Once React connects to the page, the browser measures the screen, opens the dialog and moves focus. Keep initial values the same on the server and client.",
            "을 지정하면 서버 응답에 패널과 스타일이 포함됩니다. React가 화면과 연결되면 브라우저가 크기를 측정하고 창을 열어 포커스를 옮깁니다. 처음 사용하는 값은 서버와 브라우저에서 동일하게 유지하세요.",
          )}
        </p>
        <p>
          <a href="https://nextjs.org/docs/app/getting-started/server-and-client-components">
            {t(
              "Next.js guide to Server and Client Components",
              "Next.js 서버 및 클라이언트 컴포넌트 가이드",
            )}{" "}
            ↗
          </a>
        </p>
      </section>
      <Pager slug="nextjs" lang={lang} />
    </article>
  );
}
