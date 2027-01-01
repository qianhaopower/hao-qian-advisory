import type { Metadata } from "next";
import { SiteShell, Container, Kicker, PageTitle } from "@/components/site/Chrome";

/**
 * /daybreak/privacy — the privacy policy and support contact of the game Daybreak 《破晓》
 * (2027-01-01; the App Store asks every app for both). Unlisted: no nav, home,
 * sitemap or search entry; the store page and the game's own ABOUT page link here.
 */
export const metadata: Metadata = {
  title: "Daybreak: Privacy Policy and Support",
  description: "Daybreak collects no personal information.",
  robots: { index: false, follow: false },
};

const CONTACT = "qianhaopower@gmail.com";
const H2 =
  "mb-4 mt-12 font-serif text-[26px] font-medium leading-[1.3] min-[900px]:text-[28px]";

export default function DaybreakPrivacyPage() {
  return (
    <SiteShell>
      <Container>
        <section className="pt-16 min-[900px]:pt-20">
          <Kicker>Daybreak · 破晓</Kicker>
          <PageTitle>Privacy Policy</PageTitle>
        </section>

        <section className="prose-read mt-12 pb-24">
          <p className="meta">Last updated: 1 January 2027</p>

          <p>
            Daybreak does not collect, store or share any personal information.
          </p>

          <ul>
            <li>
              The game has no accounts and asks for no name, email or other
              details.
            </li>
            <li>
              The game sends nothing over the internet. It has no advertising,
              no analytics, no purchases and no third-party tracking.
            </li>
            <li>
              Your progress and settings are kept only on your own device. If
              your device makes backups, they are part of them. Deleting the
              app deletes them.
            </li>
            <li>
              The game does not use the camera, the microphone, your location,
              your contacts or your photos.
            </li>
          </ul>

          <h2 className={H2}>Children</h2>
          <p>
            Because the game collects nothing from anyone, it collects nothing
            from children.
          </p>

          <h2 className={H2}>Changes</h2>
          <p>
            If this policy ever changes, the new version will be posted on this
            page.
          </p>

          <h2 id="support" className={`${H2} scroll-mt-24`}>
            Support and contact
          </h2>
          <p>
            Something is not working, or you have a question about the game or
            this policy? Write to{" "}
            <a href={`mailto:${CONTACT}`}>{CONTACT}</a> and say which device you
            have and which version of iOS.
          </p>

          <div lang="zh-Hans">
            <h2 className={H2}>《破晓》隐私说明</h2>
            <p>
              《破晓》不收集、不保存、不分享任何个人信息。没有账号，没有广告，没有统计，没有内购，也不向互联网发送任何内容。不使用相机、麦克风、位置、通讯录和照片。
            </p>
            <p>
              进度和设置只保存在你自己的设备上；设备做备份时会一起备份，删除游戏就一起删除。本说明如有改动，会更新在这一页。
            </p>
            <h2 className={H2}>支持</h2>
            <p>
              遇到问题或有疑问，请写信到{" "}
              <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
              ，并告诉我们设备型号和 iOS 版本。
            </p>
          </div>
        </section>
      </Container>
    </SiteShell>
  );
}
