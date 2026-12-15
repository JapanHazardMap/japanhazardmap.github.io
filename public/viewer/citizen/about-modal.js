// public/viewer/citizen/about-modal.js

const SUGIHARA_PHOTO_URL = [
  'https://',
  'japanhazardmap',
  '.github.io/docs/assets/sugihara-yasuhiro-2009.jpg',
].join('');

const HINO_PDF_URL = [
  'https://',
  'www.town.shiga-hino.lg.jp/cmsfiles/contents/0000000/785/no.576-13.pdf',
].join('');

const HINO_ARCHIVE_PDF_URL = [
  'https://',
  'japanhazardmap',
  '.github.io/docs/assets/no.576-13.pdf',
].join('');

const DOCS_ARCHIVE_URL = ['https://', 'japanhazardmap', '.github.io/docs/'].join('');

function buildAboutModalElement() {
  const overlay = document.createElement('div');
  overlay.id = 'jhm-about-modal-overlay';
  overlay.className = 'jhm-about-overlay hidden';
  overlay.innerHTML = `
    <div class="jhm-about-card" role="dialog" aria-modal="true" aria-labelledby="jhm-about-title">
      <div class="jhm-about-header">
        <strong id="jhm-about-title">ℹ️ Japan Hazard Map について（開発の背景・目的）</strong>
        <button type="button" id="jhm-about-close" class="jhm-about-close">✕ 閉じる</button>
      </div>
      <div class="jhm-about-body">

        <h3>開発の背景と主な特徴・強み</h3>
        <ul>
          <li>
            <strong>自治体境界（市町村境・県境）を跨いだシームレスな地図作成：</strong>
            官公庁発行のハザードマップは原則として自らの行政区域内のみを描画しているため、市境・県境付近では「隣接自治体の浸水リスク」や「境界を越えた最寄りの避難所」が白抜きになる課題がありました。全国1,892市区町村のデータを統合した本サイトでは、<strong>行政界を跨いだ1枚のシームレスなハザードマップ</strong>を作成できます。
          </li>
          <li>
            <strong>出先・出張先・旅行先での被災リスク即時把握とコンビニ印刷：</strong>
            土地勘のない勤務先・出張先・旅行先で災害警報に遭遇した際も、自治体のPDFを探す手間なく、ワンタップ（<code>/dl/</code>）で<strong>現在地周辺500mのリスクを瞬時に把握</strong>し、そのまま近くのコンビニでA3大判印刷できます。
          </li>
          <li>
            <strong>介護現場と要介護者の避難支援（ケアマネジャー・ヘルパー支援）：</strong>
            足が悪く階段の昇り降りが困難な独居の高齢家族を支えた実体験に基づき、自宅周辺を拡大してコンビニ印刷できる機能を備えました。位置情報は外部サーバーへ一切送信・記録されないため個人情報面でも安心で、<strong>ケアマネジャーや訪問介護員（ヘルパー）などの介護・福祉関係者が利用者の個別避難計画を策定・共有する際のアシストツール</strong>としても活用いただけます。
          </li>
          <li>
            <strong>災害派遣における自衛官の負担軽減と国防・危機管理への貢献：</strong>
            近年の災害頻発化や厳しさを増す国際安全保障環境を見据え、平時からの<strong>「個別避難計画」</strong>を普及させて逃げ遅れや孤立を防ぐことは、人命を守るだけでなく、災害派遣で最前線に派遣される自衛官の負担を軽減します。さらに、発災直後の混乱に乗じて社会不安を助長しようとする悪意ある外部勢力からの煽動や情報工作を抑止し、国家の危機管理上の隙を生じさせないことで、<strong>間接的に国防にも貢献する</strong>ことを目指しています。
          </li>
          <li>
            <strong>一人ひとりの行動範囲に合わせた自由な縮尺設定：</strong>
            自治体全域マップでは読み取りづらい、自家用車を持たず徒歩や電動車椅子で移動する方の生活圏を、見やすい倍率（A3/A4/B5・縦横6種類）で出力できます。
          </li>
          <li>
            <strong>避難所自体の被災リスクと自然災害伝承碑の同時確認（平成28年度 卒業研究）：</strong>
            指定避難所・緊急避難場所そのものが浸水想定区域や土砂災害警戒区域内に立地しているケースがあることから、ハザード情報・避難所（JISピクトグラム）・自然災害伝承碑を重ね合わせて避難先の安全性と過去の教訓を事前に確認できます。<br />
            → <a href="${DOCS_ARCHIVE_URL}" target="_blank" rel="noopener noreferrer">開発の原点となった調査研究資料アーカイブ（平成28年度 卒業研究）を開く ↗</a>
          </li>
        </ul>

        <h3>Acknowledgments / 謝辞</h3>
        <p style="margin: 0 0 6px;">
          本システムの開発にあたり、生前温かく見守り、励まし続けてくださった二人の恩師へ心より感謝と哀悼の意を表します。
        </p>
        <ul>
          <li>
            <strong>故 杉原康弘 先生</strong>（元陸上自衛隊 第1空挺団隊員 / 元全日本空挺同志会 京滋支部長）—
            大学在学中の卒業研究の最中にご逝去されるまで、研究と志を温かく応援してくださいました（<a href="${HINO_PDF_URL}" target="_blank" rel="noopener noreferrer">広報ひの 2008年7月号：公式 ↗</a> / <a href="${HINO_ARCHIVE_PDF_URL}" target="_blank" rel="noopener noreferrer">保存版PDF ↗</a>）。
            <figure class="jhm-mentor-figure">
              <a href="${SUGIHARA_PHOTO_URL}" target="_blank" rel="noopener noreferrer" title="クリックして拡大表示">
                <img src="${SUGIHARA_PHOTO_URL}" alt="平成21年10月24日 天皇陛下御即位二十年をお祝いする滋賀県民の集いにて、故 杉原康弘 先生と開発者" loading="lazy" />
              </a>
              <figcaption>
                平成21年（2009年）10月24日「天皇陛下御即位二十年をお祝いする滋賀県民の集い」（栗東芸術文化会館さきら）にて、生前の故 杉原康弘 先生（左）と開発者（右）。※画像クリックで拡大
              </figcaption>
            </figure>
          </li>
          <li>
            <strong>故 西澤弘太郎 先生</strong>（元 西梅田こころとからだのクリニック 院長）—
            大学卒業後も、防災研究の継続と本システムの構築に向けた取り組みを常に励まし、支えてくださいました。
          </li>
        </ul>

        <div class="jhm-about-footer">
          <strong>プライバシー保護：</strong>取得した現在地はご利用端末のブラウザ内でのみ処理され、外部サーバーへの送信・記録・保存は一切行いません。<br />
          © Kenta Tanaka (Kentakure) / Japan Hazard Map Initiative
        </div>
      </div>
    </div>
  `;

  const close = () => overlay.classList.add('hidden');
  overlay.querySelector('#jhm-about-close')?.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  document.body.appendChild(overlay);
  return overlay;
}

export function initAboutSiteModal(topbar) {
  const rightBox = topbar?.querySelector('.topbar-right');
  if (!rightBox || rightBox.querySelector('#btn-about-site')) return;

  let modalEl = null;
  const aboutBtn = document.createElement('button');
  aboutBtn.id = 'btn-about-site';
  aboutBtn.type = 'button';
  aboutBtn.textContent = 'ℹ️ このサイトについて';
  aboutBtn.title = '開発の背景・目的・研究資料アーカイブ・謝辞を表示';

  aboutBtn.addEventListener('click', () => {
    if (!modalEl) {
      modalEl = buildAboutModalElement();
    }
    modalEl.classList.remove('hidden');
  });

  const closeBtn = rightBox.querySelector('#btn-topbar-close');
  if (closeBtn) {
    rightBox.insertBefore(aboutBtn, closeBtn);
  } else {
    rightBox.appendChild(aboutBtn);
  }
}
