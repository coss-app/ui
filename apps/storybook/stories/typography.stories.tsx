import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  TypographyBlockquote,
  TypographyH1,
  TypographyH2,
  TypographyH3,
  TypographyH4,
  TypographyInlineCode,
  TypographyLead,
  TypographyLink,
  TypographyList,
  TypographyMuted,
  TypographyP,
  TypographySmall,
} from "@coss-app/ui/components/typography";

const meta = {
  title: "Data Display/Typography",
  component: TypographyP,
} satisfies Meta<typeof TypographyP>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Article: Story = {
  parameters: { docs: { description: { story: "知識庫文章：標題、段落、清單、引言、行內程式碼與連結。外層用 gap 控制間距。" } } },
  render: () => (
    <article className="flex max-w-xl flex-col gap-4">
      <TypographyH1>退款流程說明</TypographyH1>
      <TypographyLead>客戶申請退款時，依付款方式決定處理步驟與天數。</TypographyLead>
      <TypographyH2>受理條件</TypographyH2>
      <TypographyP size="lg">
        訂單完成後 7 天內可申請。超過期限的案件轉給主管審核，詳見
        <TypographyLink href="#policy">退款政策</TypographyLink>。
      </TypographyP>
      <TypographyH3>處理步驟</TypographyH3>
      <TypographyList size="lg" render={<ol />}>
        <li>確認訂單編號與付款紀錄。</li>
        <li>
          在工單加上 <TypographyInlineCode>refund</TypographyInlineCode> 標籤。
        </li>
        <li>回覆客戶預計入帳日期。</li>
      </TypographyList>
      <TypographyH4>注意事項</TypographyH4>
      <TypographyList size="lg">
        <li>信用卡退款約 7 至 14 個工作天。</li>
        <li>ATM 轉帳需客戶提供帳號。</li>
      </TypographyList>
      <TypographyBlockquote size="lg">客戶情緒激動時，先說明目前進度，再說明天數。</TypographyBlockquote>
      <TypographyMuted>最後更新由客服主管審核。</TypographyMuted>
      <TypographySmall>文章編號 KB-0042</TypographySmall>
    </article>
  ),
};

export const HeadingSizes: Story = {
  parameters: { docs: { description: { story: "TypographyH1 的 size：default 25px、display 30px、hero 40px。用 render 換標籤，外觀與標題層級分開。" } } },
  render: () => (
    <div className="flex flex-col gap-4">
      <TypographyH1 render={<p />}>今日待處理 128 件</TypographyH1>
      <TypographyH1 size="display" render={<p />}>
        JC ServOps
      </TypographyH1>
      <TypographyH1 size="hero" render={<p />}>
        歡迎使用
      </TypographyH1>
    </div>
  ),
};

export const BodySizes: Story = {
  parameters: { docs: { description: { story: "TypographyP、TypographyList、TypographyBlockquote 的 size：default 14px、lg 16px（長文用 lg）。" } } },
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      <TypographyP>客戶反映 App 無法登入，已請客戶清除快取後重試。</TypographyP>
      <TypographyP size="lg">您好，您的訂單目前配送中，預計明天下午送達。</TypographyP>
    </div>
  ),
};
