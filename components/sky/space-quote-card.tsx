"use client";

import { Quote } from "lucide-react";
import { SPACE_QUOTES, pickForDay } from "@/lib/sky-data";
import { useNow } from "@/hooks/use-now";
import { SkyCard } from "@/components/sky/sky-card";
import { useLocale } from "@/lib/i18n";

const QUOTE_TR: Record<string, { text: string; context: string }> = {
  "That's one small step for man, one giant leap for mankind.": {
    text: "Bir insan için küçük, insanlık için dev bir adım.",
    context: "Ay'a ilk adım, Apollo 11, 20 Temmuz 1969",
  },
  "Houston, Tranquility Base here. The Eagle has landed.": {
    text: "Houston, burası Sükûnet Üssü. Kartal iniş yaptı.",
    context: "Ay modülü inişi, Apollo 11, 20 Temmuz 1969",
  },
  "The Earth is the cradle of humanity, but mankind cannot stay in the cradle forever.":
    {
      text: "Dünya insanlığın beşiğidir, ama insanlık sonsuza kadar beşikte kalamaz.",
      context: "Mektup, 1911",
    },
  "Poyekhali! — Let's go!": {
    text: "Poyehali! — Gidiyoruz!",
    context: "Vostok 1 fırlatılışında, 12 Nisan 1961",
  },
  "We choose to go to the Moon in this decade and do the other things, not because they are easy, but because they are hard.":
    {
      text: "Bu on yılda Ay'a gitmeyi ve diğer işleri yapmayı kolay oldukları için değil, zor oldukları için seçiyoruz.",
      context: "Rice Üniversitesi konuşması, 12 Eylül 1962",
    },
  "Look again at that dot. That's here. That's home. That's us.": {
    text: "Şu noktaya tekrar bakın. Burası orası. Burası yuvamız. O biziz.",
    context: "Soluk Mavi Nokta, 1994",
  },
  "For small creatures such as we the vastness is bearable only through love.": {
    text: "Bizim gibi küçük yaratıklar için bu enginlik yalnızca sevgiyle katlanılabilir.",
    context: "Mesaj (Contact), 1985",
  },
  "Space is for everybody. It's not just for a few people in science or math, or for a select group of astronauts.":
    {
      text: "Uzay herkes içindir. Yalnızca bilim veya matematikteki birkaç kişi ya da seçkin bir astronot grubu için değildir.",
      context: "Uzayda Öğretmen Projesi, 1985",
    },
  "Once you've been in space, you appreciate how small and fragile the Earth is.":
    {
      text: "Bir kez uzaya çıktıktan sonra Dünya'nın ne kadar küçük ve kırılgan olduğunu anlıyorsunuz.",
      context: "Uzaydaki ilk kadın, Vostok 6, 1963",
    },
  "The stars don't look bigger, but they do look brighter.": {
    text: "Yıldızlar daha büyük görünmüyor, ama kesinlikle daha parlak görünüyor.",
    context: "Yörüngeden gözlem üzerine, STS-7, 1983",
  },
};

export function SpaceQuoteCard() {
  const { locale, t } = useLocale();
  const now = useNow();
  const quote = now === null ? null : pickForDay(SPACE_QUOTES, new Date(now));
  const translated = quote && locale === "tr" ? QUOTE_TR[quote.text] : undefined;

  const fallbackContext =
    locale === "tr"
      ? QUOTE_TR[SPACE_QUOTES[0].text].context
      : SPACE_QUOTES[0].context;

  return (
    <SkyCard
      title={locale === "tr" ? t.sky.cardTitles.spaceQuote : "Space Quote"}
      icon={Quote}
      kind="curated"
      // The context line is the attribution here: who said it, and where.
      source={
        quote
          ? `${quote.speaker} — ${translated?.context ?? quote.context}`
          : fallbackContext
      }
    >
      {quote === null ? (
        <div className="h-24 skeleton rounded-[var(--r-md)]" aria-busy="true" />
      ) : (
        <blockquote className="font-serif text-[var(--text)] text-xl leading-snug">
          “{translated?.text ?? quote.text}”
        </blockquote>
      )}
    </SkyCard>
  );
}
