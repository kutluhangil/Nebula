"use client";

import { Lightbulb } from "lucide-react";
import { ASTRONOMY_FACTS, pickForDay } from "@/lib/sky-data";
import { useNow } from "@/hooks/use-now";
import { SkyCard } from "@/components/sky/sky-card";
import { useLocale } from "@/lib/i18n";

const FACT_TR: Record<string, { text: string; source: string }> = {
  "Sunlight takes about 8 minutes and 20 seconds to cross the 150 million kilometres to Earth.":
    {
      text: "Güneş ışığının Dünya'ya olan 150 milyon kilometrelik mesafeyi katetmesi yaklaşık 8 dakika 20 saniye sürer.",
      source: "NASA Güneş bilgi formu",
    },
  "A day on Venus is longer than its year: it turns once in 243 Earth days and orbits the Sun in 225.":
    {
      text: "Venüs'te bir gün bir yıldan daha uzundur: Kendi ekseni etrafında 243 Dünya gününde dönerken Güneş'in etrafında 225 günde dolanır.",
      source: "NASA Venüs bilgi formu",
    },
  "Olympus Mons on Mars rises about 22 kilometres above the surrounding plains, roughly two and a half times Everest's height above sea level.":
    {
      text: "Mars'taki Olympus Mons çevresindeki ovalardan yaklaşık 22 kilometre yükselir — Everest'in deniz seviyesinden yüksekliğinin kabaca iki buçuk katıdır.",
      source: "NASA Mars keşif programı",
    },
  "The Milky Way and the Andromeda galaxy are closing at about 110 kilometres per second and will begin to merge in roughly four billion years.":
    {
      text: "Samanyolu ve Andromeda gökadaları birbirine saniyede yaklaşık 110 kilometre hızla yaklaşıyor ve kabaca dört milyar yıl içinde birleşmeye başlayacak.",
      source: "NASA / Hubble Uzay Teleskobu, 2012",
    },
  "Neutron star material is so dense that a sugar-cube-sized piece would weigh about a billion tonnes at Earth's surface.":
    {
      text: "Nötron yıldızı maddesi öylesine yoğundur ki kesme şeker büyüklüğündeki bir parçası Dünya yüzeyinde yaklaşık bir milyar ton ağırlığında olurdu.",
      source: "NASA nötron yıldızı özeti",
    },
  "Voyager 1 crossed into interstellar space in August 2012 and remains the most distant human-made object.":
    {
      text: "Voyager 1, Ağustos 2012'de yıldızlararası uzaya geçti ve insan yapımı en uzak nesne olmayı sürdürüyor.",
      source: "NASA JPL, Voyager görevi",
    },
  "The cosmic microwave background is light released about 380,000 years after the Big Bang, when the universe first became transparent.":
    {
      text: "Kozmik mikrodalga artalan ışıması, Büyük Patlama'dan yaklaşık 380.000 yıl sonra evren ilk kez şeffaf hale geldiğinde serbest kalan ışıktır.",
      source: "NASA WMAP görevi",
    },
  "Saturn's mean density is 0.687 grams per cubic centimetre — lower than water's.":
    {
      text: "Satürn'ün ortalama yoğunluğu santimetreküp başına 0,687 gramdır — suyun yoğunluğundan bile düşüktür.",
      source: "NASA Satürn bilgi formu",
    },
  "Neptune takes about 165 Earth years to orbit the Sun; it completed its first full orbit since its 1846 discovery in 2011.":
    {
      text: "Neptün'ün Güneş etrafındaki bir turu yaklaşık 165 Dünya yılı sürer; 1846'daki keşfinden bu yana ilk tam yörüngesini 2011'de tamamlamıştır.",
      source: "NASA Neptün özeti",
    },
  "The International Space Station circles Earth about 16 times a day.": {
    text: "Uluslararası Uzay İstasyonu (ISS) Dünya'nın çevresini günde yaklaşık 16 kez dolaşır.",
    source: "NASA ISS verileri",
  },
  "Laser ranging off the reflectors Apollo crews left behind shows the Moon receding from Earth by about 3.8 centimetres a year.":
    {
      text: "Apollo mürettebatlarının bıraktığı yansıtıcılara yapılan lazer ölçümleri, Ay'ın Dünya'dan yılda yaklaşık 3,8 santimetre uzaklaştığını gösterir.",
      source: "NASA Ay Lazer Mesafe Ölçüm deneyi",
    },
  "Jupiter's Great Red Spot has been tracked continuously since 1830 and has been shrinking throughout the observations.":
    {
      text: "Jüpiter'in Büyük Kırmızı Lekesi 1830'dan beri kesintisiz olarak izlenmektedir ve gözlemler boyunca küçülmektedir.",
      source: "NASA / Hubble Uzay Teleskobu",
    },
};

export function AstronomyFactCard() {
  const { locale, t } = useLocale();
  const now = useNow();
  const fact = now === null ? null : pickForDay(ASTRONOMY_FACTS, new Date(now));
  const translated = fact && locale === "tr" ? FACT_TR[fact.text] : undefined;

  return (
    <SkyCard
      title={
        locale === "tr" ? t.sky.cardTitles.astronomyFact : "Astronomy Fact"
      }
      icon={Lightbulb}
      kind="curated"
      source={
        translated?.source ??
        (locale === "tr"
          ? FACT_TR[ASTRONOMY_FACTS[0].text].source
          : fact?.source ?? ASTRONOMY_FACTS[0].source)
      }
    >
      {fact === null ? (
        <div className="h-24 skeleton rounded-[var(--r-md)]" aria-busy="true" />
      ) : (
        <p className="text-[var(--text)] text-base leading-relaxed">
          {translated?.text ?? fact.text}
        </p>
      )}
    </SkyCard>
  );
}
