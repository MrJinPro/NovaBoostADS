import React, { useEffect } from 'react';

interface SEOHeadProps {
  activeTab?: string;
  lang?: string;
}

const TAB_SEO_MAP: Record<string, { title: string; desc: string }> = {
  hero: {
    title: 'NovaBoost Brand Connect — Глобальная маркетплейс-платформа рекламных интеграций TikTok',
    desc: 'Платформа прямых контактов и смарт-контрактов для авторов TikTok, стримеров и рекламодателей. Прозрачные сценарии интеграций, эскроу-безопасность и AI-подбор.'
  },
  marketplace: {
    title: 'Каталог рекламных кампаний — NovaBoost Brand Connect',
    desc: 'Актуальные рекламные офферы и интеграции для TikTok авторов и стримеров. Подбирайте контракты по цене, тематике и формату.'
  },
  streamer_dashboard: {
    title: 'Кабинет Стримера & Автора — NovaBoost Brand Connect',
    desc: 'Управление рекламными контрактами, подача заявок на интеграции, отслеживание монетизации и выплат за прямые эфиры.'
  },
  brand_dashboard: {
    title: 'Кабинет Рекламодателя & Брендов — NovaBoost Brand Connect',
    desc: 'Создание рекламных кампаний с динамическими сценариями (LIVE, TikTok Shop, App Install), отбор исполнителей и эскроу-депозит.'
  },
  admin_hub: {
    title: 'Панель модерации и эскроу-контроля — NovaBoost Brand Connect',
    desc: 'Административный центр платформы NovaBoost: арбитраж сделок, проверка Euler-эфиров и подтверждение выплат.'
  },
  streamer_profile: {
    title: 'Публичный Профиль Автора — NovaBoost Brand Connect',
    desc: 'Статистика онлайн-эфиров, медиакит, отзывы и портфолио рекламных интеграций TikTok автора.'
  },
  advertiser_profile: {
    title: 'Профиль Бренда и Рекламодателя — NovaBoost Brand Connect',
    desc: 'Информация о бренде, история проведенных кампаний, рейтинг надежности и активные офферы.'
  }
};

export const SEOHead: React.FC<SEOHeadProps> = ({ activeTab = 'hero' }) => {
  useEffect(() => {
    const seoInfo = TAB_SEO_MAP[activeTab] || TAB_SEO_MAP.hero;

    // Update document title
    document.title = seoInfo.title;

    // Update Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', seoInfo.desc);

    // Update OpenGraph Title & Description
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', seoInfo.title);

    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', seoInfo.desc);

    // Update Twitter Title & Description
    let twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', seoInfo.title);

    let twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', seoInfo.desc);

  }, [activeTab]);

  return null;
};
